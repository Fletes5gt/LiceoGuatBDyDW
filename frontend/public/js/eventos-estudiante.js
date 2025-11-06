// frontend/public/js/eventos-estudiante.js (SOLO LECTURA)
let eventos = [];

function mostrarMensaje(texto, tipo) { 
    const mensaje = document.getElementById('mensaje');
    if (mensaje) { /* ... lógica de mensaje ... */ }
}

document.addEventListener('DOMContentLoaded', () => {
    cargarEventos();
});

async function cargarEventos() {
    try {
        const response = await axios.get('/api/eventos');
        eventos = response.data;
        renderizarEventos();
    } catch (error) {
        mostrarMensaje('Error al cargar eventos. Revise el API Endpoint.', 'error');
        console.error('Error de carga Eventos:', error);
    }
}

function renderizarEventos() {
    const tbody = document.getElementById('tablaEventos');
    const canWrite = false; // Siempre solo lectura
    
    const headerAcciones = document.getElementById('headerAccionesEventos'); 
    if (headerAcciones) {
        headerAcciones.style.display = 'none';
    }

    if (!tbody) return;

    if (eventos.length === 0) {
        // Colspan ajustado a 6 (ya que la columna Acciones no se cuenta)
        tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No hay eventos registrados</td></tr>`;
        return;
    }

    tbody.innerHTML = eventos.map(e => `
        <tr>
            <td>${e.id_evento}</td>
            <td>${e.nombre_evento}</td>
            <td>${new Date(e.fecha_evento).toLocaleDateString('es-GT')}</td>
            <td>${e.lugar}</td>
            <td>${e.nombre_coordinador || 'N/A'}</td>
            <td>${e.nombre_peloton || 'N/A'}</td>
        </tr>
    `).join('');
}