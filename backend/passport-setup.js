// backend/passport-setup.js
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import pool from '../ProyectoLiceo-Dashboard/backend/db.js';

// Serializar usuario para la sesión
passport.serializeUser((user, done) => {
    done(null, user.id); // Guardamos solo el ID del usuario en la sesión
});

// Deserializar usuario de la sesión
passport.deserializeUser(async (id, done) => {
    try {
        const result = await pool.query('SELECT * FROM usuarios WHERE id = $1', [id]);
        const user = result.rows[0];
        done(null, user);
    } catch (err) {
        done(err, null);
    }
});

// Configuración de la Estrategia de Google
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:3000/api/auth/google/callback",
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
        // 1. Verificar si el usuario ya existe por su Google ID
        const googleId = profile.id;
        const email = profile.emails && profile.emails.length > 0 ? profile.emails[0].value : null;
        
        let result = await pool.query('SELECT * FROM usuarios WHERE google_id = $1', [googleId]);
        let user = result.rows[0];

        if (user) {
            // Usuario encontrado, iniciar sesión
            return done(null, user);
        }

        // 2. Si no existe por Google ID, buscar por email
        if (email) {
            result = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
            user = result.rows[0];

            if (user) {
                // Usuario encontrado por email. Actualizamos su Google ID.
                await pool.query('UPDATE usuarios SET google_id = $1 WHERE id = $2', [googleId, user.id]);
                return done(null, user);
            }
        }

        // 3. Si no existe de ninguna forma, crear un nuevo usuario
        const newUsername = profile.displayName || email.split('@')[0];
        const newUserResult = await pool.query(
            'INSERT INTO usuarios (username, email, google_id, rol, password_hash) VALUES ($1, $2, $3, $4, NULL) RETURNING *',
            [newUsername, email, googleId, 'estudiante'] // Por defecto, rol 'estudiante'
        );
        
        return done(null, newUserResult.rows[0]);

    } catch (err) {
        return done(err, null);
    }
  }
));