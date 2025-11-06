const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = 4000; // Puerto diferente para la API

// Middleware
app.use(cors()); // Habilita CORS para tu app React
app.use(express.json());

// =============================================================
// RUTAS PARA PROCEDIMIENTOS ALMACENADOS (Stored Procedures)
// =============================================================

// 1. ENDPOINT para sp_registrar_prestamo
app.post('/api/prestamos', async (req, res) => {
    const { id_instrumento, id_personal, fecha_prevista } = req.body;
    try {
        await pool.query('SELECT sp_registrar_prestamo($1, $2, $3)', [
            id_instrumento, id_personal, fecha_prevista
        ]);
        res.status(201).json({ message: 'Préstamo registrado exitosamente' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// 2. ENDPOINT para sp_registrar_devolucion
app.post('/api/prestamos/devolver', async (req, res) => {
    const { id_prestamo, condicion, nuevo_estado_instrumento } = req.body;
    try {
        await pool.query('SELECT sp_registrar_devolucion($1, $2, $3)', [
            id_prestamo, condicion, nuevo_estado_instrumento
        ]);
        res.status(200).json({ message: 'Devolución registrada exitosamente' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// 3. ENDPOINT para sp_agregar_instrumento
app.post('/api/instrumentos', async (req, res) => {
    const { 
        nombre, tipo, numero_serie, marca, modelo, 
        fecha_adquisicion, estado, id_peloton, id_categoria, id_proveedor 
    } = req.body;
    try {
        const result = await pool.query(
            'SELECT sp_agregar_instrumento($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)',
            [nombre, tipo, numero_serie, marca, modelo, fecha_adquisicion, estado, id_peloton, id_categoria, id_proveedor]
        );
        const nuevoId = result.rows[0].sp_agregar_instrumento;
        res.status(201).json({ id_instrumento: nuevoId, message: 'Instrumento agregado' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// 4. ENDPOINT para sp_actualizar_instrumento
app.put('/api/instrumentos/:id', async (req, res) => {
    const { id } = req.params;
    const { 
        nombre, tipo, marca, modelo, 
        estado, id_peloton, id_categoria, id_proveedor 
    } = req.body;

    const p_nombre = nombre || null;
    const p_tipo = tipo || null;
    const p_marca = marca || null;
    const p_modelo = modelo || null;
    const p_estado = estado || null;
    const p_id_peloton = id_peloton || null;
    const p_id_categoria = id_categoria || null;
    const p_id_proveedor = id_proveedor || null;

    try {
        await pool.query(
            'SELECT sp_actualizar_instrumento($1, $2, $3, $4, $5, $6, $7, $8, $9)',
            [id, p_nombre, p_tipo, p_marca, p_modelo, p_estado, p_id_peloton, p_id_categoria, p_id_proveedor]
        );
        res.status(200).json({ message: 'Instrumento actualizado' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});

// 5. ENDPOINT para sp_obtener_historial_mantenimiento
app.get('/api/instrumentos/:id/mantenimiento', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM sp_obtener_historial_mantenimiento($1)', [id]);
        res.status(200).json(result.rows);
    } catch (err) {
        // Este es el error que estabas viendo en la terminal
        console.error(err.message); 
        res.status(500).json({ error: err.message });
    }
});


// =============================================================
// RUTAS DE REPORTES (Vistas, Consultas y Explain)
// =============================================================

// --- RUTA PARA VISTAS ---
app.get('/api/views/:view_name', async (req, res) => {
    const { view_name } = req.params;
    const allowedViews = [
        'v_inventario_general',
        'v_prestamos_activos',
        'v_costos_mantenimiento',
        'v_pedidos_pendientes',
        'v_historial_prestamos_personal',
        'v_proximos_eventos',
        'v_inventario_por_estado',
        'v_articulos_por_proveedor'
    ];

    if (!allowedViews.includes(view_name)) {
        return res.status(400).json({ error: 'Vista no válida' });
    }

    try {
        const { rows } = await pool.query(`SELECT * FROM ${view_name}`);
        res.json(rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: err.message });
    }
});


// --- RUTA PARA CONSULTAS AVANZADAS ---
app.get('/api/query/:id', async (req, res) => {
    const { id } = req.params;
    let sql = '';

    // Un switch para manejar todas las consultas que devuelven datos
    // (ESTA SECCIÓN ESTABA CORRUPTA EN TU ARCHIVO)
    switch (id) {
        case '1':
            sql = `SELECT tipo_accion, SUM(costo) AS costo_total
                   FROM mantenimiento_instrumento GROUP BY tipo_accion;`;
            break;
        case '2':
            sql = `SELECT p.nombre, COUNT(m.id_mantenimiento) AS mantenimientos_realizados
                   FROM personal p JOIN mantenimiento_instrumento m ON p.id_personal = m.id_tecnico
                   GROUP BY p.id_personal, p.nombre HAVING COUNT(m.id_mantenimiento) > 1;`;
            break;
        case '3':
            sql = `SELECT i.nombre, SUM(m.costo) AS gasto_total
                   FROM instrumentos i JOIN mantenimiento_instrumento m ON i.id_instrumento = m.id_instrumento
                   GROUP BY i.id_instrumento, i.nombre HAVING SUM(m.costo) > 100.00;`;
            break;
        case '4':
            sql = `SELECT i.nombre AS instrumento, i.estado, COALESCE(p.nombre, 'No prestado') AS prestado_a
                   FROM instrumentos i
                   LEFT JOIN prestamos_instrumento pr ON i.id_instrumento = pr.id_instrumento AND pr.fecha_devolucion_real IS NULL
                   LEFT JOIN personal p ON pr.id_personal = p.id_personal;`;
            break;
        case '5':
            sql = `SELECT i.nombre, i.marca, i.fecha_adquisicion
                   FROM instrumentos i
                   LEFT JOIN mantenimiento_instrumento m ON i.id_instrumento = m.id_instrumento
                   WHERE m.id_mantenimiento IS NULL;`;
            break;
        case '6':
            sql = `SELECT p.nombre, p.apellido
                   FROM personal p
                   WHERE p.rol = 'Estudiante' AND NOT EXISTS (
                       SELECT 1 FROM prestamos_instrumento pr WHERE pr.id_personal = p.id_personal
                   );`;
            break;
        case '7':
            sql = `SELECT p.nombre_proveedor
                   FROM proveedores p
                   WHERE p.id_proveedor NOT IN (
                       SELECT DISTINCT ac.id_proveedor FROM articulos_compra ac WHERE ac.id_proveedor IS NOT NULL
                   );`;
            break;
        case '8':
            sql = `SELECT i.nombre AS instrumento, p.nombre AS personal, pr.fecha_prestamo
                   FROM instrumentos i
                   LEFT JOIN prestamos_instrumento pr ON i.id_instrumento = pr.id_instrumento
                   LEFT JOIN personal p ON pr.id_personal = p.id_personal
                   UNION
                   SELECT i.nombre AS instrumento, p.nombre AS personal, pr.fecha_prestamo
                   FROM personal p
                   LEFT JOIN prestamos_instrumento pr ON p.id_personal = pr.id_personal
                   LEFT JOIN instrumentos i ON pr.id_instrumento = i.id_instrumento;`;
            break;
        case '9':
            sql = `SELECT p.nombre_peloton, COUNT(i.id_instrumento) AS cantidad_instrumentos
                   FROM pelotones p
                   LEFT JOIN instrumentos i ON p.id_peloton = i.id_peloton
                   GROUP BY p.id_peloton, p.nombre_peloton
                   ORDER BY cantidad_instrumentos DESC LIMIT 3;`;
            break;
        case '10':
            sql = `SELECT i.nombre, SUM(m.costo) AS costo_total,
                       RANK() OVER (ORDER BY SUM(m.costo) DESC NULLS LAST) AS ranking_costo
                   FROM instrumentos i
                   LEFT JOIN mantenimiento_instrumento m ON i.id_instrumento = m.id_instrumento
                   GROUP BY i.id_instrumento, i.nombre;`;
            break;
        case '11':
            sql = `SELECT p.nombre_proveedor, SUM(ac.cantidad * ac.costo_unitario) AS valor_total_pedidos
                   FROM proveedores p
                   JOIN articulos_compra ac ON p.id_proveedor = ac.id_proveedor
                   GROUP BY p.id_proveedor, p.nombre_proveedor
                   ORDER BY valor_total_pedidos DESC LIMIT 1;`;
            break;
        case '12':
            sql = `SELECT p.nombre, p.apellido, MAX(pr.fecha_prestamo) AS ultimo_prestamo
                   FROM personal p
                   JOIN prestamos_instrumento pr ON p.id_personal = pr.id_personal
                   GROUP BY p.id_personal, p.nombre, p.apellido
                   HAVING MAX(pr.fecha_prestamo) < (CURRENT_DATE - INTERVAL '1 year');`;
            break;
        case '13':
            sql = `WITH costos_instrumento AS (
                       SELECT i.id_instrumento, i.nombre, COALESCE(SUM(m.costo), 0) AS costo_total
                       FROM instrumentos i
                       LEFT JOIN mantenimiento_instrumento m ON i.id_instrumento = m.id_instrumento
                       GROUP BY i.id_instrumento, i.nombre
                   ),
                   costos_acumulados AS (
                       SELECT id_instrumento, nombre, costo_total,
                           SUM(costo_total) OVER (ORDER BY costo_total DESC) AS costo_acumulado,
                           SUM(costo_total) OVER () AS gran_total
                       FROM costos_instrumento
                   )
                   SELECT nombre, costo_total, (costo_acumulado / gran_total) AS porcentaje_acumulado,
                       CASE
                           WHEN (costo_acumulado / gran_total) <= 0.8 THEN 'A'
                           WHEN (costo_acumulado / gran_total) <= 0.95 THEN 'B'
                           ELSE 'C'
                       END AS categoria_abc
                   FROM costos_acumulados
                   WHERE gran_total > 0 ORDER BY costo_total DESC;`;
            break;
        case '16':
            sql = `SELECT c.nombre_categoria, COUNT(i.id_instrumento) AS cantidad
                   FROM categorias_instrumentos c
                   JOIN instrumentos i ON c.id_categoria = i.id_categoria
                   GROUP BY c.id_categoria, c.nombre_categoria
                   HAVING COUNT(i.id_instrumento) > 1;`;
            break;
        case '17':
            sql = `SELECT id_pedido, SUM(cantidad * costo_unitario) AS valor_total_pedido
                   FROM articulos_compra
                   GROUP BY id_pedido ORDER BY valor_total_pedido DESC;`;
            break;
        case '18':
            sql = `SELECT m.id_mantenimiento, i.nombre AS instrumento, m.costo
                   FROM mantenimiento_instrumento m
                   JOIN instrumentos i ON m.id_instrumento = i.id_instrumento
                   WHERE m.costo > (
                       SELECT AVG(costo) FROM mantenimiento_instrumento WHERE costo IS NOT NULL AND costo > 0
                   );`;
            break;
        case '19':
            sql = `SELECT nombre, fecha_adquisicion,
                       CASE 
                           WHEN fecha_adquisicion >= (CURRENT_DATE - INTERVAL '1 year') THEN 'Nuevo (Menos de 1 año)'
                           WHEN fecha_adquisicion < (CURRENT_DATE - INTERVAL '5 years') THEN 'Antiguo (Más de 5 años)'
                           ELSE 'Usado (1-5 años)'
                       END AS antiguedad
                   FROM instrumentos WHERE fecha_adquisicion IS NOT NULL;`;
            break;
        case '20':
            sql = `SELECT p.nombre_peloton
                   FROM pelotones p
                   LEFT JOIN personal pe ON p.id_peloton = pe.id_peloton
                   WHERE pe.id_personal IS NULL;`;
            break;
        case '21':
            sql = `SELECT p.nombre, COUNT(pr.id_prestamo) AS total_prestamos,
                       DENSE_RANK() OVER (ORDER BY COUNT(pr.id_prestamo) DESC) AS ranking
                   FROM personal p
                   LEFT JOIN prestamos_instrumento pr ON p.id_personal = pr.id_personal
                   GROUP BY p.id_personal, p.nombre
                   ORDER BY total_prestamos DESC;`;
            break;
        case '22':
            sql = `SELECT EXTRACT(YEAR FROM fecha_adquisicion) AS anio_adquisicion,
                       COUNT(id_instrumento) AS cantidad_adquirida
                   FROM instrumentos
                   WHERE fecha_adquisicion IS NOT NULL
                   GROUP BY anio_adquisicion ORDER BY anio_adquisicion DESC;`;
            break;
        case '23':
            sql = `SELECT d.fecha_donacion, i.nombre AS instrumento, d.donante,
                       COALESCE(p.nombre_proveedor, 'Proveedor Original Desconocido') AS proveedor_original
                   FROM donaciones_instrumentos d
                   LEFT JOIN instrumentos i ON d.id_instrumento = i.id_instrumento
                   LEFT JOIN proveedores p ON i.id_proveedor = p.id_proveedor
                   ORDER BY d.fecha_donacion DESC;`;
            break;
        default:
            return res.status(400).json({ error: 'Consulta no válida' });
    }

    // Ejecutar la consulta
    try {
        const { rows } = await pool.query(sql);
        res.json(rows);
    } catch (err) {
        // Este es el error que estabas viendo en la terminal
        console.error(`Error en Consulta ${id}: ${err.message}`);
        res.status(500).json({ error: err.message, query: sql });
    }
});


// --- RUTA PARA EXPLAIN ANALYZE ---
app.get('/api/explain/:id', async (req, res) => {
    const { id } = req.params;
    let sql = '';

    // (ESTA SECCIÓN TAMBIÉN ESTABA CORRUPTA EN TU ARCHIVO)
    switch (id) {
        // Idx 1: idx_prestamos_personal_fecha
        case 'idx1':
            sql = `EXPLAIN ANALYZE SELECT * FROM prestamos_instrumento WHERE id_personal = 3 ORDER BY fecha_prestamo;`;
            break;
        // Idx 2: idx_mantenimiento_tipo_fecha
        case 'idx2':
            sql = `EXPLAIN ANALYZE SELECT * FROM mantenimiento_instrumento WHERE id_instrumento = 3 AND tipo_accion = 'Reparación';`;
            break;
        // Idx 3: idx_articulos_pedido_proveedor
        case 'idx3':
            sql = `EXPLAIN ANALYZE SELECT * FROM articulos_compra WHERE id_pedido = 1 AND id_proveedor = 2;`;
            break;
        // Idx 4: idx_eventos_evento_instrumento
        case 'idx4':
            sql = `EXPLAIN ANALYZE SELECT * FROM eventos_instrumentos WHERE id_evento = 1;`;
            break;
        // Idx 5: idx_instrumentos_categoria_peloton
        case 'idx5':
            sql = `EXPLAIN ANALYZE SELECT nombre, marca, estado 
                   FROM instrumentos 
                   WHERE id_categoria = 1 AND id_peloton = 1;`;
            break;
        // Idx 6: idx_pedidos_estado_fecha
        case 'idx6':
            sql = `EXPLAIN ANALYZE SELECT id_pedido, justificacion
                   FROM pedidos_compra
                   WHERE estado_pedido = 'Pendiente'
                   ORDER BY fecha_solicitud DESC;`;
            break;
        // Idx 7: idx_personal_lower_nombre
        case 'idx7':
            sql = `EXPLAIN ANALYZE SELECT * FROM personal WHERE LOWER(nombre) = 'maría';`;
            break;
        // Idx 8: idx_proveedores_lower_email
        case 'idx8':
            sql = `EXPLAIN ANALYZE SELECT * FROM proveedores WHERE LOWER(email) = 'ventas@musicalcenter.gt';`;
            break;
        // --- Prueba de Contraste (Sin Índice) ---
        case 'idx_no':
            sql = `EXPLAIN ANALYZE SELECT * FROM instrumentos WHERE marca = 'Yamaha';`;
            break;
        default:
            return res.status(400).json({ error: 'Consulta EXPLAIN no válida' });
    }

    try {
        const { rows } = await pool.query(sql);
        const plan = rows.map(row => row['QUERY PLAN']).join('\n');
        res.json({ plan: plan });
    } catch (err) {
        // Este es el error que estabas viendo en la terminal
        console.error(`Error en EXPLAIN ${id}: ${err.message}`);
        res.status(500).json({ error: err.message, query: sql });
    }
});

// --- INICIAR EL SERVIDOR ---
app.listen(PORT, () => {
    console.log(`Servidor API completo corriendo en http://localhost:${PORT}`);
});