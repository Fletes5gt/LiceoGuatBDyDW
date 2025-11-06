// frontend/public/js/pedidos.js (COMPLETO Y ACTUALIZADO)

let pedidos = [];

// ===================================
// FUNCIONES GLOBALES
// ===================================
function mostrarFormulario() {
  document.getElementById('formularioPedido').style.display = 'block';
  const toggleButton = document.getElementById('toggleFormButton');
  if (toggleButton) toggleButton.textContent = 'Ocultar Formulario';
}

function ocultarFormulario() {
  document.getElementById('formularioPedido').style.display = 'none';
  document.getElementById('formPedido').reset();
  const toggleButton = document.getElementById('toggleFormButton');
  if (toggleButton) toggleButton.textContent = '+ Registrar Pedido';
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
  cargarPedidos();
  cargarPersonalLista(); // Carga la lista de responsables

  // Listener para formulario de AÑADIR
  document.getElementById('formPedido').addEventListener('submit', agregarPedido);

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

async function cargarPersonalLista() {
    try {
        const response = await axios.get('/api/personal-lista');
        const personal = response.data;
        
        const selectFiltro = document.getElementById('filtroResponsable');
        const selectAdd = document.getElementById('id_responsable');
        const selectEdit = document.getElementById('edit_id_responsable');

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
    
    const id_responsable = document.getElementById('filtroResponsable').value;
    const estado_pedido = document.getElementById('filtroEstado').value;
    const fecha_desde = document.getElementById('filtroFechaDesde').value;
    const fecha_hasta = document.getElementById('filtroFechaHasta').value;

    if (id_responsable) params.append('id_responsable', id_responsable);
    if (estado_pedido) params.append('estado_pedido', estado_pedido);
    if (fecha_desde) params.append('fecha_desde', fecha_desde);
    if (fecha_hasta) params.append('fecha_hasta', fecha_hasta);

    cargarPedidos(`?${params.toString()}`);
}

function limpiarFiltros() {
    document.getElementById('filtroResponsable').value = '';
    document.getElementById('filtroEstado').value = '';
    document.getElementById('filtroFechaDesde').value = '';
    document.getElementById('filtroFechaHasta').value = '';
    
    cargarPedidos();
}

// ===================================
// LÓGICA DE CRUD
// ===================================

async function cargarPedidos(queryString = '') {
  try {
    const tbody = document.getElementById('tablaPedidos');
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Cargando...</td></tr>';
    
    const response = await axios.get(`/api/pedidos${queryString}`);
    pedidos = response.data;
    renderizarPedidos();
  } catch (error) {
    mostrarMensaje('Error al cargar pedidos', 'error');
    console.error(error);
  }
}

async function agregarPedido(e) {
  e.preventDefault();
  
  const nuevoPedido = {
    fecha_solicitud: document.getElementById('fecha_solicitud').value,
    justificacion: document.getElementById('justificacion').value.trim(),
    estado_pedido: document.getElementById('estado_pedido').value,
    id_responsable: parseInt(document.getElementById('id_responsable').value) || null
  };
  
  if (!nuevoPedido.fecha_solicitud || !nuevoPedido.id_responsable || !nuevoPedido.justificacion) {
    return mostrarMensaje('Fecha, Responsable y Justificación son obligatorios.', 'error');
  }

  try {
    // CORRECCIÓN: Tu código original tenía 'response.data.data'
    await axios.post('/api/pedidos', nuevoPedido);
    
    limpiarFiltros(); // Limpia filtros y recarga la tabla
    ocultarFormulario();
    mostrarMensaje('Pedido registrado exitosamente', 'success');
  } catch (error) {
    const msg = error.response?.data?.message || 'Error al registrar pedido. Revise el ID del Responsable.';
    mostrarMensaje(msg, 'error');
    console.error(error);
  }
}

window.eliminarPedido = async function(id) {
  if (!confirm('¿Está seguro de eliminar este pedido?')) return;

  try {
    await axios.delete(`/api/pedidos/${id}`);
    aplicarFiltros(); // Recarga la tabla con los filtros actuales
    mostrarMensaje('Pedido eliminado', 'success');
  } catch (error) {
    const msg = error.response?.data?.message || 'Error al eliminar pedido. Podría tener artículos asociados.';
    mostrarMensaje(msg, 'error');
    console.error(error);
  }
}

// Formatear fecha para la tabla
function formatFechaTabla(dateString) {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        const offset = date.getTimezoneOffset() * 60000;
        const correctedDate = new Date(date.getTime() - offset);
        return correctedDate.toLocaleDateString('es-GT');
    } catch (e) {
        return 'N/A';
    }
}

function renderizarPedidos() {
  const tbody = document.getElementById('tablaPedidos');

  if (pedidos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No hay pedidos con esos filtros</td></tr>';
    return;
  }

  tbody.innerHTML = pedidos.map(p => `
    <tr>
      <td>${p.id_pedido}</td>
      <td>${formatFechaTabla(p.fecha_solicitud)}</td>
      <td>${p.justificacion || 'N/A'}</td>
      <td>${p.estado_pedido}</td>
      <td>${p.nombre_responsable || 'N/A'}</td>
      <td class="acciones">
        <button class="btn-edit" onclick="abrirModalEditar(${p.id_pedido})">Editar</button>
        <button class="btn-delete" onclick="eliminarPedido(${p.id_pedido})">Eliminar</button>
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
    const p = pedidos.find(p => p.id_pedido === id);
    if (!p) return mostrarMensaje('Error: No se encontraron datos del pedido.', 'error');

    // Poblar el formulario del modal
    document.getElementById('edit_id_pedido').value = p.id_pedido;
    document.getElementById('edit_fecha_solicitud').value = formatFechaInput(p.fecha_solicitud);
    document.getElementById('edit_id_responsable').value = p.id_responsable;
    document.getElementById('edit_justificacion').value = p.justificacion || '';
    document.getElementById('edit_estado_pedido').value = p.estado_pedido;
    
    // Mostrar el modal
    document.getElementById('modalEditar').style.display = 'flex';
}

window.cerrarModalEditar = function() {
    document.getElementById('modalEditar').style.display = 'none';
}

async function guardarCambios(e) {
    e.preventDefault();

    const id = document.getElementById('edit_id_pedido').value;

    const pedidoActualizado = {
        fecha_solicitud: document.getElementById('edit_fecha_solicitud').value,
        justificacion: document.getElementById('edit_justificacion').value.trim(),
        estado_pedido: document.getElementById('edit_estado_pedido').value,
        id_responsable: parseInt(document.getElementById('edit_id_responsable').value) || null
    };

    if (!pedidoActualizado.fecha_solicitud || !pedidoActualizado.id_responsable || !pedidoActualizado.justificacion) {
        return mostrarMensaje('Fecha, Responsable y Justificación son obligatorios.', 'error');
    }

    try {
        await axios.put(`/api/pedidos/${id}`, pedidoActualizado);
        
        aplicarFiltros(); // Recarga la tabla con filtros
        cerrarModalEditar();
        mostrarMensaje('Pedido actualizado exitosamente', 'success');

    } catch (error) {
        const msg = error.response?.data?.message || 'Error al actualizar el pedido.';
        mostrarMensaje(msg, 'error');
        console.error('Error al actualizar:', error.response?.data || error);
    }
}