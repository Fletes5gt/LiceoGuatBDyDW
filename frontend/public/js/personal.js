// frontend/public/js/personal.js

let personal = [];

// ===================================
// FUNCIONES GLOBALES
// ===================================
function mostrarFormulario() {
    const formContainer = document.getElementById('formularioPersonal'); 
    if (formContainer) formContainer.style.display = 'block';
}

function ocultarFormulario() {
    const formContainer = document.getElementById('formularioPersonal');
    const form = document.getElementById('formPersonal');
    if (formContainer) formContainer.style.display = 'none';
    if (form) form.reset();
}

function mostrarMensaje(texto, tipo) {
    const mensaje = document.getElementById('mensaje');
    if (mensaje) {
        mensaje.textContent = texto;
        mensaje.style.background = tipo === 'success' ? '#e8f5e9' : '#ffebee';
        mensaje.style.color = tipo === 'success' ? '#2e7d32' : '#d32f2f';
        mensaje.style.padding = '12px';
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
    cargarPersonal();
    cargarPelotonesLista(); // Carga los dropdowns de pelotones

    // Listener para formulario de AÑADIR
    const form = document.getElementById('formPersonal'); 
    if (form) {
        form.addEventListener('submit', agregarPersonal);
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
        // Reusamos la ruta que creamos para 'instrumentos'
        const response = await axios.get('/api/pelotones-lista');
        const pelotones = response.data;
        
        const selectFiltro = document.getElementById('filtroPeloton');
        const selectAdd = document.getElementById('id_peloton');
        const selectEdit = document.getElementById('edit_id_peloton');

        selectFiltro.innerHTML = '<option value="">Todos</option>';
        selectAdd.innerHTML = '<option value="">Seleccione...</option>';
        selectEdit.innerHTML = '<option value="">Seleccione...</option>';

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

// ===================================
// LÓGICA DE FILTROS
// ===================================

function aplicarFiltros() {
    const params = new URLSearchParams();
    
    const nombre = document.getElementById('filtroNombre').value;
    const rol = document.getElementById('filtroRol').value;
    const id_peloton = document.getElementById('filtroPeloton').value;

    if (nombre) params.append('nombre', nombre);
    if (rol) params.append('rol', rol);
    if (id_peloton) params.append('id_peloton', id_peloton);

    cargarPersonal(`?${params.toString()}`);
}

function limpiarFiltros() {
    document.getElementById('filtroNombre').value = '';
    document.getElementById('filtroRol').value = '';
    document.getElementById('filtroPeloton').value = '';
    
    cargarPersonal();
}

// ===================================
// LÓGICA DE CRUD
// ===================================

async function cargarPersonal(queryString = '') {
    try {
        const tbody = document.getElementById('tablaPersonal');
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">Cargando...</td></tr>';
        
        const response = await axios.get(`/api/personal${queryString}`); 
        personal = response.data;
        renderizarPersonal();
    } catch (error) {
        mostrarMensaje('Error al cargar personal. Revise el servidor.', 'error');
        console.error('Error de carga Personal:', error);
    }
}

async function agregarPersonal(e) {
    e.preventDefault();
    
    const nuevoPersonal = {
        nombre: document.getElementById('nombre').value.trim(),
        apellido: document.getElementById('apellido').value.trim() || null,
        rol: document.getElementById('rol').value,
        id_peloton: parseInt(document.getElementById('id_peloton').value) || null
    };

    if (!nuevoPersonal.nombre || !nuevoPersonal.rol || !nuevoPersonal.id_peloton) {
        return mostrarMensaje('Nombre, Rol y Pelotón son obligatorios.', 'error');
    }

    try {
        await axios.post('/api/personal', nuevoPersonal);
        limpiarFiltros(); // Limpia filtros y recarga la tabla
        ocultarFormulario();
        mostrarMensaje('Personal agregado exitosamente', 'success');
    } catch (error) {
        const msg = error.response?.data?.message || 'Error al agregar personal.';
        mostrarMensaje(msg, 'error');
        console.error('Error POST Personal:', error.response?.data || error);
    }
}

window.eliminarPersonal = async function(id) {
    if (!confirm('¿Está seguro de eliminar a este miembro?')) return;
    try {
        await axios.delete(`/api/personal/${id}`); 
        aplicarFiltros(); // Recarga la tabla con los filtros actuales
        mostrarMensaje('Personal eliminado', 'success');
    } catch (error) {
        const msg = error.response?.data?.message || 'Error al eliminar. Podría estar asignado a tareas.';
        mostrarMensaje(msg, 'error');
        console.error('Error DELETE Personal:', error.response?.data || error);
    }
}

function renderizarPersonal() {
    const tbody = document.getElementById('tablaPersonal'); 
    if (!tbody) return; 

    if (personal.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No hay personal registrado con esos filtros</td></tr>';
        return;
    }

    tbody.innerHTML = personal.map(p => `
        <tr>
            <td>${p.id_personal}</td>
            <td>${p.nombre} ${p.apellido || ''}</td>
            <td>${p.rol}</td>
            <td>${p.nombre_peloton || 'N/A'}</td> 
            <td class="acciones">
                <button class="btn-edit" onclick="abrirModalEditar(${p.id_personal})">Editar</button>
                <button class="btn-delete" onclick="eliminarPersonal(${p.id_personal})">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// ===================================
// LÓGICA DE EDICIÓN
// ===================================

window.abrirModalEditar = function(id) {
    const p = personal.find(p => p.id_personal === id);
    if (!p) return mostrarMensaje('Error: No se encontraron datos del personal.', 'error');

    // Poblar el formulario del modal
    document.getElementById('edit_id_personal').value = p.id_personal;
    document.getElementById('edit_nombre').value = p.nombre;
    document.getElementById('edit_apellido').value = p.apellido || '';
    document.getElementById('edit_rol').value = p.rol;
    document.getElementById('edit_id_peloton').value = p.id_peloton;

    // Mostrar el modal
    document.getElementById('modalEditar').style.display = 'flex';
}

window.cerrarModalEditar = function() {
    document.getElementById('modalEditar').style.display = 'none';
}

async function guardarCambios(e) {
    e.preventDefault();

    const id = document.getElementById('edit_id_personal').value;

    const personalActualizado = {
        nombre: document.getElementById('edit_nombre').value.trim(),
        apellido: document.getElementById('edit_apellido').value.trim() || null,
        rol: document.getElementById('edit_rol').value,
        id_peloton: parseInt(document.getElementById('edit_id_peloton').value) || null
    };

    if (!personalActualizado.nombre || !personalActualizado.rol || !personalActualizado.id_peloton) {
        return mostrarMensaje('Nombre, Rol y Pelotón son obligatorios.', 'error');
    }

    try {
        await axios.put(`/api/personal/${id}`, personalActualizado);
        
        aplicarFiltros(); // Recarga la tabla con filtros
        cerrarModalEditar();
        mostrarMensaje('Personal actualizado exitosamente', 'success');

    } catch (error) {
        const msg = error.response?.data?.message || 'Error al actualizar el personal.';
        mostrarMensaje(msg, 'error');
        console.error('Error al actualizar:', error.response?.data || error);
    }
}