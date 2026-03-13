/* =========================================================================
   PROYECTO  : Hub Educativo Colombia - SPA
   ARCHIVO   : almacenamiento.js
   DESCRIPCIÓN: Capa de acceso a datos usando localStorage del navegador.
                Simula las operaciones CRUD (Crear, Leer, Actualizar, Eliminar)
                que normalmente haría un backend con una base de datos MySQL.
                Cada tabla de la BD se almacena como un arreglo JSON en localStorage.
   AUTORES   : Diana Zapata, Yuliana Chica, Samuel Zapata, Edwin Rios
   FECHA     : Marzo 2026
   ========================================================================= */

/**
 * Módulo Almacenamiento
 * Encapsula todas las operaciones de lectura/escritura en localStorage.
 * Usa el patrón "módulo revelador" para mantener las funciones organizadas.
 */
const Almacenamiento = (() => {
    // =====================================================================
    // CONSTANTES - Nombres de las llaves en localStorage
    // Cada llave corresponde a una tabla de la base de datos original.
    // =====================================================================
    const LLAVES = {
        instituciones:       'hubEducativo_instituciones',
        sedesInstitucion:    'hubEducativo_sedes',
        usuarios:            'hubEducativo_usuarios',
        programasAcademicos: 'hubEducativo_programas',
        detallesOperacion:   'hubEducativo_detalles',
        calidadBeneficios:   'hubEducativo_calidad'
    };

    // =====================================================================
    // FUNCIONES PRIVADAS AUXILIARES
    // =====================================================================

    /**
     * Obtiene un arreglo de objetos desde localStorage.
     * Si la llave no existe, retorna un arreglo vacío.
     * @param {string} llave - Nombre de la llave en localStorage
     * @returns {Array} Arreglo de objetos almacenados
     */
    const _obtener = (llave) => {
        try {
            const datos = localStorage.getItem(llave);
            return datos ? JSON.parse(datos) : [];
        } catch (error) {
            console.error(`Error al leer localStorage [${llave}]:`, error);
            return [];
        }
    };

    /**
     * Guarda un arreglo de objetos en localStorage.
     * Convierte el arreglo a JSON antes de almacenarlo.
     * @param {string} llave - Nombre de la llave en localStorage
     * @param {Array} datos - Arreglo de objetos a guardar
     */
    const _guardar = (llave, datos) => {
        try {
            localStorage.setItem(llave, JSON.stringify(datos));
        } catch (error) {
            console.error(`Error al escribir en localStorage [${llave}]:`, error);
        }
    };

    /**
     * Genera un ID numérico autoincremental.
     * Busca el ID más alto existente y le suma 1.
     * Simula el AUTO_INCREMENT de MySQL.
     * @param {Array} registros - Arreglo actual de registros
     * @param {string} campoId - Nombre del campo ID (ej: 'idUsuario')
     * @returns {number} Siguiente ID disponible
     */
    const _generarId = (registros, campoId) => {
        if (registros.length === 0) return 1;
        const idMaximo = Math.max(...registros.map(r => r[campoId] || 0));
        return idMaximo + 1;
    };

    /**
     * Obtiene la fecha y hora actual en formato ISO.
     * Simula el DEFAULT CURRENT_TIMESTAMP de MySQL.
     * @returns {string} Fecha en formato ISO 8601
     */
    const _fechaActual = () => new Date().toISOString();

    // =====================================================================
    // OPERACIONES CRUD GENÉRICAS
    // =====================================================================

    /**
     * Obtiene todos los registros de una tabla.
     * @param {string} nombreTabla - Nombre de la tabla (debe existir en LLAVES)
     * @returns {Array} Todos los registros de la tabla
     */
    const obtenerTodos = (nombreTabla) => {
        return _obtener(LLAVES[nombreTabla]);
    };

    /**
     * Busca un registro por su ID.
     * @param {string} nombreTabla - Nombre de la tabla
     * @param {string} campoId - Nombre del campo ID
     * @param {number} valorId - Valor del ID a buscar
     * @returns {Object|null} El registro encontrado o null
     */
    const obtenerPorId = (nombreTabla, campoId, valorId) => {
        const registros = _obtener(LLAVES[nombreTabla]);
        return registros.find(r => r[campoId] === valorId) || null;
    };

    /**
     * Crea un nuevo registro en una tabla.
     * Asigna automáticamente el ID y las fechas de creación.
     * @param {string} nombreTabla - Nombre de la tabla
     * @param {string} campoId - Nombre del campo ID
     * @param {Object} nuevoRegistro - Datos del nuevo registro (sin ID)
     * @returns {Object} El registro creado con su ID asignado
     */
    const crear = (nombreTabla, campoId, nuevoRegistro) => {
        const registros = _obtener(LLAVES[nombreTabla]);
        nuevoRegistro[campoId] = _generarId(registros, campoId);
        nuevoRegistro.fechaCreacion = _fechaActual();
        nuevoRegistro.fechaModificacion = _fechaActual();
        registros.push(nuevoRegistro);
        _guardar(LLAVES[nombreTabla], registros);
        return nuevoRegistro;
    };

    /**
     * Actualiza un registro existente buscándolo por su ID.
     * Solo modifica los campos proporcionados en datosActualizados.
     * Simula el ON UPDATE CURRENT_TIMESTAMP de MySQL.
     * @param {string} nombreTabla - Nombre de la tabla
     * @param {string} campoId - Nombre del campo ID
     * @param {number} valorId - ID del registro a actualizar
     * @param {Object} datosActualizados - Campos a modificar
     * @returns {boolean} true si se actualizó, false si no se encontró
     */
    const actualizar = (nombreTabla, campoId, valorId, datosActualizados) => {
        const registros = _obtener(LLAVES[nombreTabla]);
        const indice = registros.findIndex(r => r[campoId] === valorId);
        if (indice === -1) return false;

        // Fusiona los datos existentes con los nuevos (spread operator)
        registros[indice] = {
            ...registros[indice],
            ...datosActualizados,
            fechaModificacion: _fechaActual()
        };
        _guardar(LLAVES[nombreTabla], registros);
        return true;
    };

    /**
     * Elimina un registro por su ID.
     * Simula un DELETE en MySQL (eliminación física, no soft-delete).
     * @param {string} nombreTabla - Nombre de la tabla
     * @param {string} campoId - Nombre del campo ID
     * @param {number} valorId - ID del registro a eliminar
     * @returns {boolean} true si se eliminó, false si no se encontró
     */
    const eliminar = (nombreTabla, campoId, valorId) => {
        const registros = _obtener(LLAVES[nombreTabla]);
        const registrosFiltrados = registros.filter(r => r[campoId] !== valorId);
        if (registrosFiltrados.length === registros.length) return false;
        _guardar(LLAVES[nombreTabla], registrosFiltrados);
        return true;
    };

    /**
     * Busca registros que coincidan con un filtro.
     * Permite búsquedas parciales en campos de texto.
     * @param {string} nombreTabla - Nombre de la tabla
     * @param {string} campo - Campo en el que buscar
     * @param {string} valor - Valor a buscar (búsqueda parcial)
     * @returns {Array} Registros que coinciden con la búsqueda
     */
    const buscar = (nombreTabla, campo, valor) => {
        const registros = _obtener(LLAVES[nombreTabla]);
        const valorMinusculas = String(valor).toLowerCase();
        return registros.filter(r =>
            String(r[campo]).toLowerCase().includes(valorMinusculas)
        );
    };

    /**
     * Obtiene registros relacionados por una llave foránea.
     * Simula un JOIN simple de MySQL.
     * @param {string} nombreTabla - Nombre de la tabla hija
     * @param {string} campoFk - Nombre del campo de llave foránea
     * @param {number} valorFk - Valor de la llave foránea
     * @returns {Array} Registros relacionados
     */
    const obtenerPorForanea = (nombreTabla, campoFk, valorFk) => {
        const registros = _obtener(LLAVES[nombreTabla]);
        return registros.filter(r => r[campoFk] === valorFk);
    };

    // =====================================================================
    // DATOS INICIALES (SEED DATA)
    // Equivalente al INSERT INTO del script SQL.
    // Solo se ejecuta si localStorage está vacío.
    // =====================================================================

    /**
     * Carga los datos de prueba si no existen datos previos.
     * Replica el módulo de SEED DATA del script SQL original.
     */
    const cargarDatosIniciales = () => {
        // Solo carga datos si la tabla de instituciones está vacía
        if (_obtener(LLAVES.instituciones).length > 0) return;

        // --- Instituciones (equivale a la tabla 'instituciones') ---
        const instituciones = [
            {
                idInstitucion: 1,
                nombreOficial: 'Universidad de Antioquia',
                naturaleza: 'PUBLICA',
                sitioWeb: 'https://www.udea.edu.co',
                fechaRegistro: _fechaActual()
            },
            {
                idInstitucion: 2,
                nombreOficial: 'Universidad EAFIT',
                naturaleza: 'PRIVADA',
                sitioWeb: 'https://www.eafit.edu.co',
                fechaRegistro: _fechaActual()
            },
            {
                idInstitucion: 3,
                nombreOficial: 'Corporación Universitaria Minuto de Dios',
                naturaleza: 'PRIVADA',
                sitioWeb: 'https://www.uniminuto.edu',
                fechaRegistro: _fechaActual()
            }
        ];
        _guardar(LLAVES.instituciones, instituciones);

        // --- Sedes (equivale a la tabla 'sedes_institucion') ---
        const sedes = [
            {
                idSede: 1,
                idInstitucion: 1,
                nombreSede: 'Sede Ciudad Universitaria',
                ciudad: 'Medellín',
                direccionFisica: 'Cl. 67 #53-108',
                esSedePrincipal: true
            },
            {
                idSede: 2,
                idInstitucion: 2,
                nombreSede: 'Campus Las Vegas',
                ciudad: 'Medellín',
                direccionFisica: 'Carrera 49 #7 Sur-50',
                esSedePrincipal: true
            },
            {
                idSede: 3,
                idInstitucion: 3,
                nombreSede: 'Sede Principal Bogotá',
                ciudad: 'Bogotá',
                direccionFisica: 'Cl. 81B #72B-70',
                esSedePrincipal: true
            },
            {
                idSede: 4,
                idInstitucion: 3,
                nombreSede: 'Sede Medellín',
                ciudad: 'Medellín',
                direccionFisica: 'Cra. 87 #30-65 Bello',
                esSedePrincipal: false
            }
        ];
        _guardar(LLAVES.sedesInstitucion, sedes);

        // --- Usuarios (equivale a la tabla 'usuarios') ---
        const usuarios = [
            {
                idUsuario: 1,
                nombreCompleto: 'Administrador Sistema',
                correoElectronico: 'admin@hubeducativo.co',
                hashContrasena: '$2b$12$hashEjemplo1',
                rol: 'ADMIN',
                estaActivo: true,
                fechaCreacion: _fechaActual(),
                fechaModificacion: _fechaActual()
            },
            {
                idUsuario: 2,
                nombreCompleto: 'Edwin Rios Sanchez',
                correoElectronico: 'edwin@uniminuto.edu.co',
                hashContrasena: '$2b$12$hashEjemplo2',
                rol: 'ESTUDIANTE',
                estaActivo: true,
                fechaCreacion: _fechaActual(),
                fechaModificacion: _fechaActual()
            },
            {
                idUsuario: 3,
                nombreCompleto: 'EAFIT Admisiones',
                correoElectronico: 'admisiones@eafit.edu.co',
                hashContrasena: '$2b$12$hashEjemplo3',
                rol: 'UNIVERSIDAD',
                estaActivo: true,
                fechaCreacion: _fechaActual(),
                fechaModificacion: _fechaActual()
            }
        ];
        _guardar(LLAVES.usuarios, usuarios);

        // --- Programas Académicos (equivale a la tabla 'programas_academicos') ---
        const programas = [
            {
                idPrograma: 1,
                idInstitucion: 1,
                codigoSnies: '12345',
                nombrePrograma: 'Ingeniería de Sistemas',
                nivelFormacion: 'PREGRADO',
                totalSemestres: 10,
                estaActivo: true
            },
            {
                idPrograma: 2,
                idInstitucion: 2,
                codigoSnies: '67890',
                nombrePrograma: 'Maestría en Administración',
                nivelFormacion: 'MAESTRIA',
                totalSemestres: 4,
                estaActivo: true
            },
            {
                idPrograma: 3,
                idInstitucion: 3,
                codigoSnies: '11223',
                nombrePrograma: 'Tecnología en Desarrollo de Software',
                nivelFormacion: 'PREGRADO',
                totalSemestres: 6,
                estaActivo: true
            }
        ];
        _guardar(LLAVES.programasAcademicos, programas);

        // --- Detalles de Operación (equivale a la tabla 'detalles_operacion') ---
        const detalles = [
            {
                idDetalle: 1,
                idPrograma: 1,
                costoSemestre: 4500000,
                modalidad: 'PRESENCIAL',
                jornada: 'DIURNA',
                estudiantesActivos: 1800,
                fechaActualizacion: _fechaActual()
            },
            {
                idDetalle: 2,
                idPrograma: 2,
                costoSemestre: 12000000,
                modalidad: 'PRESENCIAL',
                jornada: 'FINES_DE_SEMANA',
                estudiantesActivos: 120,
                fechaActualizacion: _fechaActual()
            },
            {
                idDetalle: 3,
                idPrograma: 3,
                costoSemestre: 2800000,
                modalidad: 'VIRTUAL',
                jornada: 'MIXTA',
                estudiantesActivos: 650,
                fechaActualizacion: _fechaActual()
            }
        ];
        _guardar(LLAVES.detallesOperacion, detalles);

        // --- Calidad y Beneficios (equivale a la tabla 'calidad_beneficios') ---
        const calidad = [
            {
                idBeneficio: 1,
                idPrograma: 1,
                acreditacionAltaCalidad: true,
                ofreceBecas: true,
                dobleTitulacion: false,
                requiereSegundoIdioma: true
            },
            {
                idBeneficio: 2,
                idPrograma: 2,
                acreditacionAltaCalidad: true,
                ofreceBecas: false,
                dobleTitulacion: true,
                requiereSegundoIdioma: true
            },
            {
                idBeneficio: 3,
                idPrograma: 3,
                acreditacionAltaCalidad: false,
                ofreceBecas: true,
                dobleTitulacion: false,
                requiereSegundoIdioma: false
            }
        ];
        _guardar(LLAVES.calidadBeneficios, calidad);

        console.log('Datos iniciales cargados exitosamente en localStorage.');
    };

    // =====================================================================
    // API PÚBLICA DEL MÓDULO
    // Solo se exponen las funciones que otros módulos necesitan.
    // =====================================================================
    return {
        obtenerTodos,
        obtenerPorId,
        crear,
        actualizar,
        eliminar,
        buscar,
        obtenerPorForanea,
        cargarDatosIniciales
    };
})();
