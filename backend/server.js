import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import bodyParser from 'body-parser';
import cors from 'cors';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import pool, { testDbConnection } from './db.js'; // Importamos la función

// ===== INICIO: NUEVAS IMPORTACIONES PARA GOOGLE AUTH =====
import 'dotenv/config'; // Carga las variables de .env
import passport from 'passport';
import './passport-setup.js'; // Importa la configuración de passport
// ===== FIN: NUEVAS IMPORTACIONES =====
import morgan from 'morgan'; // <-- AÑADIDO PARA LOGGER

// Solución para __dirname en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(morgan('dev')); // <-- AÑADIDO PARA LOGGER

// Middlewares estándar
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Configurar sesiones
app.use(session({
    secret: 'banda-de-guerra-liceo-guatemala-2025',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Poner en true si usas HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 1 día
    }
}));

// ===== INICIO: INICIALIZAR PASSPORT (DEBE IR DESPUÉS DE SESSION) =====
app.use(passport.initialize());
app.use(passport.session());
// ===== FIN: INICIALIZAR PASSPORT =====


// --- Middleware: Autenticación Simple ---
function isAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    // Si no está autenticado por sesión, chequear si está por passport
    if (req.isAuthenticated()) {
        // Si está autenticado por passport, crear la sesión manualmente
        // req.user es poblado por passport.deserializeUser
        req.session.user = { 
            id: req.user.id, 
            username: req.user.username, 
            rol: req.user.rol 
        };
        return next();
    }
    res.redirect('/');
}

// --- Middleware: Autenticación de Administrador ---
function isAdmin(req, res, next) {
    // Primero, asegurar que la sesión exista (usando la lógica de isAuthenticated)
    if (!req.session || !req.session.user) {
        if (!req.isAuthenticated()) {
            return res.redirect('/');
        }
        // Si está autenticado por passport pero no en sesión, creamos la sesión
        req.session.user = { 
            id: req.user.id, 
            username: req.user.username, 
            rol: req.user.rol 
        };
    }
    
    // Ahora que sabemos que req.session.user existe, validamos el rol
    if (req.session.user.rol === 'administrador') {
        return next();
    }
    
    // Si no es admin, redirigir
    res.redirect('/dashboard-estudiante');
}

// Configurar EJS y views
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'frontend', 'views'));

// Servir archivos estáticos
const publicPath = path.join(__dirname, '..', 'frontend', 'public');
app.use(express.static(publicPath));

// ===========================================
// RUTAS DE VISTAS (Login, Admin, Estudiante)
// ===========================================
app.get('/', (req, res) => {
    if (req.session && req.session.user) {
        const redirectUrl = req.session.user.rol === 'administrador' ? '/dashboard' : '/dashboard-estudiante';
        return res.redirect(redirectUrl);
    }
    res.render('index');
});
app.get('/register', (req, res) => {
    if (req.session && req.session.user) {
        const redirectUrl = req.session.user.rol === 'administrador' ? '/dashboard' : '/dashboard-estudiante';
        return res.redirect(redirectUrl);
    }
    res.render('register');
});
app.get('/logout', (req, res) => {
    // Logout de passport
    req.logout((err) => {
        if (err) { console.error('Error en req.logout:', err); }
        
        // Destruir la sesión de express
        req.session.destroy((err) => {
            if (err) console.error('Error al cerrar sesión:', err);
            res.redirect('/');
        });
    });
});

// ... (El resto de tus rutas de vistas /dashboard, /instrumentos, etc. se quedan igual)
app.get('/dashboard', isAdmin, (req, res) => {
    res.render('dashboard', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true });
});
app.get('/instrumentos', isAdmin, (req, res) => res.render('instrumentos', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true }));
app.get('/mantenimiento', isAdmin, (req, res) => res.render('mantenimiento', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true }));
app.get('/personal', isAdmin, (req, res) => res.render('personal', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true }));
app.get('/eventos', isAdmin, (req, res) => res.render('eventos', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true }));
app.get('/prestamos', isAdmin, (req, res) => res.render('prestamos', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true }));
app.get('/pedidos', isAdmin, (req, res) => res.render('pedidos', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true }));
app.get('/proveedores', isAdmin, (req, res) => res.render('proveedores', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true }));

