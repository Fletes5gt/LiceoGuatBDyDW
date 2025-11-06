import React, { useState } from 'react';
import axios from 'axios';
import ExplainPlan from '../components/ExplainPlan';

// --- NOMBRES DE BOTONES MEJORADOS ---
const explainDisponibles = [
  { id: 'idx1', titulo: 'Prueba 1: Préstamos (Personal, Fecha)' },
  { id: 'idx2', titulo: 'Prueba 2: Mantenimiento (Inst., Tipo)' },
  { id: 'idx3', titulo: 'Prueba 3: Artículos (Pedido, Prov.)' },
  { id: 'idx4', titulo: 'Prueba 4: Eventos (Evento, Inst.)' },
  { id: 'idx5', titulo: 'Prueba 5: Inventario (Cat., Pelotón)' },
  { id: 'idx6', titulo: 'Prueba 6: Pedidos (Estado, Fecha)' },
  { id: 'idx7', titulo: 'Prueba 7: Búsqueda (Nombre)' },
  { id: 'idx8', titulo: 'Prueba 8: Búsqueda (Email)' },
  { id: 'idx_no', titulo: 'Contraste: Búsqueda SIN Índice' },
];

function Indices() {
  const [plan, setPlan] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentQuery, setCurrentQuery] = useState('');

  const handleExplainClick = async (consulta) => {
    setLoading(true);
    setError('');
    setPlan('');
    setCurrentQuery(consulta.titulo);
    try {
      const response = await axios.get(`http://localhost:4000/api/explain/${consulta.id}`);
      setPlan(response.data.plan); 
    } catch (err) {
      setError('Error al ejecutar EXPLAIN: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  return (
    <div className="content-card"> {/* <-- Contenedor "Tarjeta" */}
      <h2>Sección de Análisis de Índices (EXPLAIN ANALYZE)</h2>
      <p>Compara el costo de ejecución de diferentes consultas para ver el impacto de los índices.</p>
      
      <div className="button-container"> {/* <-- Contenedor de botones */}
        {explainDisponibles.map(consulta => (
          <button key={consulta.id} onClick={() => handleExplainClick(consulta)}>
            {consulta.titulo}
          </button>
        ))}
      </div>
      
      {loading && <p className="loading-message">Cargando...</p>}
      {error && <p className="error-message">{error}</p>}
      
      <ExplainPlan plan={plan} />
    </div>
  );
}

export default Indices;