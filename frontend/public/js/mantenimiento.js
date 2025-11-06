// frontend/public/js/mantenimiento.js
let mantenimiento = [];

// ===================================
// FUNCIONES GLOBALES
// ===================================
function mostrarFormulario() {
    const formContainer = document.getElementById('formularioMantenimiento');
    if (formContainer) formContainer.style.display = 'block';
    const toggleButton = document.getElementById('toggleFormButtonMant');
    if (toggleButton) toggleButton.textContent = 'Ocultar Formulario';
}

function ocultarFormulario() {
    const formContainer = document.getElementById('formularioMantenimiento');
    const form = document.getElementById('formMantenimiento');
    if (formContainer) formContainer.style.display = 'none';
    if (form) form.reset();
    const toggleButton = document.getElementById('toggleFormButtonMant');
    if (toggleButton) toggleButton.textContent = '+ Registrar Mantenimiento';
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
    cargarMantenimiento();
    cargarInstrumentosLista();
    cargarPersonalLista();

    // Listener para formulario de AÑADIR
    const form = document.getElementById('formMantenimiento'); 
    if (form) {
        form.addEventListener('submit', agregarMantenimiento);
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

async function cargarInstrumentosLista() {
    try {
        const response = await axios.get('/api/instrumentos-lista');
        const instrumentos = response.data;
        
        const selectFiltro = document.getElementById('filtroInstrumento');
        const selectAdd = document.getElementById('id_instrumento_mant');
        const selectEdit = document.getElementById('edit_id_instrumento_mant');

        selectFiltro.innerHTML = '<option value="">Todos</option>';
        selectAdd.innerHTML = '<option value="">Seleccione...</option>';
        selectEdit.innerHTML = '<option value="">Seleccione...</option>';

        instrumentos.forEach(i => {
            const option = document.createElement('option');
            option.value = i.id_instrumento;
            option.textContent = i.nombre;
            
            selectFiltro.appendChild(option.cloneNode(true));
            selectAdd.appendChild(option.cloneNode(true));
            selectEdit.appendChild(option.cloneNode(true));
        });

    } catch (error) {
        console.error('Error al cargar instrumentos:', error);
        mostrarMensaje('Error al cargar lista de instrumentos', 'error');
    }
}

async function cargarPersonalLista() {
    try {
        const response = await axios.get('/api/personal-lista');
        const personal = response.data;
        
        const selectFiltro = document.getElementById('filtroTecnico');
        const selectAdd = document.getElementById('id_tecnico');
        const selectEdit = document.getElementById('edit_id_tecnico');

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
    
    const id_instrumento = document.getElementById('filtroInstrumento').value;
    const id_tecnico = document.getElementById('filtroTecnico').value;
    const tipo_accion = document.getElementById('filtroTipoAccion').value;
    const fecha_desde = document.getElementById('filtroFechaDesde').value;
    const fecha_hasta = document.getElementById('filtroFechaHasta').value;

    if (id_instrumento) params.append('id_instrumento', id_instrumento);
    if (id_tecnico) params.append('id_tecnico', id_tecnico);
    if (tipo_accion) params.append('tipo_accion', tipo_accion);
    if (fecha_desde) params.append('fecha_desde', fecha_desde);
    if (fecha_hasta) params.append('fecha_hasta', fecha_hasta);

    cargarMantenimiento(`?${params.toString()}`);
}

function limpiarFiltros() {
    document.getElementById('filtroInstrumento').value = '';
    document.getElementById('filtroTecnico').value = '';
    document.getElementById('filtroTipoAccion').value = '';
    document.getElementById('filtroFechaDesde').value = '';
    document.getElementById('filtroFechaHasta').value = '';
    
    cargarMantenimiento();
}


// ===================================
// LÓGICA DE CRUD
// ===================================

async function cargarMantenimiento(queryString = '') {
    try {
        const tbody = document.getElementById('tablaMantenimiento');
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Cargando...</td></tr>';
        
        const response = await axios.get(`/api/mantenimiento${queryString}`);
        mantenimiento = response.data; 
        renderizarMantenimiento();
    } catch (error) {
        mostrarMensaje('Error al cargar registros.', 'error');
        console.error('Error de carga de Mantenimiento:', error.response?.data || error);
    }
}

async function agregarMantenimiento(e) {
    e.preventDefault();
    const nuevoMantenimiento = {
        id_instrumento: parseInt(document.getElementById('id_instrumento_mant').value) || null,
        fecha_registro: document.getElementById('fecha_registro').value,
        tipo_accion: document.getElementById('tipo_accion').value,
        descripcion: document.getElementById('descripcion_mant').value.trim(),
        costo: parseFloat(document.getElementById('costo').value) || 0.00,
        id_tecnico: parseInt(document.getElementById('id_tecnico').value) || null 
    };

    if (!nuevoMantenimiento.id_instrumento || !nuevoMantenimiento.fecha_registro || !nuevoMantenimiento.tipo_accion || !nuevoMantenimiento.id_tecnico) {
        return mostrarMensaje('Instrumento, Fecha, Acción y Técnico son obligatorios.', 'error');
    }

    try {
        await axios.post('/api/mantenimiento', nuevoMantenimiento);
        
        limpiarFiltros(); // Limpia filtros y recarga la tabla
        ocultarFormulario();
        mostrarMensaje('Registro exitoso', 'success');
    } catch (error) {
        mostrarMensaje('Error al agregar.', 'error');
        console.error('Error POST Mantenimiento:', error.response?.data || error);
    }
}

window.eliminarMantenimiento = async function(id) {
    if (!confirm('¿Está seguro de eliminar este registro?')) return;
    try {
        await axios.delete(`/api/mantenimiento/${id}`); 
        aplicarFiltros(); // Recarga la tabla con los filtros actuales
        mostrarMensaje('Registro eliminado', 'success');
    } catch (error) {
        mostrarMensaje('Error al eliminar.', 'error');
    }
}

function renderizarMantenimiento() {
    const tbody = document.getElementById('tablaMantenimiento'); 
    if (!tbody) return; 

    if (mantenimiento.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No hay registros de mantenimiento con esos filtros</td></tr>';
        return;
    }

    tbody.innerHTML = mantenimiento.map(m => `
        <tr>
            <td>${m.id_mantenimiento}</td>
            <td>${m.nombre_instrumento || 'N/A'}</td>
            <td>${new Date(m.fecha_registro).toLocaleDateString('es-GT', {timeZone: 'UTC'})}</td>
            <td>${m.tipo_accion}</td>
            <td>Q${parseFloat(m.costo).toFixed(2) || '0.00'}</td> 
            <td>${m.nombre_tecnico || 'N/A'}</td> 
            <td class="acciones">
                <button class="btn-edit" onclick="abrirModalEditar(${m.id_mantenimiento})">Editar</button>
                <button class="btn-delete" onclick="eliminarMantenimiento(${m.id_mantenimiento})">Eliminar</button>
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
    const m = mantenimiento.find(m => m.id_mantenimiento === id);
    if (!m) return mostrarMensaje('Error: No se encontraron datos del registro.', 'error');

    // Poblar el formulario del modal
    document.getElementById('edit_id_mantenimiento').value = m.id_mantenimiento;
    document.getElementById('edit_id_instrumento_mant').value = m.id_instrumento;
    document.getElementById('edit_tipo_accion').value = m.tipo_accion;
    document.getElementById('edit_id_tecnico').value = m.id_tecnico;
    document.getElementById('edit_fecha_registro').value = formatFecha(m.fecha_registro);
    document.getElementById('edit_descripcion_mant').value = m.descripcion || '';
    document.getElementById('edit_costo').value = m.costo || '';

    // Mostrar el modal
    document.getElementById('modalEditar').style.display = 'flex';
}

window.cerrarModalEditar = function() {
    document.getElementById('modalEditar').style.display = 'none';
}

async function guardarCambios(e) {
    e.preventDefault();

    const id = document.getElementById('edit_id_mantenimiento').value;

    const registroActualizado = {
        id_instrumento: parseInt(document.getElementById('edit_id_instrumento_mant').value) || null,
        fecha_registro: document.getElementById('edit_fecha_registro').value,
        tipo_accion: document.getElementById('edit_tipo_accion').value,
        descripcion: document.getElementById('edit_descripcion_mant').value.trim(),
        costo: parseFloat(document.getElementById('edit_costo').value) || 0.00,
        id_tecnico: parseInt(document.getElementById('edit_id_tecnico').value) || null 
    };

    if (!registroActualizado.id_instrumento || !registroActualizado.fecha_registro || !registroActualizado.tipo_accion || !registroActualizado.id_tecnico) {
        return mostrarMensaje('Instrumento, Fecha, Acción y Técnico son obligatorios.', 'error');
    }

    try {
        await axios.put(`/api/mantenimiento/${id}`, registroActualizado);
        
        aplicarFiltros(); // Recarga la tabla con filtros
        cerrarModalEditar();
        mostrarMensaje('Registro actualizado exitosamente', 'success');

    } catch (error) {
        const msg = error.response?.data?.message || 'Error al actualizar el registro.';
        mostrarMensaje(msg, 'error');
        console.error('Error al actualizar:', error.response?.data || error);
    }
}