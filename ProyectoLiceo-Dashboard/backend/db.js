const { Pool } = require('pg');

// Usa las MISMAS credenciales que tu proyecto EJS
const pool = new Pool({
    user: 'postgres', // o tu usuario
    host: 'localhost',
    database: 'InstrumentosBandaLiceo',
    password: '55353738omfm', // tu contraseña de postgres
    port: 5432,
});

module.exports = pool;