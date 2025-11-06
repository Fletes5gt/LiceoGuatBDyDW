// backend/db.js (Versión Corregida con export)
import pg from 'pg';
import 'dotenv/config'; // Carga las variables de entorno

// Configura tu conexión a PostgreSQL usando variables de entorno
const dbConfig = {
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'InstrumentosBandaLiceo',
    password: process.env.DB_PASSWORD || '55353738omfm', // Tu contraseña como fallback
    port: process.env.DB_PORT || 5432,
};

const pool = new pg.Pool(dbConfig);

// ===================================
// ===== INICIO: FUNCIÓN QUE FALTABA =====
// ===================================
// Esta es la función que tu server.js está intentando importar.
// La palabra 'export' al inicio es lo que la hace disponible.
export async function testDbConnection() {
    try {
        const res = await pool.query('SELECT NOW()');
        console.log('✅ Conexión a PostgreSQL establecida con éxito:', res.rows[0].now);
    } catch (err) {
        console.error('❌ Error al conectar a PostgreSQL:', err.message);
        console.log('---');
        console.log('FATAL: Asegúrate de que el servidor de PostgreSQL esté corriendo.');
        console.log('FATAL: Revisa que las variables en tu archivo .env (DB_USER, DB_PASSWORD, DB_PORT, etc.) sean correctas.');
        console.log('---');
        process.exit(1); // Detiene la aplicación si no se puede conectar a la BD
    }
}
// ===================================
// ===== FIN: FUNCIÓN QUE FALTABA =====
// ===================================


// Exporta el pool para usarlo en otras partes de la app
export default pool;