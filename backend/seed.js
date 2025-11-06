import { faker } from '@faker-js/faker/locale/es'; // Usamos el localizador en Español
import pool from './db.js';

// --- Funciones de Ayuda ---
function log(tabla, cantidad) {
    console.log(`✅ Generando ${cantidad} registros para la tabla [${tabla}]...`);
}

function getRandomId(ids) {
    return faker.helpers.arrayElement(ids);
}

// --- Generadores por Tabla ---

async function generarPelotones(client) {
    log('pelotones', 3);
    const res = await client.query(`
        INSERT INTO pelotones (nombre_peloton, ubicacion) VALUES
        ('Banda de Guerra', 'Edificio A - Sala 2'),
        ('Sinfónica Juvenil', 'Edificio B - Aula 4'),
        ('Trompetas del Liceo', 'Sala de Ensayo 1')
        RETURNING id_peloton;
    `);
    return res.rows.map(r => r.id_peloton);
}

async function generarCategorias(client) {
    log('categorias_instrumentos', 3);
    const res = await client.query(`
        INSERT INTO categorias_instrumentos (nombre_categoria, descripcion) VALUES
        ('Viento', 'Instrumentos de viento'),
        ('Cuerda', 'Instrumentos como violines y guitarras'),
        ('Percusión', 'Baterías, tambores y platillos')
        RETURNING id_categoria;
    `);
    return res.rows.map(r => r.id_categoria);
}

async function generarProveedores(client, cantidad) {
    log('proveedores', cantidad);
    let ids = [];
    for (let i = 0; i < cantidad; i++) {
        const query = `
            INSERT INTO proveedores (nombre_proveedor, persona_contacto, telefono, email, direccion)
            VALUES ($1, $2, $3, $4, $5) RETURNING id_proveedor;
        `;
        const values = [
            faker.company.name(),
            faker.person.fullName(),
            faker.phone.number(),
            faker.internet.email(),
            faker.location.streetAddress()
        ];
        const res = await client.query(query, values);
        ids.push(res.rows[0].id_proveedor);
    }
    return ids;
}

async function generarPersonal(client, cantidad, pelotonIds) {
    log('personal', cantidad);
    let personalIds = [];
    let tecnicoIds = [];
    let coordinadorIds = []; // <--- NUEVO: IDs para coordinadores

    // Asegurarnos de tener al menos 2 Técnicos y 2 Coordinadores
    const rolesEspeciales = ['Técnico', 'Técnico', 'Coordinador', 'Coordinador'];

    for (let i = 0; i < cantidad; i++) {
        const query = `
            INSERT INTO personal (nombre, apellido, rol, id_peloton)
            VALUES ($1, $2, $3, $4) RETURNING id_personal, rol;
        `;
        const rol = i < rolesEspeciales.length 
            ? rolesEspeciales[i] 
            : faker.helpers.arrayElement(['Estudiante', 'Instructor', 'Estudiante', 'Estudiante']); // Más estudiantes
        
        const values = [
            faker.person.firstName(),
            faker.person.lastName(),
            rol,
            getRandomId(pelotonIds)
        ];
        
        const res = await client.query(query, values);
        const newId = res.rows[0].id_personal;
        
        personalIds.push(newId);
        if (res.rows[0].rol === 'Técnico') {
            tecnicoIds.push(newId);
        }
        // <--- NUEVO: Guardar coordinadores ---
        if (res.rows[0].rol === 'Coordinador') {
            coordinadorIds.push(newId);
        }
        // <--- FIN NUEVO ---
    }
    // <--- NUEVO: Devolver coordinadores ---
    return { personalIds, tecnicoIds, coordinadorIds };
}

