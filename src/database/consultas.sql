
SET @texto = '';         
SET @documento = '001-7654321-0';
SET @documento_cliente = '001-1234567-8';
SET @cliente_id = 1;
SET @prestamo_id = 1;
SET @recibo_id = 1;
SET @solo_activos = 0;      -- 1 = solo prestamos Activo, 0 = todos
SET @desde = '2026-01-01';
SET @hasta = '2026-12-31';


-- Modal "Buscar cliente" (por documento, nombre o apellido)
SELECT c.id, c.numero_documento AS documento, c.nombres, c.apellidos, c.estado
FROM clientes c
WHERE c.limite_credito IS NOT NULL
        AND (c.numero_documento LIKE CONCAT('%', @texto, '%')
        -- Solo muestra personas que son clientes de verdad (tienen límite de crédito).
        -- Un garante que no es cliente no aparece aquí
        OR CONCAT(c.nombres, ' ', c.apellidos) LIKE CONCAT('%', @texto, '%'))
ORDER BY c.apellidos, c.nombres
LIMIT 50;


-- Busqueda del garante por documento.
--     es_el_mismo_cliente = 1 -> el frontend debe rechazarlo.
--     Si devuelve fila y es_el_mismo_cliente = 0 -> autocompletar (solo lectura).
--     Si no devuelve fila -> persona nueva.
SELECT p.id, p.numero_documento, p.nombres, p.apellidos, p.correo, p.direccion,
        CASE WHEN p.numero_documento = @documento_cliente THEN 1 ELSE 0 END AS es_el_mismo_cliente,
        CASE WHEN p.limite_credito IS NOT NULL THEN 1 ELSE 0 END AS es_cliente
FROM clientes p
WHERE p.numero_documento = @documento;



-- Busqueda inversa: el documento digitado como cliente, ya existe como garante?
SELECT p.id, p.numero_documento, p.nombres, p.apellidos, p.correo, p.direccion,
        (SELECT COUNT(*) FROM clientes_garantes g WHERE g.garante_id = p.id) AS veces_garante
FROM clientes p
WHERE p.numero_documento = @documento
        AND EXISTS (SELECT 1 FROM clientes_garantes g WHERE g.garante_id = p.id);


-- Credito disponible del cliente (validacion al aperturar: monto <= disponible)
SELECT c.id, c.limite_credito,
        COALESCE(SUM(pr.capital_pendiente), 0) AS capital_en_uso,
        c.limite_credito - COALESCE(SUM(pr.capital_pendiente), 0) AS credito_disponible
FROM clientes c
LEFT JOIN prestamos pr ON pr.cliente_id = c.id AND pr.estado = 'Activo'
WHERE c.id = @cliente_id
GROUP BY c.id, c.limite_credito;


-- PRESTAMOS

-- Modal "Buscar prestamo" (por numero, cliente o documento).
SELECT p.id, p.numero,
        CONCAT(c.nombres, ' ', c.apellidos) AS cliente,
        c.numero_documento AS documento,
        tp.nombre AS tipo, p.monto, p.capital_pendiente, p.estado,
        MIN(CASE WHEN v.estado_calculado <> 'Pagada' THEN v.fecha_pago END) AS proximo_pago
FROM prestamos p
JOIN clientes c        ON c.id  = p.cliente_id
JOIN tipos_prestamo tp ON tp.id = p.tipo_prestamo_id
LEFT JOIN v_cuotas_estado v ON v.prestamo_id = p.id
WHERE (@solo_activos = 0 OR p.estado = 'Activo')
        AND (p.numero LIKE CONCAT('%', @texto, '%')
        OR c.numero_documento LIKE CONCAT('%', @texto, '%')
        OR CONCAT(c.nombres, ' ', c.apellidos) LIKE CONCAT('%', @texto, '%'))
GROUP BY p.id, p.numero, c.nombres, c.apellidos, c.numero_documento,
        tp.nombre, p.monto, p.capital_pendiente, p.estado, p.fecha_apertura
ORDER BY p.fecha_apertura DESC, p.id DESC
LIMIT 50;

-- Renovacion: prestamos activos del cliente con las tres bases de saldo
--     (el usuario elige hasta 3). Capital pendiente / balance a la fecha / balance general.

SELECT p.id, p.numero, p.monto, p.fecha_apertura,
        p.capital_pendiente AS saldo_capital_pendiente,
        p.capital_pendiente
        + SUM(CASE WHEN v.fecha_pago <= CURRENT_DATE
        THEN v.pendiente_interes + v.pendiente_seguro + v.mora_pendiente ELSE 0 END)
        AS saldo_balance_a_la_fecha,
        p.capital_pendiente
        + SUM(v.pendiente_interes + v.pendiente_seguro + v.mora_pendiente)
        AS saldo_balance_general