// Rutas de Estudiante
app.get('/dashboard-estudiante', isAuthenticated, (req, res) => {
    res.render('dashboard-estudiante', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true });
});
app.get('/instrumentos-estudiante', isAuthenticated, (req, res) => {
    res.render('instrumentos-estudiante', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true });
});
app.get('/eventos-estudiante', isAuthenticated, (req, res) => {
    res.render('eventos-estudiante', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true });
});
app.get('/mantenimiento-estudiante', isAuthenticated, (req, res) => {
    res.render('mantenimiento-estudiante', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true });
});
app.get('/proveedores-estudiante', isAuthenticated, (req, res) => {
    res.render('proveedores-estudiante', { username: req.session.user.username, user_rol: req.session.user.rol, showSidebarButton: true });
});

// Ruta de Simon Dice (Tu ejemplo original)
app.get('/programas/ActividadSimonDice', isAuthenticated, (req, res) => {
    try {
        let highScore = 0;
        res.render('programas/ActividadSimonDice/index', { 
            highScore: highScore,
            username: req.session.user.username,
            user_rol: req.session.user.rol
        });
    } catch (error) {
        console.error('Error al cargar Simón Dice:', error);
        res.status(500).send('Error al cargar el juego: ' + error.message);
    }
});

// ===================================
// ===== RUTAS DE PROGRAMAS BORRADAS =====
// ===================================
// (Las rutas para /programas/dados, /programas/ajedrez, etc. se han eliminado)
// app.get('/programas/acdk', ...) <-- ELIMINADA
// app.get('/programas/calculadora', ...) <-- ELIMINADA
// ...etc.


// ============ API ENDPOINTS - AUTH ============
// ... (Todo tu código de API/Auth se queda igual)
// --- API: Registro (Formulario) ---
app.post('/api/auth/register', async (req, res) => {
    const { username, password, email, rol, codigo_admin } = req.body;
    // La contraseña AHORA es solo obligatoria si no es por Google
    if (!username || !password || !rol) return res.status(400).json({ message: 'Usuario, contraseña y rol son obligatorios.' });
    if (rol !== 'estudiante' && rol !== 'administrador') return res.status(400).json({ message: 'Rol no válido.' });
    let rolAsignado = 'estudiante';
    if (rol === 'administrador') {
        if (!codigo_admin || codigo_admin !== 'ADMINLICEOGT') return res.status(403).json({ message: 'El Código de Administrador es incorrecto.' });
        rolAsignado = 'administrador';
    }
    try {
        const checkUser = await pool.query('SELECT * FROM usuarios WHERE username = $1', [username]);
        if (checkUser.rows.length > 0) return res.status(400).json({ message: 'El nombre de usuario ya existe.' });
        if (email && email.trim() !== '') {
            const checkEmail = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
            if (checkEmail.rows.length > 0) return res.status(400).json({ message: 'El email ya está registrado.' });
        }
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);
        const result = await pool.query(
            'INSERT INTO usuarios (username, password_hash, email, rol) VALUES ($1, $2, $3, $4) RETURNING id, username, rol',
            [username, password_hash, (email && email.trim() !== '') ? email : null, rolAsignado]
        );
        return res.status(201).json({ message: `Registro exitoso como ${rolAsignado}. Ahora puedes iniciar sesión.`, user: result.rows[0] });
    } catch (error) {
        console.error('Error en el registro:', error);
        if (error.code === '23505') return res.status(400).json({ message: 'El usuario o email ya existe (Error DB).' });
        return res.status(500).json({ message: 'Error interno del servidor al registrar.' });
    }
});

