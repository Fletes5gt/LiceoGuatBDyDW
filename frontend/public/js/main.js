document.addEventListener('DOMContentLoaded', () => {

    // --- Lógica del Formulario de Registro ---
    const registerForm = document.getElementById('registerForm');
    const registerMessage = document.getElementById('registerMessage');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            registerMessage.textContent = '';
            registerMessage.classList.remove('success', 'error');

            // --- IDs correctos con la 'R' ---
            const username = document.getElementById('usernameR')?.value;
            const email = document.getElementById('emailR')?.value;
            const rol = document.getElementById('rolR')?.value;
            const password = document.getElementById('passwordR')?.value;
            // --- CAMPO AÑADIDO ---
            const codigo_admin = document.getElementById('codigo_adminR')?.value;

            // Verificación simple en el Frontend
            if (!username || !password || !rol) {
                registerMessage.textContent = 'Error: Usuario, contraseña y rol son obligatorios.';
                registerMessage.classList.add('error');
                return;
            }

            try {
                // --- DATO AÑADIDO (codigo_admin) ---
                const response = await axios.post('/api/auth/register', {
                    username,
                    email,
                    rol,
                    password,
                    codigo_admin // Se envía el código al backend
                });

                // Éxito
                registerMessage.textContent = response.data.message + ' Redirigiendo al login...';
                registerMessage.classList.add('success');
                
                setTimeout(() => {
                    window.location.href = '/'; // Redirige al login después de 2 segundos
                }, 2000);

            } catch (error) {
                // Error del backend
                const message = error.response?.data?.message || 'Error desconocido al registrar.';
                registerMessage.textContent = message;
                registerMessage.classList.add('error');
            }
        });
    }

    // --- Lógica del Formulario de Login ---
    const loginForm = document.getElementById('loginForm');
    const loginMessage = document.getElementById('loginMessage');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            loginMessage.textContent = '';
            loginMessage.classList.remove('success', 'error');

            const username = document.getElementById('usernameL')?.value;
            const password = document.getElementById('passwordL')?.value;

            if (!username || !password) {
                loginMessage.textContent = 'Usuario y contraseña son obligatorios.';
                loginMessage.classList.add('error');
                return;
            }

            try {
                const response = await axios.post('/api/auth/login', {
                    username,
                    password
                });

                // Éxito en el login, el backend nos da la URL
                if (response.data.redirectUrl) {
                    window.location.href = response.data.redirectUrl;
                } else {
                    window.location.href = '/dashboard';
                }

            } catch (error) {
                // Error del backend
                const message = error.response?.data?.message || 'Error desconocido al iniciar sesión.';
                loginMessage.textContent = message;
                loginMessage.classList.add('error');
            }
        });
    }

});