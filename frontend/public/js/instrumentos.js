let instrumentos = [];

// ===================================
// FUNCIONES GLOBALES PARA EL DESPLIEGUE 
// ===================================
function mostrarFormulario() {
    const formContainer = document.getElementById('formularioInstrumento');
    const toggleButton = document.getElementById('toggleFormButton');

    if (formContainer) {
        formContainer.style.display = 'block';
    }
    if (toggleButton) {
        toggleButton.textContent = 'Ocultar Formulario';
    }
}

function ocultarFormulario() {
    const formContainer = document.getElementById('formularioInstrumento');
    const form = document.getElementById('formInstrumento');
    const toggleButton = document.getElementById('toggleFormButton');

    if (formContainer) {
        formContainer.style.display = 'none';
    }
    if (form) {
        form.reset();
    }
    if (toggleButton) {
        toggleButton.textContent = '+ Agregar Instrumento';
    }
}
// ===================================


document.addEventListener('DOMContentLoaded', () => {
    // Carga inicial
    cargarInstrumentos();
    
    // Cargar los <select> de los filtros Y del modal de edición
    cargarFiltroPelotones();
    cargarFiltroCategorias();
    
    // === Listeners para el formulario de AÑADIR ===
    const form = document.getElementById('formInstrumento'); 
    const formularioContainer = document.getElementById('formularioInstrumento');
    const toggleButton = document.getElementById('toggleFormButton'); 

    if (formularioContainer) {
        formularioContainer.style.display = 'none'; 
    }
    
    if (toggleButton && formularioContainer) {
        toggleButton.addEventListener('click', () => {
            if (formularioContainer.style.display === 'none' || formularioContainer.style.display === '') {
                mostrarFormulario();
            } else {
                ocultarFormulario();
            }
        });
    }

    if (form) {
        form.addEventListener('submit', agregarInstrumento);
    }

    // ===================================
    // ===== INICIO: NUEVOS LISTENERS =====
    // ===================================

    // === Listeners para el formulario de EDITAR ===
    const formEditar = document.getElementById('formEditar');
    if (formEditar) {
        formEditar.addEventListener('submit', guardarCambios);
    }

    // === Listeners para los FILTROS (Manual) ===
    document.getElementById('btnFiltrar').addEventListener('click', aplicarFiltros);
    document.getElementById('btnLimpiarFiltros').addEventListener('click', limpiarFiltros);

    // ===================================
    // ===== FIN: NUEVOS LISTENERS =====
    // ===================================
});


// ===================================
// ===== INICIO: LÓGICA DE FILTROS (MODIFICADA) =====
// ===================================

// Carga los <select> de pelotones (para filtros, modal Y AÑADIR)
async function cargarFiltroPelotones() {
    try {
        const response = await axios.get('/api/pelotones-lista');
        const pelotones = response.data;
        
        // Seleccionamos los 3 lugares donde están los pelotones
        const selectFiltro = document.getElementById('filtroPeloton');
        const selectEdit = document.getElementById('edit_id_peloton');
        const selectAdd = document.getElementById('id_peloton'); // <-- EL NUEVO
        
        // Limpiamos
        selectFiltro.innerHTML = '<option value="">Todos</option>';
        selectEdit.innerHTML = '<option value="">Seleccione...</option>';
        selectAdd.innerHTML = '<option value="">Seleccione...</option>'; // <-- EL NUEVO

        pelotones.forEach(p => {
            const optionFiltro = document.createElement('option');
            optionFiltro.value = p.id_peloton;
            optionFiltro.textContent = p.nombre_peloton;
            
            // Llenar filtro
            selectFiltro.appendChild(optionFiltro);
            
            // Llenar modal de edición (clonamos)
            selectEdit.appendChild(optionFiltro.cloneNode(true));

            // Llenar formulario de añadir (clonamos)
            selectAdd.appendChild(optionFiltro.cloneNode(true)); // <-- EL NUEVO
        });

    } catch (error) {
        console.error('Error al cargar pelotones:', error);
        // Si falla, al menos dejamos un mensaje de error
        document.getElementById('filtroPeloton').innerHTML = '<option value="">Error al cargar</option>';
        document.getElementById('edit_id_peloton').innerHTML = '<option value="">Error al cargar</option>';
        document.getElementById('id_peloton').innerHTML = '<option value="">Error al cargar</option>';
    }
}