// --- API: Login (Formulario) ---
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'Datos incompletos' });
    try {
        const userResult = await pool.query('SELECT * FROM usuarios WHERE username = $1', [username]);
        const user = userResult.rows[0];
        
        // 1. Chequear si el usuario existe
        if (!user) return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
        
        // 2. Chequear si el usuario se registró con Google (no tiene contraseña)
        if (!user.password_hash) {
            return res.status(401).json({ message: 'Este usuario se registró con Google. Por favor, usa el botón de Google.' });
        }

        // 3. Chequear contraseña
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
        
        // 4. Crear sesión
        req.session.user = { id: user.id, username: user.username, rol: user.rol };
        const redirectUrl = user.rol === 'administrador' ? '/dashboard' : '/dashboard-estudiante';
        return res.json({ message: 'Login exitoso', user: { username: user.username, rol: user.rol }, redirectUrl: redirectUrl });
    } catch (error) {
        console.error('Error en login:', error);
        return res.status(500).json({ message: 'Error interno del servidor al iniciar sesión', details: error.message });
    }
});

// API: Verificar sesión
app.get('/api/auth/check', (req, res) => {
    if (req.session && req.session.user) {
        return res.json({ authenticated: true, user: req.session.user });
    }
    return res.json({ authenticated: false });
});

// ===== INICIO: NUEVAS RUTAS DE GOOGLE AUTH =====

// 1. Ruta para iniciar el proceso de Google
// El usuario hace clic en el botón "Iniciar con Google" y es enviado aquí.
app.get('/api/auth/google',
  passport.authenticate('google', { 
    scope: ['profile', 'email'] // Pedimos el perfil y el email del usuario
  })
);

// 2. Ruta de Callback
// Google redirige al usuario aquí después de que inician sesión en Google.
app.get('/api/auth/google/callback', 
  passport.authenticate('google', { 
    failureRedirect: '/' // Si fallan, de vuelta al login
  }),
  (req, res) => {
    // Autenticación exitosa. req.user es poblado por passport.
    // Creamos la sesión manualmente
    req.session.user = {
        id: req.user.id,
        username: req.user.username,
        rol: req.user.rol
    };
    
    // Redirigir al dashboard correspondiente
    const redirectUrl = req.user.rol === 'administrador' ? '/dashboard' : '/dashboard-estudiante';
    res.redirect(redirectUrl);
  }
);

// ===== FIN: NUEVAS RUTAS DE GOOGLE AUTH =====


