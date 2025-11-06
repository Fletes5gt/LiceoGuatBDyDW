// frontend/public/js/instrumentos-estudiante.js (SOLO LECTURA)
let instrumentos = [];

// Funciones de toggle están vacías o eliminadas porque el botón no existe en el EJS
function mostrarMensaje(texto, tipo) { 
    // Muestra mensajes si son necesarios
    const mensaje = document.getElementById('mensaje');
    if (mensaje) { /* ... lógica de mensaje ... */ }
}

document.addEventListener('DOMContentLoaded', () => {
    cargarInstrumentos();
    // No hay event listener para formularios POST
});

async function cargarInstrumentos() {
    try {
        // Llama a la API existente, pero este script solo renderiza
        const response = await axios.get('/api/instrumentos'); 
        instrumentos = response.data;
        renderizarInstrumentos();
    } catch (error) {
        mostrarMensaje('Error al cargar instrumentos', 'error');
        console.error('Error de carga:', error);
    }
}

function renderizarInstrumentos() {
    const tbody = document.getElementById('tablaInstrumentos'); 
    
    // CanWrite es SIEMPRE FALSE para estudiante
    const canWrite = false; 
    
    // Ocultar encabezado de Acciones si no hay permisos
    const headerAcciones = document.getElementById('headerAccionesInstrumentos');
    if (headerAcciones) {
        headerAcciones.style.display = 'none';
    }

    if (!tbody) return;

    if (instrumentos.length === 0) {
        // Colspan ajustado a 7 (ya que la columna Acciones no se cuenta)
        tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No hay instrumentos registrados</td></tr>`;
        return;
    }

    tbody.innerHTML = instrumentos.map(i => `
        <tr>
            <td>${i.id_instrumento}</td>
            <td>${i.nombre}</td>
            <td>${i.numero_serie || 'N/A'}</td>
            <td>${i.marca || 'N/A'}</td>     
            <td>${i.estado}</td>
            <td>${i.nombre_peloton || 'N/A'}</td> 
            <td>${i.nombre_categoria || 'N/A'}</td>
        </tr>
    `).join('');
}