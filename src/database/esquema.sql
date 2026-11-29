CREATE TABLE tipos_documento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE,
    mascara VARCHAR(30),
    patron VARCHAR(100),     
    estado VARCHAR(10) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo','Inactivo'))
);

CREATE TABLE nacionalidades (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    estado VARCHAR(10) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo','Inactivo'))
);

CREATE TABLE tipos_prestamo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(200),
    estado VARCHAR(10) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo','Inactivo'))
);

CREATE TABLE tipos_plazo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE,
    dias INT NOT NULL          
);

CREATE TABLE tipos_amortizacion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL UNIQUE  
);

CREATE TABLE clientes (               -- clientes y garantes (una sola persona, dos roles)
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo_documento_id INT NOT NULL,
    numero_documento VARCHAR(20) NOT NULL UNIQUE,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    nacionalidad_id INT NOT NULL,
    fecha_nacimiento DATE,
    estado_civil VARCHAR(20),
    correo VARCHAR(120),
    direccion VARCHAR(200),
    referencia_direccion VARCHAR(200),
    limite_credito DECIMAL(12,2),     -- NULL = solo es garante
    clasificacion VARCHAR(20),
    estado VARCHAR(10) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo','Inactivo')),
    usuario_creacion VARCHAR(50) NOT NULL DEFAULT 'admin',
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tipo_documento_id) REFERENCES tipos_documento(id),
    FOREIGN KEY (nacionalidad_id) REFERENCES nacionalidades(id)
);

CREATE TABLE clientes_garantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    garante_id INT NOT NULL,
    fecha_asignacion DATE NOT NULL,
    CHECK (cliente_id <> garante_id),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (garante_id) REFERENCES clientes(id)
);

CREATE TABLE clientes_telefonos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('celular','casa','trabajo')),
    numero VARCHAR(20) NOT NULL,
    principal TINYINT(1) NOT NULL DEFAULT 0,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE clientes_laborales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    empresa VARCHAR(100),
    cargo_ocupacion VARCHAR(80),
    tiempo_laborando VARCHAR(40),
    sueldo DECIMAL(12,2),
    telefono_empresa VARCHAR(20),
    direccion_empresa VARCHAR(200),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE clientes_referencias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

CREATE TABLE prestamos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(20) NOT NULL UNIQUE,
    cliente_id INT NOT NULL,
    tipo_prestamo_id INT NOT NULL,
    monto DECIMAL(12,2) NOT NULL,
    plazo INT NOT NULL,
    tasa DECIMAL(6,3) NOT NULL,                       -- % mensual nominal
    tipo_plazo_id INT NOT NULL,
    tipo_amortizacion_id INT NOT NULL,
    incluye_sabado TINYINT(1) NOT NULL DEFAULT 1,
    incluye_domingo TINYINT(1) NOT NULL DEFAULT 1,
    tipo_mora VARCHAR(12) NOT NULL CHECK (tipo_mora IN ('porcentaje','monto')),
    valor_mora DECIMAL(12,2) NOT NULL,                -- % de la cuota o monto fijo, por cuota vencida
    seguro_tipo VARCHAR(10) NOT NULL CHECK (seguro_tipo IN ('fijo','repartido')),
    seguro_monto DECIMAL(12,2) NOT NULL DEFAULT 0,
    gasto_cierre DECIMAL(12,2) NOT NULL DEFAULT 0,
    gasto_cierre_financiado TINYINT(1) NOT NULL DEFAULT 0,
    desembolso DECIMAL(12,2) NOT NULL,
    fecha_apertura DATE NOT NULL,
    fecha_primer_pago DATE NOT NULL,
    capital_pendiente DECIMAL(12,2) NOT NULL,
    estado VARCHAR(10) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo','Saldado','Renovado')),
    usuario_creacion VARCHAR(50) NOT NULL DEFAULT 'admin',
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (tipo_prestamo_id) REFERENCES tipos_prestamo(id),
    FOREIGN KEY (tipo_plazo_id) REFERENCES tipos_plazo(id),
    FOREIGN KEY (tipo_amortizacion_id) REFERENCES tipos_amortizacion(id)
);

CREATE TABLE prestamos_cuotas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    prestamo_id INT NOT NULL,
    numero_cuota INT NOT NULL,
    fecha_pago DATE NOT NULL,
    capital DECIMAL(12,2) NOT NULL,
    interes DECIMAL(12,2) NOT NULL,
    seguro DECIMAL(12,2) NOT NULL DEFAULT 0,
    mora_acumulada DECIMAL(12,2) NOT NULL DEFAULT 0,
    valor_cuota DECIMAL(12,2) NOT NULL,
    capital_pagado DECIMAL(12,2) NOT NULL DEFAULT 0,
    interes_pagado DECIMAL(12,2) NOT NULL DEFAULT 0,
    seguro_pagado DECIMAL(12,2) NOT NULL DEFAULT 0,
    mora_pagada DECIMAL(12,2) NOT NULL DEFAULT 0,
    balance DECIMAL(12,2) NOT NULL,
    estado VARCHAR(10) NOT NULL DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente','Parcial','Pagada','Vencida')),
    UNIQUE (prestamo_id, numero_cuota),
    FOREIGN KEY (prestamo_id) REFERENCES prestamos(id)
);