// ==========================================================
// ===== API ENDPOINTS - CRUD (SIN CAMBIOS, PERO INCLUIDOS)
// ==========================================================
// ... (Todo tu código de API/CRUD (Instrumentos, Mantenimiento, etc.) se queda igual)
// --- INSTRUMENTOS (Con Filtros) ---
app.get('/api/instrumentos', isAuthenticated, async (req, res) => {
    try {
        const { nombre, estado, id_peloton, id_categoria } = req.query;
        let queryParams = [];
        let whereClauses = "WHERE 1=1"; 

        if (nombre) {
            queryParams.push(`%${nombre}%`);
            whereClauses += ` AND i.nombre ILIKE $${queryParams.length}`;
        }
        if (estado) {
            queryParams.push(estado);
            whereClauses += ` AND i.estado = $${queryParams.length}`;
        }
        if (id_peloton) {
            queryParams.push(parseInt(id_peloton));
            whereClauses += ` AND i.id_peloton = $${queryParams.length}`;
        }
        if (id_categoria) {
            queryParams.push(parseInt(id_categoria));
            whereClauses += ` AND i.id_categoria = $${queryParams.length}`;
        }

        const baseQuery = `
            SELECT 
                i.id_instrumento, i.nombre, 
                COALESCE(i.numero_serie, 'N/A') AS numero_serie, 
                i.marca, i.estado, i.tipo, i.modelo, i.fecha_adquisicion,
                i.id_proveedor, i.id_peloton, i.id_categoria,
                COALESCE(p.nombre_peloton, 'N/A') AS nombre_peloton, 
                COALESCE(c.nombre_categoria, 'N/A') AS nombre_categoria
            FROM instrumentos i
            LEFT JOIN pelotones p ON i.id_peloton = p.id_peloton
            LEFT JOIN categorias_instrumentos c ON i.id_categoria = c.id_categoria
        `;
        
        const finalQuery = `${baseQuery} ${whereClauses} ORDER BY i.id_instrumento ASC`;
        const result = await pool.query(finalQuery, queryParams);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener instrumentos:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- MANTENIMIENTO (Con Filtros) ---
app.get('/api/mantenimiento', isAuthenticated, async (req, res) => {
    try {
        const { id_instrumento, id_tecnico, tipo_accion, fecha_desde, fecha_hasta } = req.query;
        let queryParams = [];
        let whereClauses = "WHERE 1=1";

        if (id_instrumento) {
            queryParams.push(parseInt(id_instrumento));
            whereClauses += ` AND m.id_instrumento = $${queryParams.length}`;
        }
        if (id_tecnico) {
            queryParams.push(parseInt(id_tecnico));
            whereClauses += ` AND m.id_tecnico = $${queryParams.length}`;
        }
        if (tipo_accion) {
            queryParams.push(tipo_accion);
            whereClauses += ` AND m.tipo_accion = $${queryParams.length}`;
        }
        if (fecha_desde) {
            queryParams.push(fecha_desde);
            whereClauses += ` AND m.fecha_registro >= $${queryParams.length}`;
        }
        if (fecha_hasta) {
            queryParams.push(fecha_hasta);
            whereClauses += ` AND m.fecha_registro <= $${queryParams.length}`;
        }

        const query = `
            SELECT 
                m.id_mantenimiento, m.id_instrumento, m.fecha_registro, 
                m.tipo_accion, m.descripcion, m.costo, m.id_tecnico,
                COALESCE(i.nombre, 'N/A') AS nombre_instrumento,
                COALESCE(CONCAT(p.nombre, ' ', p.apellido), 'N/A') AS nombre_tecnico
            FROM mantenimiento_instrumento m
            LEFT JOIN instrumentos i ON m.id_instrumento = i.id_instrumento
            LEFT JOIN personal p ON m.id_tecnico = p.id_personal
            ${whereClauses}
            ORDER BY m.fecha_registro DESC, m.id_mantenimiento DESC
        `;
        const result = await pool.query(query, queryParams);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener mantenimientos:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- PERSONAL (Con Filtros) ---
app.get('/api/personal', isAuthenticated, async (req, res) => {
    try {
        const { nombre, rol, id_peloton } = req.query;
        let queryParams = [];
        let whereClauses = "WHERE 1=1";

        if (nombre) {
            queryParams.push(`%${nombre}%`);
            whereClauses += ` AND (p.nombre ILIKE $${queryParams.length} OR p.apellido ILIKE $${queryParams.length})`;
        }
        if (rol) {
            queryParams.push(rol);
            whereClauses += ` AND p.rol = $${queryParams.length}`;
        }
        if (id_peloton) {
            queryParams.push(parseInt(id_peloton));
            whereClauses += ` AND p.id_peloton = $${queryParams.length}`;
        }

        const query = `
            SELECT 
                p.id_personal, p.nombre, p.apellido, 
                p.rol, p.id_peloton,
                COALESCE(pl.nombre_peloton, 'N/A') AS nombre_peloton
            FROM personal p
            LEFT JOIN pelotones pl ON p.id_peloton = pl.id_peloton
            ${whereClauses}
            ORDER BY p.id_personal ASC
        `;
        const result = await pool.query(query, queryParams);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener personal:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- PRESTAMOS (Con Filtros) ---
app.get('/api/prestamos', isAuthenticated, async (req, res) => {
    try {
        const { id_instrumento, id_personal, fecha_desde, fecha_hasta, estado_prestamo } = req.query;
        let queryParams = [];
        let whereClauses = "WHERE 1=1";

        if (id_instrumento) {
            queryParams.push(parseInt(id_instrumento));
            whereClauses += ` AND pr.id_instrumento = $${queryParams.length}`;
        }
        if (id_personal) {
            queryParams.push(parseInt(id_personal));
            whereClauses += ` AND pr.id_personal = $${queryParams.length}`;
        }
        if (fecha_desde) {
            queryParams.push(fecha_desde);
            whereClauses += ` AND pr.fecha_prestamo >= $${queryParams.length}`;
        }
        if (fecha_hasta) {
            queryParams.push(fecha_hasta);
            whereClauses += ` AND pr.fecha_prestamo <= $${queryParams.length}`;
        }
        if (estado_prestamo === 'Pendiente') {
            whereClauses += ` AND pr.fecha_devolucion_real IS NULL`;
        } else if (estado_prestamo === 'Devuelto') {
            whereClauses += ` AND pr.fecha_devolucion_real IS NOT NULL`;
        }

        const query = `
            SELECT 
                pr.id_prestamo, pr.id_instrumento, pr.id_personal,
                pr.fecha_prestamo, pr.fecha_devolucion_prevista, 
                pr.fecha_devolucion_real, pr.condicion_devolucion,
                COALESCE(i.nombre, 'N/A') AS nombre_instrumento, 
                COALESCE(CONCAT(p.nombre, ' ', p.apellido), 'N/A') AS nombre_personal
            FROM prestamos_instrumento pr
            LEFT JOIN instrumentos i ON pr.id_instrumento = i.id_instrumento
            LEFT JOIN personal p ON pr.id_personal = p.id_personal
            ${whereClauses}
            ORDER BY pr.fecha_prestamo DESC, pr.id_prestamo DESC
        `;
        const result = await pool.query(query, queryParams);
        res.json(result.rows);
    } catch (error)
    {
        console.error('Error al obtener prestamos:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- PEDIDOS (Con Filtros) ---
app.get('/api/pedidos', isAuthenticated, async (req, res) => {
    try {
        const { id_responsable, estado_pedido, fecha_desde, fecha_hasta } = req.query;
        let queryParams = [];
        let whereClauses = "WHERE 1=1";

        if (id_responsable) {
            queryParams.push(parseInt(id_responsable));
            whereClauses += ` AND pc.id_responsable = $${queryParams.length}`;
        }
        if (estado_pedido) {
            queryParams.push(estado_pedido);
            whereClauses += ` AND pc.estado_pedido = $${queryParams.length}`;
        }
        if (fecha_desde) {
            queryParams.push(fecha_desde);
            whereClauses += ` AND pc.fecha_solicitud >= $${queryParams.length}`;
        }
        if (fecha_hasta) {
            queryParams.push(fecha_hasta);
            whereClauses += ` AND pc.fecha_solicitud <= $${queryParams.length}`;
        }

        const query = `
            SELECT 
                pc.id_pedido, pc.fecha_solicitud, pc.justificacion, 
                pc.estado_pedido, pc.id_responsable,
                COALESCE(CONCAT(p.nombre, ' ', p.apellido), 'N/A') AS nombre_responsable
            FROM pedidos_compra pc
            LEFT JOIN personal p ON pc.id_responsable = p.id_personal
            ${whereClauses}
            ORDER BY pc.fecha_solicitud DESC
        `;
        const result = await pool.query(query, queryParams);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener pedidos:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- PROVEEDORES (Con Filtros) ---
app.get('/api/proveedores', isAuthenticated, async (req, res) => {
    try {
        const { nombre, contacto, email } = req.query;
        let queryParams = [];
        let whereClauses = "WHERE 1=1";

        if (nombre) {
            queryParams.push(`%${nombre}%`);
            whereClauses += ` AND nombre_proveedor ILIKE $${queryParams.length}`;
        }
        if (contacto) {
            queryParams.push(`%${contacto}%`);
            whereClauses += ` AND persona_contacto ILIKE $${queryParams.length}`;
        }
        if (email) {
            queryParams.push(`%${email}%`);
            whereClauses += ` AND email ILIKE $${queryParams.length}`;
        }
        
        const query = `
            SELECT 
                id_proveedor, 
                nombre_proveedor, 
                persona_contacto, 
                telefono, 
                email, 
                direccion 
            FROM proveedores 
            ${whereClauses}
            ORDER BY id_proveedor ASC
        `;
        const result = await pool.query(query, queryParams);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener proveedores:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- EVENTOS (Con Filtros) ---
app.get('/api/eventos', isAuthenticated, async (req, res) => {
    try {
        const { nombre_evento, id_coordinador, id_peloton, fecha_desde, fecha_hasta } = req.query;
        let queryParams = [];
        let whereClauses = "WHERE 1=1";

        if (nombre_evento) {
            queryParams.push(`%${nombre_evento}%`);
            whereClauses += ` AND em.nombre_evento ILIKE $${queryParams.length}`;
        }
        if (id_coordinador) {
            queryParams.push(parseInt(id_coordinador));
            whereClauses += ` AND em.id_coordinador = $${queryParams.length}`;
        }
        if (id_peloton) {
            queryParams.push(parseInt(id_peloton));
            whereClauses += ` AND em.id_peloton = $${queryParams.length}`;
        }
        if (fecha_desde) {
            queryParams.push(fecha_desde);
            whereClauses += ` AND em.fecha_evento >= $${queryParams.length}`;
        }
        if (fecha_hasta) {
            queryParams.push(fecha_hasta);
            whereClauses += ` AND em.fecha_evento <= $${queryParams.length}`;
        }
        
        const query = `
            SELECT 
                em.id_evento, em.nombre_evento, em.fecha_evento, 
                em.lugar, em.descripcion, em.id_coordinador, em.id_peloton,
                COALESCE(CONCAT(p.nombre, ' ', p.apellido), 'N/A') AS nombre_coordinador,
                COALESCE(pl.nombre_peloton, 'N/A') AS nombre_peloton
            FROM eventos_musicales em
            LEFT JOIN personal p ON em.id_coordinador = p.id_personal
            LEFT JOIN pelotones pl ON em.id_peloton = pl.id_peloton
            ${whereClauses}
            ORDER BY em.fecha_evento DESC
        `;
        const result = await pool.query(query, queryParams);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener eventos:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// ===================================
// ===== RUTAS PUT (EDITAR)
// ===================================
// ... (Todo el código de RUTAS PUT se queda igual)
// --- RUTA PUT (EDITAR) PARA INSTRUMENTOS ---
app.put('/api/instrumentos/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, tipo, numero_serie, marca, modelo, fecha_adquisicion, estado, id_peloton, id_categoria, id_proveedor } = req.body;
        const result = await pool.query(
            `UPDATE instrumentos 
             SET nombre = $1, tipo = $2, numero_serie = $3, marca = $4, modelo = $5, 
                 fecha_adquisicion = $6, estado = $7, id_peloton = $8, 
                 id_categoria = $9, id_proveedor = $10
             WHERE id_instrumento = $11
             RETURNING *`,
            [nombre, tipo, numero_serie, marca, modelo, fecha_adquisicion, estado, id_peloton, id_categoria, id_proveedor, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Instrumento no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar instrumento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- RUTA PUT (EDITAR) PARA MANTENIMIENTO ---
app.put('/api/mantenimiento/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { id_instrumento, fecha_registro, tipo_accion, descripcion, costo, id_tecnico } = req.body;
        const result = await pool.query(
            `UPDATE mantenimiento_instrumento 
             SET id_instrumento = $1, fecha_registro = $2, tipo_accion = $3, 
                 descripcion = $4, costo = $5, id_tecnico = $6
             WHERE id_mantenimiento = $7
             RETURNING *`,
            [id_instrumento, fecha_registro, tipo_accion, descripcion, costo, id_tecnico, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Registro de mantenimiento no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar mantenimiento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- RUTA PUT (EDITAR) PARA PERSONAL ---
app.put('/api/personal/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, apellido, rol, id_peloton } = req.body;
        const result = await pool.query(
            `UPDATE personal 
             SET nombre = $1, apellido = $2, rol = $3, id_peloton = $4
             WHERE id_personal = $5
             RETURNING *`,
            [nombre, apellido || null, rol, id_peloton, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Personal no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar personal:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- RUTA PUT (EDITAR) PARA EVENTOS ---
app.put('/api/eventos/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre_evento, fecha_evento, lugar, descripcion, id_coordinador, id_peloton } = req.body;
        const result = await pool.query(
            `UPDATE eventos_musicales 
             SET nombre_evento = $1, fecha_evento = $2, lugar = $3, 
                 descripcion = $4, id_coordinador = $5, id_peloton = $6
             WHERE id_evento = $7
             RETURNING *`,
            [nombre_evento, fecha_evento, lugar, descripcion, id_coordinador, id_peloton, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Evento no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar evento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- RUTA PUT (EDITAR) PARA PRESTAMOS ---
app.put('/api/prestamos/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { id_instrumento, id_personal, fecha_prestamo, fecha_devolucion_prevista, fecha_devolucion_real, condicion_devolucion } = req.body;
        const result = await pool.query(
            `UPDATE prestamos_instrumento 
             SET id_instrumento = $1, id_personal = $2, fecha_prestamo = $3, 
                 fecha_devolucion_prevista = $4, fecha_devolucion_real = $5, 
                 condicion_devolucion = $6
             WHERE id_prestamo = $7
             RETURNING *`,
            [id_instrumento, id_personal, fecha_prestamo, fecha_devolucion_prevista, fecha_devolucion_real || null, condicion_devolucion, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Préstamo no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar préstamo:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- RUTA PUT (EDITAR) PARA PEDIDOS ---
app.put('/api/pedidos/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { fecha_solicitud, justificacion, estado_pedido, id_responsable } = req.body;
        const result = await pool.query(
            `UPDATE pedidos_compra 
             SET fecha_solicitud = $1, justificacion = $2, estado_pedido = $3, id_responsable = $4
             WHERE id_pedido = $5
             RETURNING *`,
            [fecha_solicitud, justificacion, estado_pedido, id_responsable, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Pedido no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar pedido:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- RUTA PUT (EDITAR) PARA PROVEEDORES ---
app.put('/api/proveedores/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre_proveedor, persona_contacto, telefono, email, direccion } = req.body;
        const result = await pool.query(
            `UPDATE proveedores 
             SET nombre_proveedor = $1, persona_contacto = $2, telefono = $3, 
                 email = $4, direccion = $5
             WHERE id_proveedor = $6
             RETURNING *`,
            [nombre_proveedor, persona_contacto, telefono, email, direccion, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Proveedor no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar proveedor:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});


// --- RUTAS PARA LLENAR LISTAS (Dropdowns) ---
app.get('/api/pelotones-lista', isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query('SELECT id_peloton, nombre_peloton FROM pelotones ORDER BY nombre_peloton');
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener lista de pelotones:', error);
        res.status(500).json({ message: 'Error interno: ' + error.message });
    }
});
app.get('/api/categorias-lista', isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query('SELECT id_categoria, nombre_categoria FROM categorias_instrumentos ORDER BY nombre_categoria');
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener lista de categorías:', error);
        res.status(500).json({ message: 'Error interno: ' + error.message });
    }
});
app.get('/api/instrumentos-lista', isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query('SELECT id_instrumento, nombre FROM instrumentos ORDER BY nombre');
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener lista de instrumentos:', error);
        res.status(500).json({ message: 'Error interno: ' + error.message });
    }
});
app.get('/api/personal-lista', isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query("SELECT id_personal, CONCAT(nombre, ' ', apellido) AS nombre_completo FROM personal ORDER BY nombre_completo");
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener lista de personal:', error);
        res.status(500).json({ message: 'Error interno: ' + error.message });
    }
});

// ==========================================================
// ===== RUTAS POST Y DELETE
// ==========================================================
// ... (Todo el código de RUTAS POST/DELETE se queda igual)
// --- INSTRUMENTOS (POST/DELETE) ---
app.post('/api/instrumentos', isAdmin, async (req, res) => {
    try {
        const { nombre, tipo, numero_serie, marca, modelo, fecha_adquisicion, estado, id_peloton, id_categoria, id_proveedor } = req.body;
        const result = await pool.query(
            'INSERT INTO instrumentos (nombre, tipo, numero_serie, marca, modelo, fecha_adquisicion, estado, id_peloton, id_categoria, id_proveedor) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *',
            [nombre, tipo, numero_serie, marca, modelo, fecha_adquisicion, estado, id_peloton, id_categoria, id_proveedor]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error al crear instrumento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});
app.delete('/api/instrumentos/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM instrumentos WHERE id_instrumento = $1', [id]);
        res.status(204).send();
    } catch (error) {
        console.error('Error al borrar instrumento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- MANTENIMIENTO (POST/DELETE) ---
app.post('/api/mantenimiento', isAdmin, async (req, res) => {
    try {
        const { id_instrumento, fecha_registro, tipo_accion, descripcion, costo, id_tecnico } = req.body;
        const result = await pool.query(
            'INSERT INTO mantenimiento_instrumento (id_instrumento, fecha_registro, tipo_accion, descripcion, costo, id_tecnico) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [id_instrumento, fecha_registro, tipo_accion, descripcion, costo, id_tecnico]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error al crear mantenimiento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});
app.delete('/api/mantenimiento/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM mantenimiento_instrumento WHERE id_mantenimiento = $1', [id]);
        res.status(204).send();
    } catch (error) {
        console.error('Error al borrar mantenimiento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- PERSONAL (POST/DELETE) ---
app.post('/api/personal', isAdmin, async (req, res) => {
    try {
        const { nombre, apellido, rol, id_peloton } = req.body; 
        const result = await pool.query(
            'INSERT INTO personal (nombre, apellido, rol, id_peloton) VALUES ($1, $2, $3, $4) RETURNING *',
            [nombre, apellido || null, rol, id_peloton]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error al crear personal:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});
app.delete('/api/personal/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM personal WHERE id_personal = $1', [id]);
        res.status(204).send();
    } catch (error) {
        console.error('Error al borrar personal:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- PRESTAMOS (POST/DELETE) ---
app.post('/api/prestamos', isAdmin, async (req, res) => {
    try {
        const { id_instrumento, id_personal, fecha_prestamo, fecha_devolucion_prevista, condicion_devolucion } = req.body;
        const result = await pool.query(
            'INSERT INTO prestamos_instrumento (id_instrumento, id_personal, fecha_prestamo, fecha_devolucion_prevista, condicion_devolucion) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [id_instrumento, id_personal, fecha_prestamo, fecha_devolucion_prevista, condicion_devolucion]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error al crear prestamo:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});
app.delete('/api/prestamos/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM prestamos_instrumento WHERE id_prestamo = $1', [id]);
        res.status(204).send();
    } catch (error) {
        console.error('Error al borrar prestamo:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- PEDIDOS (POST/DELETE) ---
app.post('/api/pedidos', isAdmin, async (req, res) => {
    try {
        const { fecha_solicitud, justificacion, estado_pedido, id_responsable } = req.body;
        const result = await pool.query(
            'INSERT INTO pedidos_compra (fecha_solicitud, justificacion, estado_pedido, id_responsable) VALUES ($1, $2, $3, $4) RETURNING *',
            [fecha_solicitud, justificacion, estado_pedido, id_responsable]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error al crear pedido:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});
app.delete('/api/pedidos/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM pedidos_compra WHERE id_pedido = $1', [id]);
        res.status(204).send();
    } catch (error) {
        console.error('Error al borrar pedido:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- PROVEEDORES (POST/DELETE) ---
app.post('/api/proveedores', isAdmin, async (req, res) => {
    try {
        const { nombre_proveedor, persona_contacto, telefono, email, direccion } = req.body;
        const result = await pool.query(
            'INSERT INTO proveedores (nombre_proveedor, persona_contacto, telefono, email, direccion) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [nombre_proveedor, persona_contacto, telefono, email, direccion]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error al crear proveedor:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});
app.delete('/api/proveedores/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM proveedores WHERE id_proveedor = $1', [id]);
        res.status(204).send();
    } catch (error) {
        console.error('Error al borrar proveedor:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});

// --- EVENTOS (POST/DELETE) ---
app.post('/api/eventos', isAdmin, async (req, res) => {
    try {
        const { nombre_evento, fecha_evento, lugar, descripcion, id_coordinador, id_peloton } = req.body;
        const result = await pool.query(
            'INSERT INTO eventos_musicales (nombre_evento, fecha_evento, lugar, descripcion, id_coordinador, id_peloton) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [nombre_evento, fecha_evento, lugar, descripcion, id_coordinador, id_peloton]
        );
        res.status(201).json(result.rows[0]); 
    } catch (error) {
        console.error('Error al crear evento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});
app.delete('/api/eventos/:id', isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM eventos_musicales WHERE id_evento = $1', [id]);
        res.status(204).send(); 
    } catch (error) { 
        console.error('Error al borrar evento:', error);
        res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
});


// Arrancar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
    console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`);
    // Prueba la conexión a la BD al iniciar
    await testDbConnection();
});