FROM prestamos p
JOIN v_cuotas_estado v ON v.prestamo_id = p.id
WHERE p.cliente_id = @cliente_id AND p.estado = 'Activo'
GROUP BY p.id, p.numero, p.monto, p.fecha_apertura, p.capital_pendiente
ORDER BY p.fecha_apertura;

-- "balance a la fecha" aqui suma el capital pendiente total + lo exigible
-- (interes, seguro y mora hasta hoy). Si tu criterio es solo capital vencido,


-- RECIBO DE INGRESOS

-- Resumen / balance / mora pendiente del prestamo
SELECT p.id, p.numero, p.monto, p.tasa, p.estado,
        p.capital_pendiente,
        SUM(v.pendiente_interes) AS interes_pendiente,
        SUM(v.pendiente_seguro)  AS seguro_pendiente,
        SUM(v.mora_pendiente)    AS mora_pendiente,
        p.capital_pendiente
        + SUM(CASE WHEN v.fecha_pago <= CURRENT_DATE
        THEN v.pendiente_interes + v.pendiente_seguro + v.mora_pendiente ELSE 0 END)
        AS balance_a_la_fecha,
        p.capital_pendiente
        + SUM(v.pendiente_interes + v.pendiente_seguro + v.mora_pendiente)
        AS balance_general,
        SUM(CASE WHEN v.estado_calculado = 'Pagada'  THEN 1 ELSE 0 END) AS cuotas_pagadas,
        SUM(CASE WHEN v.estado_calculado = 'Vencida' THEN 1 ELSE 0 END) AS cuotas_vencidas,
        COUNT(*) AS cuotas_total
FROM prestamos p
JOIN v_cuotas_estado v ON v.prestamo_id = p.id
WHERE p.id = @prestamo_id
GROUP BY p.id, p.numero, p.monto, p.tasa, p.estado, p.capital_pendiente;

-- Detalle de las cuotas del prestamo (con estado y mora calculados)

SELECT numero_cuota, fecha_pago, capital, interes, seguro, valor_cuota, capital_pagado, interes_pagado, seguro_pagado, mora_pagada, mora_pendiente, pendiente_total, balance, estado_calculado AS estado, dias_atraso
FROM v_cuotas_estado
WHERE prestamo_id = @prestamo_id
ORDER BY numero_cuota;

-- Historial de pagos del prestamo (recibos)
SELECT r.id, r.numero, r.fecha, r.tipo_pago, r.monto_recibido,
        r.total_mora, r.total_interes, r.total_seguro, r.total_capital,
        r.balance_posterior, r.estado, r.usuario_creacion AS cobrado_por
FROM recibos_ingreso r
WHERE r.prestamo_id = @prestamo_id
ORDER BY r.fecha DESC, r.id DESC;

-- Desglose de un recibo: cuotas afectadas y lo aplicado a cada una
SELECT cu.numero_cuota, d.mora_aplicada, d.interes_aplicado, d.seguro_aplicado, d.capital_aplicado,
        d.mora_aplicada + d.interes_aplicado + d.seguro_aplicado + d.capital_aplicado AS total_aplicado
FROM recibos_ingreso_detalle d
JOIN prestamos_cuotas cu ON cu.id = d.cuota_id
WHERE d.recibo_id = @recibo_id
ORDER BY cu.numero_cuota;

-- Proxima cuota a pagar
SELECT numero_cuota, fecha_pago, valor_cuota, pendiente_total, mora_pendiente, estado_calculado AS estado
FROM v_cuotas_estado
WHERE prestamo_id = @prestamo_id AND estado_calculado <> 'Pagada'
ORDER BY numero_cuota
LIMIT 1;

-- Mora pendiente por cuota (Gestion de mora)
SELECT numero_cuota, fecha_pago, dias_atraso, mora_pendiente
FROM v_cuotas_estado
WHERE prestamo_id = @prestamo_id AND mora_pendiente > 0
ORDER BY numero_cuota;

-- C7. Cuotas a las que se aplica un PAGO NORMAL: las mas antiguas con algo pendiente.
--     Dentro de cada cuota el orden de reduccion es: seguro, mora, interes y capital.
SELECT c.id AS cuota_id, c.numero_cuota, c.fecha_pago,
        c.seguro - c.seguro_pagado   AS seguro_pendiente,
        c.interes - c.interes_pagado AS interes_pendiente,
        c.capital - c.capital_pagado AS capital_pendiente
FROM prestamos_cuotas c
WHERE c.prestamo_id = @prestamo_id
        AND (c.capital_pagado < c.capital OR c.interes_pagado < c.interes OR c.seguro_pagado < c.seguro)
ORDER BY c.numero_cuota;

