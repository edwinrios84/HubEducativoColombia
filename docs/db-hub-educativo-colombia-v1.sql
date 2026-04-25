-- =========================================================================
-- PROYECTO : Hub Educativo Colombia
-- MOTOR : MySQL
-- AUTORES : Diana Zapata Ortega, Yuliana Chica Correa, Samuel Zapata Valcarcel y Edwin Rios Sanchez
-- DESCRIPCIÓN : Esquema relacional de base de datos.
-- FECHA : Marzo 7, 2026
-- =========================================================================

-- 1. CREACIÓN DE LA BASE DE DATOS
-- Se utiliza utf8mb4 para soportar caracteres especiales del español (tildes, ñ)
CREATE DATABASE IF NOT EXISTS hubEducativoColombia
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE hubEducativoColombia;

-- =========================================================================
-- MÓDULO 1: SEGURIDAD Y CONTROL DE ACCESO
-- =========================================================================

/*
 Tabla: usuarios
 Propósito: Gestionar el acceso a la plataforma.
 Seguridad: La contraseña debe almacenarse hasheada (ej. usando bcrypt en el backend).
*/
CREATE TABLE usuarios (
    idUsuario INT AUTO_INCREMENT PRIMARY KEY,
    nombreCompleto VARCHAR(150) NOT NULL COMMENT 'Nombre real o razón social',
    correoElectronico VARCHAR(150) NOT NULL UNIQUE COMMENT 'Credencial de acceso, debe ser única',
    hashContrasena VARCHAR(255) NOT NULL COMMENT 'Almacenamiento seguro del password',
    rolUsuario ENUM('ADMIN', 'UNIVERSIDAD', 'ESTUDIANTE') NOT NULL COMMENT 'Control de permisos (RBAC)',
    fechaCreacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Auditoría de registro',
    estadoActivo BOOLEAN DEFAULT TRUE COMMENT 'Soft-delete para no borrar registros históricos'
) ENGINE=InnoDB;

-- =========================================================================
-- MÓDULO 2: ENTIDADES EDUCATIVAS Y SEDES (GEOLOCALIZACIÓN)
-- =========================================================================

/*
 Tabla: instituciones
 Propósito: Catálogo principal de las universidades.
*/
CREATE TABLE instituciones (
    idInstitucion INT AUTO_INCREMENT PRIMARY KEY,
    nombreOficial VARCHAR(200) NOT NULL UNIQUE COMMENT 'Nombre avalado por el Ministerio',
    naturaleza ENUM('PUBLICA', 'PRIVADA', 'MIXTA') NOT NULL,
    sitioWeb VARCHAR(255) COMMENT 'URL oficial para redirección de leads',
    fechaRegistro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

/*
 Tabla: sedesInstitucion
 Propósito: Resolver el requisito de múltiples ubicaciones por universidad.
 Consistencia: Si se borra la institución, se borran sus sedes (CASCADE).
*/
CREATE TABLE sedesInstitucion (
    idSede INT AUTO_INCREMENT PRIMARY KEY,
    idInstitucion INT NOT NULL,
    nombreSede VARCHAR(150) NOT NULL COMMENT 'Ej: Sede Norte, Sede Principal',
    ciudad VARCHAR(100) NOT NULL COMMENT 'Para filtros geográficos del estudiante',
    direccionFisica VARCHAR(255) NOT NULL,
    esSedePrincipal BOOLEAN DEFAULT FALSE COMMENT 'Bandera para destacar la sede matriz',
    CONSTRAINT fk_sede_institucion 
        FOREIGN KEY (idInstitucion) REFERENCES instituciones(idInstitucion) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================================================
-- MÓDULO 3: OFERTA ACADÉMICA (EL CORE DEL NEGOCIO)
-- =========================================================================

/*
 Tabla: programasAcademicos
 Propósito: Eje central de las consultas.
 Consistencia: El código SNIES es obligatorio y único a nivel nacional.
*/
CREATE TABLE programasAcademicos (
    idPrograma INT AUTO_INCREMENT PRIMARY KEY,
    idInstitucion INT NOT NULL,
    codigoSnies VARCHAR(20) NOT NULL UNIQUE COMMENT 'Registro legal del Ministerio de Educación',
    nombrePrograma VARCHAR(200) NOT NULL,
    nivelFormacion ENUM('PREGRADO', 'ESPECIALIZACION', 'MAESTRIA', 'DOCTORADO', 'DIPLOMADO', 'CURSO', 'TALLER') NOT NULL,
    totalSemestres INT NOT NULL COMMENT 'Duración estimada',
    CONSTRAINT fk_programa_institucion 
        FOREIGN KEY (idInstitucion) REFERENCES instituciones(idInstitucion) 
        ON DELETE RESTRICT -- Impide borrar una U si tiene programas activos
        ON UPDATE CASCADE
) ENGINE=InnoDB;

/*
 Tabla: detallesOperacion
 Propósito: Información volátil que cambia cada semestre (costos, horarios).
 Relación: 1 a 1 con programasAcademicos.
*/
CREATE TABLE detallesOperacion (
    idDetalle INT AUTO_INCREMENT PRIMARY KEY,
    idPrograma INT NOT NULL UNIQUE,
    costoSemestre DECIMAL(12,2) NOT NULL COMMENT 'DECIMAL previene pérdida de precisión financiera',
    modalidad ENUM('PRESENCIAL', 'VIRTUAL', 'HIBRIDO') NOT NULL,
    jornada ENUM('DIURNA', 'NOCTURNA', 'FINES_DE_SEMANA', 'MIXTA') NOT NULL,
    estudiantesActivos INT DEFAULT 0 COMMENT 'Dato útil para análisis de saturación del mercado',
    fechaActualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_operacion_programa 
        FOREIGN KEY (idPrograma) REFERENCES programasAcademicos(idPrograma) 
        ON DELETE CASCADE
) ENGINE=InnoDB;

/*
 Tabla: calidadBeneficios
 Propósito: Atributos de valor agregado que impulsan la decisión del estudiante.
 Relación: 1 a 1 con programasAcademicos.
*/
CREATE TABLE calidadBeneficios (
    idBeneficio INT AUTO_INCREMENT PRIMARY KEY,
    idPrograma INT NOT NULL UNIQUE,
    acreditacionAltaCalidad BOOLEAN DEFAULT FALSE COMMENT 'Filtro premium para estudiantes',
    ofreceBecas BOOLEAN DEFAULT FALSE,
    dobleTitulacion BOOLEAN DEFAULT FALSE,
    exigeIngles BOOLEAN DEFAULT TRUE COMMENT 'Requisito de segundo idioma',
    CONSTRAINT fk_calidad_programa 
        FOREIGN KEY (idPrograma) REFERENCES programasAcademicos(idPrograma) 
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- =========================================================================
-- ÍNDICES DE OPTIMIZACIÓN (RENDIMIENTO)
-- =========================================================================
-- Como el sistema tendrá miles de búsquedas simultáneas, indexamos los 
-- campos más usados en los filtros de búsqueda (WHERE).
CREATE INDEX idx_ciudad_sede ON sedesInstitucion(ciudad);
CREATE INDEX idx_nivel_programa ON programasAcademicos(nivelFormacion);
CREATE INDEX idx_modalidad_operacion ON detallesOperacion(modalidad);
