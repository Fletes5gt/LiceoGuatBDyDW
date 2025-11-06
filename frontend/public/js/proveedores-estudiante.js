// frontend/public/js/proveedores-estudiante.js (SOLO LECTURA)
let proveedores = [];

// Las funciones POST/DELETE/Toggle no existen, solo Lectura

function mostrarMensaje(texto, tipo) { 
    const mensaje = document.getElementById('mensaje');
    if (mensaje) { /* ... lógica de mensaje ... */ }
}

document.addEventListener('DOMContentLoaded', () => {
    cargarProveedores();
});

async function cargarProveedores() {
    try {
        const response = await axios.get('/api/proveedores');
        proveedores = response.data;
        renderizarProveedores();
    } catch (error) {
        mostrarMensaje('Error al cargar proveedores', 'error');
        console.error('Error de carga Proveedores:', error);
    }
}

function renderizarProveedores() {
    const tbody = document.getElementById('tablaProveedores');
    
    // CanWrite es SIEMPRE FALSE para estudiante
    const canWrite = false; 
    
    // Ocultar encabezado de Acciones
    const headerAcciones = document.getElementById('headerAccionesProveedores');
    if (headerAcciones) {
        headerAcciones.style.display = 'none';
    }

    if (!tbody) return;

    if (proveedores.length === 0) {
        // Colspan ajustado a 6 (ya que la columna Acciones no se cuenta)
        tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No hay proveedores registrados</td></tr>`;
        return;
    }

    tbody.innerHTML = proveedores.map(p => `
        <tr>
            <td>${p.id_proveedor}</td>
            <td>${p.nombre_proveedor}</td>
            <td>${p.persona_contacto || 'N/A'}</td>
            <td>${p.telefono || 'N/A'}</td>
            <td>${p.email || 'N/A'}</td>
            <td>${p.direccion || 'N/A'}</td>
        </tr>
    `).join('');
}