async function generarInstrumentos(client, cantidad, pelotonIds, categoriaIds, proveedorIds) {
    log('instrumentos', cantidad);
    let ids = [];
    const estados = ['Disponible', 'En uso', 'Mantenimiento', 'Baja'];

    for (let i = 0; i < cantidad; i++) {
        const query = `
            INSERT INTO instrumentos (nombre, tipo, numero_serie, marca, modelo, fecha_adquisicion, estado, id_peloton, id_categoria, id_proveedor)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id_instrumento;
        `;
        const values = [
            `${faker.word.noun()} ${faker.word.adjective()}`, // 1. nombre
            faker.word.noun(),                                // 2. tipo
            faker.string.uuid(),                              // 3. numero_serie
            faker.company.name().split(' ')[0],               // 4. marca
            faker.commerce.productName(),                     // 5. modelo
            faker.date.past({ years: 5 }),                    // 6. fecha_adquisicion
            faker.helpers.arrayElement(estados),              // 7. estado
            getRandomId(pelotonIds),                          // 8. id_peloton
            getRandomId(categoriaIds),                        // 9. id_categoria
            getRandomId(proveedorIds)                         // 10. id_proveedor
        ];
        const res = await client.query(query, values);
        ids.push(res.rows[0].id_instrumento);
    }
    return ids;
}

async function generarPrestamos(client, cantidad, devoluciones, instrumentoIds, personalIds) {
    log('prestamos_instrumento', cantidad);
    let devolucionesCreadas = 0;

    for (let i = 0; i < cantidad; i++) {
        const query = `
            INSERT INTO prestamos_instrumento (id_instrumento, id_personal, fecha_prestamo, fecha_devolucion_prevista, fecha_devolucion_real, condicion_devolucion)
            VALUES ($1, $2, $3, $4, $5, $6);
        `;
        
        const fecha_prestamo = faker.date.past({ years: 2 });
        const fecha_prevista = faker.date.future({ refDate: fecha_prestamo });
        
        let fecha_real = null;
        if (devolucionesCreadas < devoluciones) {
            fecha_real = faker.date.between({ from: fecha_prestamo, to: fecha_prevista });
            devolucionesCreadas++;
        }

        const values = [
            getRandomId(instrumentoIds),
            getRandomId(personalIds),
            fecha_prestamo,
            fecha_prevista,
            fecha_real,
            faker.lorem.sentence()
        ];
        await client.query(query, values);
    }
}

async function generarMantenimiento(client, cantidad, instrumentoIds, tecnicoIds) {
    log('mantenimiento_instrumento', cantidad);
    const tipos = ['Reparación', 'Limpieza', 'Revisión'];

    for (let i = 0; i < cantidad; i++) {
        const query = `
            INSERT INTO mantenimiento_instrumento (id_instrumento, fecha_registro, tipo_accion, descripcion, costo, id_tecnico)
            VALUES ($1, $2, $3, $4, $5, $6);
        `;
        const values = [
            getRandomId(instrumentoIds),
            faker.date.past({ years: 3 }),
            faker.helpers.arrayElement(tipos),
            faker.lorem.paragraph(),
            faker.finance.amount(50, 1000, 2), // Costo entre 50 y 1000 con 2 decimales
            getRandomId(tecnicoIds)
        ];
        await client.query(query, values);
    }
}


// =============================================================
// ===== INICIO: FUNCIONES NUEVAS PARA EVENTOS Y PEDIDOS =====
// =============================================================

async function generarPedidos(client, cantidad, personalIds) {
    log('pedidos_compra', cantidad);
    const estados = ['Pendiente', 'Aprobado', 'Enviado', 'Recibido', 'Rechazado'];

    for (let i = 0; i < cantidad; i++) {
        const query = `
            INSERT INTO pedidos_compra (fecha_solicitud, justificacion, estado_pedido, id_responsable)
            VALUES ($1, $2, $3, $4);
        `;
        const values = [
            faker.date.past({ years: 1 }),
            faker.lorem.sentence(),
            faker.helpers.arrayElement(estados),
            getRandomId(personalIds) // Usa la lista de todo el personal
        ];
        await client.query(query, values);
    }
}

