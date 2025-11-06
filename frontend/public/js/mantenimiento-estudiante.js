// frontend/public/js/mantenimiento-estudiante.js (SOLO LECTURA)
let mantenimiento = [];

function mostrarMensaje(texto, tipo) { 
    const mensaje = document.getElementById('mensaje');
    if (mensaje) { /* ... lógica de mensaje ... */ }
}

document.addEventListener('DOMContentLoaded', () => {
    cargarMantenimiento();
});

async function cargarMantenimiento() {
    try {
        const response = await axios.get('/api/mantenimiento');
        mantenimiento = response.data; 
        renderizarMantenimiento();
    } catch (error) {
        mostrarMensaje('Error al cargar registros. Revise el API.', 'error');
        console.error('Error de carga de Mantenimiento:', error.response?.data || error);
    }
}

function renderizarMantenimiento() {
    const tbody = document.getElementById('tablaMantenimiento'); 
    const canWrite = false; // Siempre solo lectura
    
    const headerAcciones = document.getElementById('headerAccionesMantenimiento');
    if (headerAcciones) {
        headerAcciones.style.display = 'none';
    }

    if (!tbody) return; 

    if (mantenimiento.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No hay registros de mantenimiento</td></tr>`;
        return;
    }

    tbody.innerHTML = mantenimiento.map(m => `
        <tr>
            <td>${m.id_mantenimiento}</td>
            <td>${m.nombre_instrumento || m.id_instrumento}</td>
            <td>${new Date(m.fecha_registro).toLocaleDateString('es-GT')}</td>
            <td>${m.tipo_accion}</td>
            <td>Q${(parseFloat(m.costo) || 0).toFixed(2)}</td> 
            <td>${m.nombre_tecnico || 'N/A'}</td> 
        </tr>
    `).join('');
}