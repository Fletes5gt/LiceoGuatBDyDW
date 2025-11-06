import React, { useState } from 'react';
import axios from 'axios';
import DataTable from '../components/DataTable';

// --- NOMBRES DE BOTONES MEJORADOS ---
const vistasDisponibles = [
  { id: 'v_inventario_general', titulo: 'Inventario General' },
  { id: 'v_prestamos_activos', titulo: 'Préstamos Activos' },
  { id: 'v_costos_mantenimiento', titulo: 'Costos de Mantenimiento' },
  { id: 'v_pedidos_pendientes', titulo: 'Pedidos Pendientes' },
  { id: 'v_historial_prestamos_personal', titulo: 'Historial por Personal' },
  { id: 'v_proximos_eventos', titulo: 'Próximos Eventos' },
  { id: 'v_inventario_por_estado', titulo: 'Inventario por Estado' },
  { id: 'v_articulos_por_proveedor', titulo: 'Artículos por Proveedor' },
];

function Vistas() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentView, setCurrentView] = useState('');

  const handleVistaClick = async (viewId, viewTitle) => {
    setLoading(true);
    setError('');
    setData([]);
    setCurrentView(viewTitle); // Usamos el título amigable
    try {
      const response = await axios.get(`http://localhost:4000/api/views/${viewId}`);
      setData(response.data);
    } catch (err) {
      setError('Error al cargar la vista: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  return (
    <div className="content-card"> {/* <-- Contenedor "Tarjeta" */}
      <h2>Explorador de Vistas (Views)</h2>
      <p>Selecciona una vista para consultar los datos en tiempo real.</p>
      
      <div className="button-container"> {/* <-- Contenedor de botones */}
        {vistasDisponibles.map(vista => (
          <button key={vista.id} onClick={() => handleVistaClick(vista.id, vista.titulo)}>
            {vista.titulo} {/* <-- Usamos el título amigable */}
          </button>
        ))}
      </div>
      
      {loading && <p className="loading-message">Cargando...</p>}
      {error && <p className="error-message">{error}</p>}
      
      {data.length > 0 && (
        <>
          <h3 style={{marginTop: '20px', textAlign: 'center'}}>Resultados de: {currentView}</h3>
          <DataTable data={data} />
        </>
      )}
    </div>
  );
}

export default Vistas;