// Carga los <select> de categorías (para filtros, modal Y AÑADIR)
async function cargarFiltroCategorias() {
    try {
        const response = await axios.get('/api/categorias-lista');
        const categorias = response.data;

        // Seleccionamos los 3 lugares
        const selectFiltro = document.getElementById('filtroCategoria');
        const selectEdit = document.getElementById('edit_id_categoria');
        const selectAdd = document.getElementById('id_categoria'); // <-- EL NUEVO
        
        selectFiltro.innerHTML = '<option value="">Todos</option>';
        selectEdit.innerHTML = '<option value="">Seleccione...</option>';
        selectAdd.innerHTML = '<option value="">Seleccione...</option>'; // <-- EL NUEVO

        categorias.forEach(c => {
            const optionFiltro = document.createElement('option');
            optionFiltro.value = c.id_categoria;
            optionFiltro.textContent = c.nombre_categoria;

            // Llenar filtro
            selectFiltro.appendChild(optionFiltro);

            // Llenar modal de edición (clonamos)
            selectEdit.appendChild(optionFiltro.cloneNode(true));
            
            // Llenar formulario de añadir (clonamos)
            selectAdd.appendChild(optionFiltro.cloneNode(true)); // <-- EL NUEVO
        });
    } catch (error) {
        console.error('Error al cargar categorías:', error);
        document.getElementById('filtroCategoria').innerHTML = '<option value="">Error al cargar</option>';
        document.getElementById('edit_id_categoria').innerHTML = '<option value="">Error al cargar</option>';
        document.getElementById('id_categoria').innerHTML = '<option value="">Error al cargar</option>';
    }
}


// Función que se dispara al cambiar cualquier filtro
function aplicarFiltros() {
    // 1. Leer valores actuales de los filtros
    const nombre = document.getElementById('filtroNombre').value;
    const estado = document.getElementById('filtroEstado').value;
    const id_peloton = document.getElementById('filtroPeloton').value;
    const id_categoria = document.getElementById('filtroCategoria').value;

    // 2. Construir el query string
    const params = new URLSearchParams();
    if (nombre) params.append('nombre', nombre);
    if (estado) params.append('estado', estado);
    if (id_peloton) params.append('id_peloton', id_peloton);
    if (id_categoria) params.append('id_categoria', id_categoria);

    // 3. Llamar a cargarInstrumentos con el query string
    cargarInstrumentos(`?${params.toString()}`);
}


function limpiarFiltros() {
    // 1. Resetear los valores de los inputs
    document.getElementById('filtroNombre').value = '';
    document.getElementById('filtroEstado').value = '';
    document.getElementById('filtroPeloton').value = '';
    document.getElementById('filtroCategoria').value = '';

    // 2. Volver a cargar los instrumentos (sin filtros)
    aplicarFiltros(); 
}

// ===================================
// ===== FIN: LÓGICA DE FILTROS =====
// ===================================


async function cargarInstrumentos(queryString = '') {
    try {
        const tbody = document.getElementById('tablaInstrumentos'); 
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Cargando...</td></tr>';
        
        const response = await axios.get(`/api/instrumentos${queryString}`);
        instrumentos = response.data;
        renderizarInstrumentos();
    } catch (error) {
        mostrarMensaje('Error al cargar instrumentos', 'error');
        console.error('Error de carga:', error);
    }
}

async function agregarInstrumento(e) {
    e.preventDefault();
    
    const nuevoInstrumento = {
        nombre: document.getElementById('nombre_instrumento').value.trim(),
        tipo: document.getElementById('tipo').value.trim(),
        numero_serie: document.getElementById('numero_serie').value.trim(),
        marca: document.getElementById('marca').value.trim(),
        modelo: document.getElementById('modelo').value.trim(),
        fecha_adquisicion: document.getElementById('fecha_adquisicion').value || null,
        estado: document.getElementById('estado').value,
        id_peloton: parseInt(document.getElementById('id_peloton').value) || null,
        id_categoria: parseInt(document.getElementById('id_categoria').value) || null,
        id_proveedor: parseInt(document.getElementById('id_proveedor').value) || null
    };

    if (!nuevoInstrumento.nombre || !nuevoInstrumento.estado || !nuevoInstrumento.id_peloton || !nuevoInstrumento.id_categoria) {
        return mostrarMensaje('Nombre, Estado, Pelotón y Categoría son obligatorios.', 'error');
    }

    try {
        await axios.post('/api/instrumentos', nuevoInstrumento);
        
        // Limpiamos filtros y recargamos, para que el nuevo aparezca
        limpiarFiltros(); 
        
        ocultarFormulario();
        mostrarMensaje('Instrumento agregado exitosamente', 'success');
    } catch (error) {
        const msg = error.response?.data?.message || 'Error al agregar instrumento. Revise los IDs relacionados.';
        mostrarMensaje(msg, 'error');
        console.error('Error al agregar:', error.response?.data || error);
    }
}

