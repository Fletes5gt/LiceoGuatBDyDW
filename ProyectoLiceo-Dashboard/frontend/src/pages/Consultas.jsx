import React, { useState } from 'react';
import axios from 'axios';
import DataTable from '../components/DataTable';

// --- NOMBRES DE BOTONES MEJORADOS ---
const consultasDisponibles = [
  { id: '1', titulo: 'Costo por Mantenimiento' },
  { id: '2', titulo: 'Técnicos Más Activos' },
  { id: '3', titulo: 'Instrumentos Costosos (>Q100)' },
  { id: '4', titulo: 'Disponibilidad de Instrumentos' },
  { id: '5', titulo: 'Instrumentos Sin Revisión' },
  { id: '6', titulo: 'Estudiantes Sin Préstamos' },
  { id: '7', titulo: 'Proveedores Sin Pedidos' },
  { id: '8', titulo: 'Cruce Instrumentos/Personal' },
  { id: '9', titulo: 'Top 3 Pelotones' },
  { id: '10', titulo: 'Ranking Costo Mantenimiento' },
  { id: '11', titulo: 'Proveedor Principal (por $)' },
  { id: '12', titulo: 'Personal Inactivo' },
  { id: '13', titulo: 'Análisis de Costos (ABC)' },
  { id: '16', titulo: 'Categorías Populares' },
  { id: '17', titulo: 'Valor Total por Pedido' },
  { id: '18', titulo: 'Mantenimientos Sobre Promedio' },
  { id: '19', titulo: 'Antigüedad del Inventario' },
  { id: '20', titulo: 'Pelotones Vacíos' },
  { id: '21', titulo: 'Ranking Préstamos (Personal)' },
  { id: '22', titulo: 'Compras por Año' },
  { id: '23', titulo: 'Historial de Donaciones' },
];

function Consultas() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentQuery, setCurrentQuery] = useState('');

  const handleConsultaClick = async (consulta) => {
    setLoading(true);
    setError('');
    setData([]);
    setCurrentQuery(consulta.titulo);
    try {
      const response = await axios.get(`http://localhost:4000/api/query/${consulta.id}`);
      setData(response.data);
    } catch (err) {
      setError('Error al cargar la consulta: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  return (
    <div className="content-card"> {/* <-- Contenedor "Tarjeta" */}
      <h2>Sección de Consultas Avanzadas</h2>
      <p>Selecciona una consulta predefinida para ejecutarla.</p>
      
      <div className="button-container"> {/* <-- Contenedor de botones */}
        {consultasDisponibles.map(consulta => (
          <button key={consulta.id} onClick={() => handleConsultaClick(consulta)}>
            {consulta.titulo}
          </button>
        ))}
      </div>
      
      {loading && <p className="loading-message">Cargando...</p>}
      {error && <p className="error-message">{error}</p>}
      
      {data.length > 0 && (
        <>
          <h3 style={{marginTop: '20px', textAlign: 'center'}}>Resultados de: {currentQuery}</h3>
          <DataTable data={data} />
        </>
      )}
      {data.length === 0 && !loading && currentQuery && (
          <p style={{textAlign: 'center', marginTop: '20px'}}>La consulta no devolvió resultados.</p>
      )}
    </div>
  );
}

export default Consultas;