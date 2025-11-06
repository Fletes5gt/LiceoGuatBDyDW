// frontend/public/js/eventos.js

let eventos = [];

// ===================================
// FUNCIONES GLOBALES
// ===================================
function mostrarFormulario() {
    document.getElementById('formularioEvento').style.display = 'block';
    const toggleButton = document.getElementById('toggleFormButton');
    if (toggleButton) toggleButton.textContent = 'Ocultar Formulario';
}

function ocultarFormulario() {
    document.getElementById('formularioEvento').style.display = 'none';
    const form = document.getElementById('formEvento');
    if (form) form.reset();
    const toggleButton = document.getElementById('toggleFormButton');
    if (toggleButton) toggleButton.textContent = '+ Registrar Evento';
}

function mostrarMensaje(texto, tipo) {
    const mensaje = document.getElementById('mensaje');
    if (mensaje) {
        mensaje.textContent = texto;
        mensaje.style.background = tipo === 'success' ? '#e8f5e9' : '#ffebee';
        mensaje.style.color = tipo === 'success' ? '#2e7d32' : '#d32f2f';
        mensaje.style.padding = '12px';
        mensaje.style.borderRadius = '4px';
        
        setTimeout(() => {
            mensaje.textContent = '';
            mensaje.style.padding = '0';
        }, 3000);
    }
}

// ===================================
// LISTENERS
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    // Cargas iniciales
    cargarEventos();
    cargarPelotonesLista();
    cargarPersonalLista();
    
    // Listener para formulario de AÑADIR
    const form = document.getElementById('formEvento'); 
    if (form) {
        form.addEventListener('submit', agregarEvento);
    }

    // Listeners para FILTROS
    document.getElementById('btnFiltrar').addEventListener('click', aplicarFiltros);
    document.getElementById('btnLimpiarFiltros').addEventListener('click', limpiarFiltros);

    // Listener para formulario de EDITAR
    const formEditar = document.getElementById('formEditar');
    if (formEditar) {
        formEditar.addEventListener('submit', guardarCambios);
    }
});

// ===================================
// LÓGICA DE CARGA DE DROPDOWNS
// ===================================

async function cargarPelotonesLista() {
    try {
        const response = await axios.get('/api/pelotones-lista');
        const pelotones = response.data;
        
        const selectFiltro = document.getElementById('filtroPeloton');
        const selectAdd = document.getElementById('id_peloton');
        const selectEdit = document.getElementById('edit_id_peloton');

        selectFiltro.innerHTML = '<option value="">Todos</option>';
        selectAdd.innerHTML = '<option value="">(Opcional)</option>';
        selectEdit.innerHTML = '<option value="">(Opcional)</option>';

        pelotones.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id_peloton;
            option.textContent = p.nombre_peloton;
            
            selectFiltro.appendChild(option.cloneNode(true));
            selectAdd.appendChild(option.cloneNode(true));
            selectEdit.appendChild(option.cloneNode(true));
        });

    } catch (error) {
        console.error('Error al cargar pelotones:', error);
        mostrarMensaje('Error al cargar lista de pelotones', 'error');
    }
}

async function cargarPersonalLista() {
    try {
        const response = await axios.get('/api/personal-lista');
        const personal = response.data;
        
        const selectFiltro = document.getElementById('filtroCoordinador');
        const selectAdd = document.getElementById('id_coordinador');
        const selectEdit = document.getElementById('edit_id_coordinador');

        selectFiltro.innerHTML = '<option value="">Todos</option>';
        selectAdd.innerHTML = '<option value="">Seleccione...</option>';
        selectEdit.innerHTML = '<option value="">Seleccione...</option>';

        personal.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id_personal;
            option.textContent = p.nombre_completo;
            
            selectFiltro.appendChild(option.cloneNode(true));
            selectAdd.appendChild(option.cloneNode(true));
            selectEdit.appendChild(option.cloneNode(true));
        });

    } catch (error) {
        console.error('Error al cargar personal:', error);
        mostrarMensaje('Error al cargar lista de personal', 'error');
    }
}

// ===================================
// LÓGICA DE FILTROS
// ===================================

function aplicarFiltros() {
    const params = new URLSearchParams();
    
    const nombre_evento = document.getElementById('filtroNombre').value;
    const id_coordinador = document.getElementById('filtroCoordinador').value;
    const id_peloton = document.getElementById('filtroPeloton').value;
    const fecha_desde = document.getElementById('filtroFechaDesde').value;
    const fecha_hasta = document.getElementById('filtroFechaHasta').value;

    if (nombre_evento) params.append('nombre_evento', nombre_evento);
    if (id_coordinador) params.append('id_coordinador', id_coordinador);
    if (id_peloton) params.append('id_peloton', id_peloton);
    if (fecha_desde) params.append('fecha_desde', fecha_desde);
    if (fecha_hasta) params.append('fecha_hasta', fecha_hasta);

    cargarEventos(`?${params.toString()}`);
}

function limpiarFiltros() {
    document.getElementById('filtroNombre').value = '';
    document.getElementById('filtroCoordinador').value = '';
    document.getElementById('filtroPeloton').value = '';
    document.getElementById('filtroFechaDesde').value = '';
    document.getElementById('filtroFechaHasta').value = '';
    
    cargarEventos();
}

// ===================================
// LÓGICA DE CRUD
// ===================================

async function cargarEventos(queryString = '') {
    try {
        const tbody = document.getElementById('tablaEventos');
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Cargando...</td></tr>';
        
        const response = await axios.get(`/api/eventos${queryString}`);
        eventos = response.data;
        renderizarEventos();
    } catch (error) {
        mostrarMensaje('Error al cargar eventos. Revise el API Endpoint.', 'error');
        console.error('Error de carga:', error);
    }
}