window.eliminarInstrumento = async function(id) {
    if (!confirm('¿Está seguro de eliminar este instrumento?')) return;

    try {
        await axios.delete(`/api/instrumentos/${id}`); 
        // Volvemos a cargar los datos con los filtros actuales
        aplicarFiltros();
        mostrarMensaje('Instrumento eliminado', 'success');
    } catch (error) {
        const msg = error.response?.data?.message || 'Error al eliminar instrumento. Podría estar en uso (préstamo/mantenimiento).';
        mostrarMensaje(msg, 'error');
        console.error('Error al eliminar:', error.response?.data || error);
    }
}


function renderizarInstrumentos() {
    const tbody = document.getElementById('tablaInstrumentos'); 
    
    if (!tbody) return console.error("No se encontró el tbody con ID 'tablaInstrumentos'.");
    
    if (instrumentos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No se encontraron instrumentos con esos filtros</td></tr>';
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
            <td class="acciones">
                <button class="btn-edit" onclick="abrirModalEditar(${i.id_instrumento})">Editar</button>
                <button class="btn-delete" onclick="eliminarInstrumento(${i.id_instrumento})">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

// ===================================
// ===== INICIO: LÓGICA DE EDICIÓN =====
// ===================================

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
    const inst = instrumentos.find(i => i.id_instrumento === id);
    if (!inst) return mostrarMensaje('Error: No se encontraron datos del instrumento.', 'error');

    // Poblar el formulario del modal
    document.getElementById('edit_id_instrumento').value = inst.id_instrumento;
    document.getElementById('edit_nombre_instrumento').value = inst.nombre;
    document.getElementById('edit_tipo').value = inst.tipo || '';
    document.getElementById('edit_numero_serie').value = inst.numero_serie || '';
    document.getElementById('edit_marca').value = inst.marca || '';
    document.getElementById('edit_modelo').value = inst.modelo || '';
    document.getElementById('edit_fecha_adquisicion').value = formatFecha(inst.fecha_adquisicion);
    document.getElementById('edit_estado').value = inst.estado;
    document.getElementById('edit_id_peloton').value = inst.id_peloton;
    document.getElementById('edit_id_categoria').value = inst.id_categoria;
    document.getElementById('edit_id_proveedor').value = inst.id_proveedor || '';

    document.getElementById('modalEditar').style.display = 'flex';
}

window.cerrarModalEditar = function() {
    document.getElementById('modalEditar').style.display = 'none';
}

async function guardarCambios(e) {
    e.preventDefault();

    const id = document.getElementById('edit_id_instrumento').value;

    const instrumentoActualizado = {
        nombre: document.getElementById('edit_nombre_instrumento').value.trim(),
        tipo: document.getElementById('edit_tipo').value.trim(),
        numero_serie: document.getElementById('edit_numero_serie').value.trim(),
        marca: document.getElementById('edit_marca').value.trim(),
        modelo: document.getElementById('edit_modelo').value.trim(),
        fecha_adquisicion: document.getElementById('edit_fecha_adquisicion').value || null,
        estado: document.getElementById('edit_estado').value,
        id_peloton: parseInt(document.getElementById('edit_id_peloton').value) || null,
        id_categoria: parseInt(document.getElementById('edit_id_categoria').value) || null,
        id_proveedor: parseInt(document.getElementById('edit_id_proveedor').value) || null
    };

    if (!instrumentoActualizado.nombre || !instrumentoActualizado.estado || !instrumentoActualizado.id_peloton || !instrumentoActualizado.id_categoria) {
        return mostrarMensaje('Nombre, Estado, Pelotón y Categoría son obligatorios.', 'error');
    }

    try {
        await axios.put(`/api/instrumentos/${id}`, instrumentoActualizado);
        
        // Recargamos los instrumentos para que se vean los cambios
        aplicarFiltros(); 
        
        cerrarModalEditar();
        mostrarMensaje('Instrumento actualizado exitosamente', 'success');

    } catch (error) {
        const msg = error.response?.data?.message || 'Error al actualizar instrumento.';
        mostrarMensaje(msg, 'error');
        console.error('Error al actualizar:', error.response?.data || error);
    }
}

// ===================================
// ===== FIN: LÓGICA DE EDICIÓN =====
// ===================================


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