-- Validaciones de ABONO A CAPITAL: capital pendiente, mora sin saldar y cuotas futuras no vencidas (n' de la formula).
SELECT p.capital_pendiente,
        COALESCE(SUM(v.mora_pendiente), 0) AS mora_pendiente,
        SUM(CASE WHEN v.estado_calculado IN ('Pendiente','Parcial') THEN 1 ELSE 0 END) AS cuotas_futuras
FROM prestamos p
JOIN v_cuotas_estado v ON v.prestamo_id = p.id
WHERE p.id = @prestamo_id
GROUP BY p.id, p.capital_pendiente;

-- Modal "Buscar recibo" (por numero, prestamo o cliente)
SELECT r.id, r.numero, r.fecha, p.numero AS prestamo,
        CONCAT(c.nombres, ' ', c.apellidos) AS cliente,
        r.tipo_pago, r.monto_recibido, r.estado
FROM recibos_ingreso r
JOIN prestamos p ON p.id = r.prestamo_id
JOIN clientes c  ON c.id = p.cliente_id
WHERE r.numero LIKE CONCAT('%', @texto, '%')
        OR p.numero LIKE CONCAT('%', @texto, '%')
        OR CONCAT(c.nombres, ' ', c.apellidos) LIKE CONCAT('%', @texto, '%')
ORDER BY r.fecha DESC, r.id DESC
LIMIT 50;


-- PANTALLA DE INICIO Y REPORTES

-- D1. Tarjetas de resumen de Inicio
SELECT (SELECT COUNT(*) FROM clientes WHERE limite_credito IS NOT NULL) AS clientes,
        (SELECT COUNT(*) FROM prestamos WHERE estado = 'Activo') AS prestamos_activos,
        (SELECT COUNT(DISTINCT prestamo_id) FROM v_cuotas_estado
        WHERE estado_calculado = 'Vencida' AND prestamo_estado = 'Activo') AS prestamos_vencidos,
        (SELECT COALESCE(SUM(monto), 0) FROM prestamos WHERE estado = 'Activo') AS total_prestado;

-- Ultimos movimientos (pagos recibidos)
SELECT r.id, r.fecha, r.monto_recibido AS monto,
        CONCAT('Pago recibido · ', c.nombres, ' ', c.apellidos) AS descripcion
FROM recibos_ingreso r
JOIN prestamos p ON p.id = r.prestamo_id
JOIN clientes c  ON c.id = p.cliente_id
WHERE r.estado = 'Activo'
ORDER BY r.fecha DESC, r.id DESC
LIMIT 5;

-- Cartera vencida por cliente
SELECT c.id, CONCAT(c.nombres, ' ', c.apellidos) AS cliente,
        COUNT(DISTINCT v.prestamo_id) AS prestamos_en_atraso,
        COUNT(*) AS cuotas_vencidas,
        MAX(v.dias_atraso) AS max_dias_atraso,
        SUM(v.pendiente_total) AS monto_vencido
FROM v_cuotas_estado v
JOIN clientes c ON c.id = v.cliente_id
WHERE v.estado_calculado = 'Vencida' AND v.prestamo_estado = 'Activo'
GROUP BY c.id, c.nombres, c.apellidos
ORDER BY monto_vencido DESC;

-- Antiguedad de la cartera vencida
SELECT CASE WHEN dias_atraso <= 30 THEN '1-30 dias'
        WHEN dias_atraso <= 60 THEN '31-60 dias'
        WHEN dias_atraso <= 90 THEN '61-90 dias'
        ELSE 'mas de 90 dias' END AS tramo,
        COUNT(*) AS cuotas, SUM(pendiente_total) AS monto
FROM v_cuotas_estado
WHERE estado_calculado = 'Vencida' AND prestamo_estado = 'Activo'
GROUP BY CASE WHEN dias_atraso <= 30 THEN '1-30 dias'
        WHEN dias_atraso <= 60 THEN '31-60 dias'
        WHEN dias_atraso <= 90 THEN '61-90 dias'
        ELSE 'mas de 90 dias' END
ORDER BY MIN(dias_atraso);

-- Cobros por dia y usuario en un rango de fechas
SELECT r.fecha, r.usuario_creacion AS cobrador, COUNT(*) AS recibos,
        SUM(r.monto_recibido) AS total_cobrado,
        SUM(r.total_mora) AS mora, SUM(r.total_interes) AS interes,
        SUM(r.total_seguro) AS seguro, SUM(r.total_capital) AS capital
FROM recibos_ingreso r
WHERE r.estado = 'Activo' AND r.fecha BETWEEN @desde AND @hasta
GROUP BY r.fecha, r.usuario_creacion
ORDER BY r.fecha, r.usuario_creacion;

-- Prestamos por estado
SELECT estado, COUNT(*) AS prestamos, SUM(monto) AS monto_total, SUM(capital_pendiente) AS capital_pendiente
FROM prestamos
GROUP BY estado
ORDER BY estado;