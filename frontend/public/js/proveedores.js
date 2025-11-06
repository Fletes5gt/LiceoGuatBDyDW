// frontend/public/js/proveedores.js (COMPLETO Y ACTUALIZADO)

let proveedores = [];

// ===================================
// FUNCIONES GLOBALES
// ===================================
function mostrarFormulario() {
  document.getElementById('formularioProveedor').style.display = 'block';
  const toggleButton = document.getElementById('toggleFormButton');
  if (toggleButton) toggleButton.textContent = 'Ocultar Formulario';
}

function ocultarFormulario() {
  document.getElementById('formularioProveedor').style.display = 'none';
  document.getElementById('formProveedor').reset();
  const toggleButton = document.getElementById('toggleFormButton');
  if (toggleButton) toggleButton.textContent = '+ Agregar Proveedor';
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
  cargarProveedores();
  
  // Listener para formulario de AÑADIR
  document.getElementById('formProveedor').addEventListener('submit', agregarProveedor);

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
// LÓGICA DE FILTROS
// ===================================

function aplicarFiltros() {
    const params = new URLSearchParams();
    
    const nombre = document.getElementById('filtroNombre').value;
    const contacto = document.getElementById('filtroContacto').value;
    const email = document.getElementById('filtroEmail').value;

    if (nombre) params.append('nombre', nombre);
    if (contacto) params.append('contacto', contacto);
    if (email) params.append('email', email);

    cargarProveedores(`?${params.toString()}`);
}

function limpiarFiltros() {
    document.getElementById('filtroNombre').value = '';
    document.getElementById('filtroContacto').value = '';
    document.getElementById('filtroEmail').value = '';
    
    cargarProveedores();
}

// ===================================
// LÓGICA DE CRUD
// ===================================

async function cargarProveedores(queryString = '') {
  try {
    const tbody = document.getElementById('tablaProveedores');
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Cargando...</td></tr>';
    
    const response = await axios.get(`/api/proveedores${queryString}`);
    proveedores = response.data;
    renderizarProveedores();
  } catch (error) {
    mostrarMensaje('Error al cargar proveedores', 'error');
    console.error(error);
  }
}

async function agregarProveedor(e) {
  e.preventDefault();
  
  const nuevoProveedor = {
    nombre_proveedor: document.getElementById('nombre_proveedor').value.trim(),
    persona_contacto: document.getElementById('persona_contacto').value.trim() || null,
    telefono: document.getElementById('telefono').value.trim() || null,
    email: document.getElementById('email').value.trim() || null,
    direccion: document.getElementById('direccion').value.trim() || null
  };
  
  if (!nuevoProveedor.nombre_proveedor) {
    return mostrarMensaje('El nombre del proveedor es obligatorio.', 'error');
  }

  try {
    await axios.post('/api/proveedores', nuevoProveedor);
    
    limpiarFiltros(); // Limpia filtros y recarga la tabla
    ocultarFormulario();
    mostrarMensaje('Proveedor registrado exitosamente', 'success');
  } catch (error) {
    const msg = error.response?.data?.message || 'Error al registrar proveedor.';
    mostrarMensaje(msg, 'error');
    console.error('Error POST Proveedores:', error.response?.data || error);
  }
}

window.eliminarProveedor = async function(id) {
  if (!confirm('¿Está seguro de eliminar este proveedor?')) return;

  try {
    await axios.delete(`/api/proveedores/${id}`);
    aplicarFiltros(); // Recarga la tabla con los filtros actuales
    mostrarMensaje('Proveedor eliminado', 'success');
  } catch (error) {
    const msg = error.response?.data?.message || 'Error al eliminar proveedor. Podría estar en uso.';
    mostrarMensaje(msg, 'error');
    console.error('Error DELETE Proveedores:', error.response?.data || error);
  }
}

function renderizarProveedores() {
  const tbody = document.getElementById('tablaProveedores');

  if (proveedores.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No hay proveedores con esos filtros</td></tr>';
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
      <td class="acciones">
        <button class="btn-edit" onclick="abrirModalEditar(${p.id_proveedor})">Editar</button>
        <button class="btn-delete" onclick="eliminarProveedor(${p.id_proveedor})">Eliminar</button>
      </td>
    </tr>
  `).join('');
}

// ===================================
// LÓGICA DE EDICIÓN
// ===================================

window.abrirModalEditar = function(id) {
    const p = proveedores.find(p => p.id_proveedor === id);
    if (!p) return mostrarMensaje('Error: No se encontraron datos del proveedor.', 'error');

    // Poblar el formulario del modal
    document.getElementById('edit_id_proveedor').value = p.id_proveedor;
    document.getElementById('edit_nombre_proveedor').value = p.nombre_proveedor;
    document.getElementById('edit_persona_contacto').value = p.persona_contacto || '';
    document.getElementById('edit_telefono').value = p.telefono || '';
    document.getElementById('edit_email').value = p.email || '';
    document.getElementById('edit_direccion').value = p.direccion || '';
    
    // Mostrar el modal
    document.getElementById('modalEditar').style.display = 'flex';
}

window.cerrarModalEditar = function() {
    document.getElementById('modalEditar').style.display = 'none';
}

async function guardarCambios(e) {
    e.preventDefault();

    const id = document.getElementById('edit_id_proveedor').value;

    const proveedorActualizado = {
        nombre_proveedor: document.getElementById('edit_nombre_proveedor').value.trim(),
        persona_contacto: document.getElementById('edit_persona_contacto').value.trim() || null,
        telefono: document.getElementById('edit_telefono').value.trim() || null,
        email: document.getElementById('edit_email').value.trim() || null,
        direccion: document.getElementById('edit_direccion').value.trim() || null
    };

    if (!proveedorActualizado.nombre_proveedor) {
        return mostrarMensaje('El nombre del proveedor es obligatorio.', 'error');
    }

    try {
        await axios.put(`/api/proveedores/${id}`, proveedorActualizado);
        
        aplicarFiltros(); // Recarga la tabla con filtros
        cerrarModalEditar();
        mostrarMensaje('Proveedor actualizado exitosamente', 'success');

    } catch (error) {
        const msg = error.response?.data?.message || 'Error al actualizar el proveedor.';
        mostrarMensaje(msg, 'error');
        console.error('Error al actualizar:', error.response?.data || error);
    }
}