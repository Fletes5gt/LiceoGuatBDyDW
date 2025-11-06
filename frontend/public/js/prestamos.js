// frontend/public/js/prestamos.js (COMPLETO Y ACTUALIZADO)

let prestamos = [];

// ===================================
// FUNCIONES GLOBALES
// ===================================
function mostrarFormulario() {
  document.getElementById('formularioPrestamo').style.display = 'block';
  const toggleButton = document.getElementById('toggleFormButton');
  if (toggleButton) toggleButton.textContent = 'Ocultar Formulario';
}

function ocultarFormulario() {
  document.getElementById('formularioPrestamo').style.display = 'none';
  document.getElementById('formPrestamo').reset();
  const toggleButton = document.getElementById('toggleFormButton');
  if (toggleButton) toggleButton.textContent = '+ Registrar Préstamo';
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
  cargarPrestamos();
  cargarInstrumentosLista();
  cargarPersonalLista();

  // Listener para formulario de AÑADIR
  document.getElementById('formPrestamo').addEventListener('submit', agregarPrestamo);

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
        const selectAdd = document.getElementById('id_instrumento');
        const selectEdit = document.getElementById('edit_id_instrumento');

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
        
        const selectFiltro = document.getElementById('filtroPersonal');
        const selectAdd = document.getElementById('id_personal');
        const selectEdit = document.getElementById('edit_id_personal');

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
    const id_personal = document.getElementById('filtroPersonal').value;
    const estado_prestamo = document.getElementById('filtroEstadoPrestamo').value;
    const fecha_desde = document.getElementById('filtroFechaDesde').value;
    const fecha_hasta = document.getElementById('filtroFechaHasta').value;

    if (id_instrumento) params.append('id_instrumento', id_instrumento);
    if (id_personal) params.append('id_personal', id_personal);
    if (estado_prestamo) params.append('estado_prestamo', estado_prestamo);
    if (fecha_desde) params.append('fecha_desde', fecha_desde);
    if (fecha_hasta) params.append('fecha_hasta', fecha_hasta);

    cargarPrestamos(`?${params.toString()}`);
}

function limpiarFiltros() {
    document.getElementById('filtroInstrumento').value = '';
    document.getElementById('filtroPersonal').value = '';
    document.getElementById('filtroEstadoPrestamo').value = '';
    document.getElementById('filtroFechaDesde').value = '';
    document.getElementById('filtroFechaHasta').value = '';
    
    cargarPrestamos();
}

// ===================================
// LÓGICA DE CRUD
// ===================================

async function cargarPrestamos(queryString = '') {
  try {
    const tbody = document.getElementById('tablaPrestamos');
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Cargando...</td></tr>';
    
    const response = await axios.get(`/api/prestamos${queryString}`);
    prestamos = response.data;
    renderizarPrestamos();
  } catch (error) {
    mostrarMensaje('Error al cargar préstamos', 'error');
    console.error(error);
  }
}

async function agregarPrestamo(e) {
  e.preventDefault();
  
  const nuevoPrestamo = {
    id_instrumento: parseInt(document.getElementById('id_instrumento').value) || null,
    id_personal: parseInt(document.getElementById('id_personal').value) || null,
    fecha_prestamo: document.getElementById('fecha_prestamo').value, 
    fecha_devolucion_prevista: document.getElementById('fecha_devolucion_prevista').value,
    condicion_devolucion: document.getElementById('condicion_devolucion').value.trim()
  };
  
  if (!nuevoPrestamo.id_instrumento || !nuevoPrestamo.id_personal || !nuevoPrestamo.fecha_prestamo || !nuevoPrestamo.fecha_devolucion_prevista) {
    return mostrarMensaje('Todos los campos son obligatorios.', 'error');
  }

  try {
    // CORRECCIÓN: Tu código original tenía 'response.data.data', 
    // pero el servidor (y el nuestro) devuelve los datos en 'response.data'
    await axios.post('/api/prestamos', nuevoPrestamo);
    
    limpiarFiltros(); // Limpia filtros y recarga la tabla
    ocultarFormulario();
    mostrarMensaje('Préstamo registrado exitosamente', 'success');
  } catch (error) {
    const msg = error.response?.data?.message || 'Error al registrar préstamo. Revise los IDs relacionados.';
    mostrarMensaje(msg, 'error');
    console.error(error);
  }
}