async function agregarEvento(e) {
    e.preventDefault();
    
    const nuevoEvento = {
        nombre_evento: document.getElementById('nombre_evento').value.trim(),
        fecha_evento: document.getElementById('fecha_evento').value,
        lugar: document.getElementById('lugar').value.trim(),
        descripcion: document.getElementById('descripcion').value.trim(),
        id_coordinador: parseInt(document.getElementById('id_coordinador').value) || null,
        id_peloton: parseInt(document.getElementById('id_peloton').value) || null
    };

    if (!nuevoEvento.nombre_evento || !nuevoEvento.fecha_evento || !nuevoEvento.lugar || !nuevoEvento.id_coordinador) {
        return mostrarMensaje('Nombre, Fecha, Lugar y Coordinador son obligatorios.', 'error');
    }

    try {
        // Corrección: El POST original esperaba 'response.data.data'
        // Nuestro nuevo server.js devuelve 'response.data'
        await axios.post('/api/eventos', nuevoEvento);
        
        limpiarFiltros(); // Limpia filtros y recarga la tabla
        ocultarFormulario();
        mostrarMensaje('Evento registrado exitosamente', 'success');
    } catch (error) {
        const msg = error.response?.data?.message || 'Error al registrar evento. Revise IDs de Coordinador/Pelotón.';
        mostrarMensaje(msg, 'error');
        console.error('Error al agregar:', error.response?.data || error);
    }
}

window.eliminarEvento = async function(id) {
    if (!confirm('¿Está seguro de eliminar este evento?')) return;

    try {
        await axios.delete(`/api/eventos/${id}`);
        aplicarFiltros(); // Recarga la tabla con los filtros actuales
        mostrarMensaje('Evento eliminado', 'success');
    } catch (error) {
        const msg = error.response?.data?.message || 'Error al eliminar evento.';
        mostrarMensaje(msg, 'error');
        console.error('Error al eliminar:', error.response?.data || error);
    }
}

function renderizarEventos() {
    const tbody = document.getElementById('tablaEventos');

    if (!tbody) return console.error("No se encontró el tbody con ID 'tablaEventos'.");

    if (eventos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No hay eventos con esos filtros</td></tr>';
        return;
    }

    tbody.innerHTML = eventos.map(e => `
        <tr>
            <td>${e.id_evento}</td>
            <td>${e.nombre_evento}</td>
            <td>${new Date(e.fecha_evento).toLocaleDateString('es-GT', {timeZone: 'UTC'})}</td>
            <td>${e.lugar}</td>
            <td>${e.nombre_coordinador || 'N/A'}</td>
            <td>${e.nombre_peloton || 'N/A'}</td>
            <td class="acciones">
                <button class="btn-edit" onclick="abrirModalEditar(${e.id_evento})">Editar</button>
                <button class="btn-delete" onclick="eliminarEvento(${e.id_evento})">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// ===================================
// LÓGICA DE EDICIÓN
// ===================================

// Función para formatear la fecha YYYY-MM-DD
function formatFecha(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        const offset = date.getTimezoneOffset() * 60000;
        const correctedDate = new Date(date.getTime() - offset);
        return correctedDate.toISOString().split('T')[0];
    } catch (e) {
        console.warn("Error al formatear fecha:", dateString, e);
        return '';
    }
}

window.abrirModalEditar = function(id) {
    const e = eventos.find(e => e.id_evento === id);
    if (!e) return mostrarMensaje('Error: No se encontraron datos del evento.', 'error');

    // Poblar el formulario del modal
    document.getElementById('edit_id_evento').value = e.id_evento;
    document.getElementById('edit_nombre_evento').value = e.nombre_evento;
    document.getElementById('edit_fecha_evento').value = formatFecha(e.fecha_evento);
    document.getElementById('edit_lugar').value = e.lugar;
    document.getElementById('edit_descripcion').value = e.descripcion || '';
    document.getElementById('edit_id_coordinador').value = e.id_coordinador;
    document.getElementById('edit_id_peloton').value = e.id_peloton;

    // Mostrar el modal
    document.getElementById('modalEditar').style.display = 'flex';
}

window.cerrarModalEditar = function() {
    document.getElementById('modalEditar').style.display = 'none';
}

async function guardarCambios(e) {
    e.preventDefault();

    const id = document.getElementById('edit_id_evento').value;

    const eventoActualizado = {
        nombre_evento: document.getElementById('edit_nombre_evento').value.trim(),
        fecha_evento: document.getElementById('edit_fecha_evento').value,
        lugar: document.getElementById('edit_lugar').value.trim(),
        descripcion: document.getElementById('edit_descripcion').value.trim() || null,
        id_coordinador: parseInt(document.getElementById('edit_id_coordinador').value) || null,
        id_peloton: parseInt(document.getElementById('edit_id_peloton').value) || null
    };

    if (!eventoActualizado.nombre_evento || !eventoActualizado.fecha_evento || !eventoActualizado.lugar || !eventoActualizado.id_coordinador) {
        return mostrarMensaje('Nombre, Fecha, Lugar y Coordinador son obligatorios.', 'error');
    }

    try {
        await axios.put(`/api/eventos/${id}`, eventoActualizado);
        
        aplicarFiltros(); // Recarga la tabla con filtros
        cerrarModalEditar();
        mostrarMensaje('Evento actualizado exitosamente', 'success');

    } catch (error) {
        const msg = error.response?.data?.message || 'Error al actualizar el evento.';
        mostrarMensaje(msg, 'error');
        console.error('Error al actualizar:', error.response?.data || error);
    }
}