CREATE TABLE recibos_ingreso (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(20) NOT NULL UNIQUE,
    prestamo_id INT NOT NULL,
    fecha DATE NOT NULL,
    tipo_pago VARCHAR(15) NOT NULL CHECK (tipo_pago IN ('normal','abono_capital','solo_mora')),
    monto_recibido DECIMAL(12,2) NOT NULL,
    total_mora DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_interes DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_seguro DECIMAL(12,2) NOT NULL DEFAULT 0,
    total_capital DECIMAL(12,2) NOT NULL DEFAULT 0,
    balance_posterior DECIMAL(12,2) NOT NULL,
    formato_impreso VARCHAR(10) CHECK (formato_impreso IN ('POS80','A4')),
    estado VARCHAR(10) NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo','Anulado')),
    usuario_creacion VARCHAR(50) NOT NULL DEFAULT 'admin',
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prestamo_id) REFERENCES prestamos(id)
);

CREATE TABLE recibos_ingreso_detalle (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recibo_id INT NOT NULL,
    cuota_id INT NOT NULL,
    mora_aplicada DECIMAL(12,2) NOT NULL DEFAULT 0,
    interes_aplicado DECIMAL(12,2) NOT NULL DEFAULT 0,
    seguro_aplicado DECIMAL(12,2) NOT NULL DEFAULT 0,
    capital_aplicado DECIMAL(12,2) NOT NULL DEFAULT 0,
    FOREIGN KEY (recibo_id) REFERENCES recibos_ingreso(id),
    FOREIGN KEY (cuota_id) REFERENCES prestamos_cuotas(id)
);

CREATE INDEX ix_prestamos_cliente ON prestamos (cliente_id, estado);
CREATE INDEX ix_cuotas_prestamo_fecha ON prestamos_cuotas (prestamo_id, fecha_pago);
CREATE INDEX ix_recibos_prestamo ON recibos_ingreso (prestamo_id, fecha);
CREATE INDEX ix_recibos_detalle_recibo ON recibos_ingreso_detalle (recibo_id);


CREATE OR REPLACE VIEW v_cuotas_estado AS
SELECT z.*,
        z.pendiente_capital + z.pendiente_interes + z.pendiente_seguro + z.mora_pendiente AS pendiente_total
FROM (
    SELECT y.*,
            CASE WHEN y.esta_pagada = 1 THEN 'Pagada'
                WHEN y.vence = 1 THEN 'Vencida'
                WHEN y.capital_pagado + y.interes_pagado + y.seguro_pagado > 0 THEN 'Parcial'
                ELSE 'Pendiente' END AS estado_calculado,
            CASE WHEN y.esta_pagada = 0 AND y.vence = 1
                THEN DATEDIFF(CURRENT_DATE, y.fecha_pago) ELSE 0 END AS dias_atraso,
            GREATEST(0, GREATEST(y.mora_acumulada, y.mora_vencida) - y.mora_pagada) AS mora_pendiente
    FROM (
        SELECT c.id AS cuota_id, c.prestamo_id, c.numero_cuota, c.fecha_pago,
                c.capital, c.interes, c.seguro, c.valor_cuota, c.mora_acumulada,
                c.capital_pagado, c.interes_pagado, c.seguro_pagado, c.mora_pagada, c.balance,
                p.numero AS prestamo_numero, p.cliente_id, p.estado AS prestamo_estado,
                c.capital - c.capital_pagado AS pendiente_capital,
                c.interes - c.interes_pagado AS pendiente_interes,
                c.seguro  - c.seguro_pagado  AS pendiente_seguro,
                CASE WHEN c.capital_pagado >= c.capital AND c.interes_pagado >= c.interes
                    AND c.seguro_pagado >= c.seguro THEN 1 ELSE 0 END AS esta_pagada,
                CASE WHEN c.fecha_pago < CURRENT_DATE THEN 1 ELSE 0 END AS vence,
                CASE WHEN c.fecha_pago < CURRENT_DATE
                    AND NOT (c.capital_pagado >= c.capital AND c.interes_pagado >= c.interes
                            AND c.seguro_pagado >= c.seguro)
                    THEN (CASE p.tipo_mora WHEN 'porcentaje' THEN ROUND(c.valor_cuota * p.valor_mora / 100.0, 2)
                        ELSE p.valor_mora END)
                    ELSE 0 END AS mora_vencida
        FROM prestamos_cuotas c
        JOIN prestamos p ON p.id = c.prestamo_id
    ) y
) z;