window.eliminarPrestamo = async function(id) {
  if (!confirm('¿Está seguro de eliminar este préstamo?')) return;

  try {
    await axios.delete(`/api/prestamos/${id}`);
    aplicarFiltros(); // Recarga la tabla con los filtros actuales
    mostrarMensaje('Préstamo eliminado', 'success');
  } catch (error) {
    const msg = error.response?.data?.message || 'Error al eliminar préstamo.';
    mostrarMensaje(msg, 'error');
    console.error(error);
  }
}

// Formatear fecha para la tabla
function formatFechaTabla(dateString) {
    if (!dateString) return 'Pendiente';
    try {
        const date = new Date(dateString);
        const offset = date.getTimezoneOffset() * 60000;
        const correctedDate = new Date(date.getTime() - offset);
        return correctedDate.toLocaleDateString('es-GT');
    } catch (e) {
        return 'N/A';
    }
}

function renderizarPrestamos() {
  const tbody = document.getElementById('tablaPrestamos');

  if (prestamos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No hay préstamos con esos filtros</td></tr>';
    return;
  }

  tbody.innerHTML = prestamos.map(p => `
    <tr>
      <td>${p.id_prestamo}</td>
      <td>${p.nombre_instrumento || 'N/A'}</td>
      <td>${p.nombre_personal || 'N/A'}</td>
      <td>${formatFechaTabla(p.fecha_prestamo)}</td>
      <td>${formatFechaTabla(p.fecha_devolucion_prevista)}</td>
      <td>${formatFechaTabla(p.fecha_devolucion_real)}</td> <td>${p.condicion_devolucion || 'N/A'}</td>
      <td class="acciones">
        <button class="btn-edit" onclick="abrirModalEditar(${p.id_prestamo})">Editar</button>
        <button class="btn-delete" onclick="eliminarPrestamo(${p.id_prestamo})">Eliminar</button>
      </td>
    </tr>
  `).join('');
}

// ===================================
// LÓGICA DE EDICIÓN
// ===================================

// Función para formatear la fecha YYYY-MM-DD
function formatFechaInput(dateString) {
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
    const p = prestamos.find(p => p.id_prestamo === id);
    if (!p) return mostrarMensaje('Error: No se encontraron datos del préstamo.', 'error');

    // Poblar el formulario del modal
    document.getElementById('edit_id_prestamo').value = p.id_prestamo;
    document.getElementById('edit_id_instrumento').value = p.id_instrumento;
    document.getElementById('edit_id_personal').value = p.id_personal;
    document.getElementById('edit_fecha_prestamo').value = formatFechaInput(p.fecha_prestamo);
    document.getElementById('edit_fecha_devolucion_prevista').value = formatFechaInput(p.fecha_devolucion_prevista);
    document.getElementById('edit_fecha_devolucion_real').value = formatFechaInput(p.fecha_devolucion_real);
    document.getElementById('edit_condicion_devolucion').value = p.condicion_devolucion || '';
    
    // Mostrar el modal
    document.getElementById('modalEditar').style.display = 'flex';
}

window.cerrarModalEditar = function() {
    document.getElementById('modalEditar').style.display = 'none';
}

async function guardarCambios(e) {
    e.preventDefault();

    const id = document.getElementById('edit_id_prestamo').value;

    const prestamoActualizado = {
        id_instrumento: parseInt(document.getElementById('edit_id_instrumento').value) || null,
        id_personal: parseInt(document.getElementById('edit_id_personal').value) || null,
        fecha_prestamo: document.getElementById('edit_fecha_prestamo').value,
        fecha_devolucion_prevista: document.getElementById('edit_fecha_devolucion_prevista').value,
        fecha_devolucion_real: document.getElementById('edit_fecha_devolucion_real').value || null, // Acepta nulo
        condicion_devolucion: document.getElementById('edit_condicion_devolucion').value.trim()
    };

    if (!prestamoActualizado.id_instrumento || !prestamoActualizado.id_personal || !prestamoActualizado.fecha_prestamo || !prestamoActualizado.fecha_devolucion_prevista) {
        return mostrarMensaje('Instrumento, Personal, Fecha Préstamo y Fecha Prevista son obligatorios.', 'error');
    }

    try {
        await axios.put(`/api/prestamos/${id}`, prestamoActualizado);
        
        aplicarFiltros(); // Recarga la tabla con filtros
        cerrarModalEditar();
        mostrarMensaje('Préstamo actualizado exitosamente', 'success');

    } catch (error) {
        const msg = error.response?.data?.message || 'Error al actualizar el préstamo.';
        mostrarMensaje(msg, 'error');
        console.error('Error al actualizar:', error.response?.data || error);
    }
}