async function generarEventos(client, cantidad, coordinadorIds, pelotonIds) {
    log('eventos_musicales', cantidad);
    
    // Asegurarnos de tener IDs de coordinadores
    if (coordinadorIds.length === 0) {
        console.warn('Advertencia: No se encontraron coordinadores, se asignarán eventos a personal aleatorio.');
        // Usar cualquier ID de personal si no hay coordinadores
        const res = await client.query('SELECT id_personal FROM personal LIMIT 5');
        coordinadorIds = res.rows.map(r => r.id_personal);
        if(coordinadorIds.length === 0) {
             console.error('Error fatal: No hay personal para asignar como coordinador de eventos.');
             return; // Salir si no hay personal en absoluto
        }
    }

    for (let i = 0; i < cantidad; i++) {
        const query = `
            INSERT INTO eventos_musicales (nombre_evento, fecha_evento, lugar, descripcion, id_coordinador, id_peloton)
            VALUES ($1, $2, $3, $4, $5, $6);
        `;
        const values = [
            faker.company.catchPhrase(),
            faker.date.future({ years: 1 }),
            faker.location.city(),
            faker.lorem.paragraph(),
            getRandomId(coordinadorIds), // Usa IDs de coordinadores
            getRandomId(pelotonIds)
        ];
        await client.query(query, values);
    }
}

// =============================================================
// ===== FIN: FUNCIONES NUEVAS PARA EVENTOS Y PEDIDOS =====
// =============================================================


// --- Función Principal ---

async function main() {
    console.log('Iniciando la siembra de datos...');
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        console.log('Borrando datos antiguos (TRUNCATE)...');
        
        // ¡CUIDADO! Esto borra todos los datos de estas tablas
        await client.query(`
            TRUNCATE TABLE 
                usuarios, codigos_aceptacion, pelotones, categorias_instrumentos,
                proveedores, personal, instrumentos, mantenimiento_instrumento,
                prestamos_instrumento, pedidos_compra, articulos_compra,
                almacen_instrumentos, eventos_musicales, eventos_instrumentos,
                repuestos_instrumentos, donaciones_instrumentos
            RESTART IDENTITY CASCADE;
        `);
        
        // --- Generar datos en orden ---
        
        // 1. Tablas base (sin dependencias)
        const pelotonIds = await generarPelotones(client);
        const categoriaIds = await generarCategorias(client);
        
        // 2. Tablas que dependen de las base
        const proveedorIds = await generarProveedores(client, 50);
        // <--- MODIFICADO: Capturar coordinadorIds ---
        const { personalIds, tecnicoIds, coordinadorIds } = await generarPersonal(client, 500, pelotonIds);
        
        // 3. Generar Instrumentos (depende de las anteriores)
        const instrumentoIds = await generarInstrumentos(client, 2000, pelotonIds, categoriaIds, proveedorIds);
        
        // 4. Generar Órdenes y Pagos (dependen de todo lo anterior)
        await generarPrestamos(client, 5000, 600, instrumentoIds, personalIds);
        await generarMantenimiento(client, 3000, instrumentoIds, tecnicoIds);
        
        // =============================================================
        // ===== INICIO: LLAMADAS A NUEVAS FUNCIONES =====
        // =============================================================
        
        // Generar 150 pedidos asignados a personal aleatorio
        await generarPedidos(client, 150, personalIds); 
        
        // Generar 50 eventos asignados a coordinadores
        await generarEventos(client, 50, coordinadorIds, pelotonIds);

        // =============================================================
        // ===== FIN: LLAMADAS A NUEVAS FUNCIONES =====
        // =============================================================
        
        await client.query('COMMIT');
        console.log('\n¡Siembra de datos completada exitosamente!');

    } catch (e) {
        await client.query('ROLLBACK');
        console.error('\nError durante la siembra. Haciendo ROLLBACK...');
        console.error(e);
    } finally {
        client.release();
        pool.end();
        console.log('Conexión a la base de datos cerrada.');
    }
}

// Ejecutar la función principal
main();