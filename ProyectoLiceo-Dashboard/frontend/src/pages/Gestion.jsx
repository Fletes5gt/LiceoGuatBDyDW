import React, { useState } from 'react';

// Importamos todos los componentes que creamos
import AgregarInstrumento from '../components/AgregarInstrumento';
import RegistrarPrestamo from '../components/RegistrarPrestamo';
import RegistrarDevolucion from '../components/RegistrarDevolucion';
import ActualizarInstrumentoForm from "../components/ActualizarInstrumentoForm"; // <-- Nombre de importación correcto
import HistorialMantenimiento from '../components/HistorialMantenimiento';

// Importamos el CSS
import './Gestion.css'; 

function Gestion() {
  // Estado para los componentes que necesitan un ID de instrumento
  const [instrumentoId, setInstrumentoId] = useState('');

  return (
    <div className="gestion-container">
      <h2>Página de Gestión y Operaciones</h2>
      <p>Utiliza estos formularios para agregar, actualizar y gestionar préstamos e instrumentos.</p>

      <div className="gestion-grid">
        
        {/* Fila 1: Componentes de creación */}
        <div className="gestion-card">
          <AgregarInstrumento />
        </div>
        
        <div className="gestion-card">
          <RegistrarPrestamo />
        </div>
        
        <div className="gestion-card">
          <RegistrarDevolucion />
        </div>

        {/* Fila 2: Componentes que dependen de un ID */}
        <div className="gestion-card full-width">
          <h3>Actualizar Instrumento o Ver Historial</h3>
          <p>Escribe el ID del instrumento que quieres consultar o modificar:</p>
          
          <input 
            type="number"
            className="id-input"
            placeholder="Escribe un ID de instrumento..."
            value={instrumentoId}
            onChange={(e) => setInstrumentoId(e.target.value)}
          />

          {/* Estos componentes solo se mostrarán si escribes un ID */}
          {instrumentoId && (
            <div className="gestion-sub-grid">
              
              <div className="gestion-card">
                {/* Asegúrate de que tu 'ActualizarInstrumentoForm.jsx' acepte 'instrumentoId' como prop.
                */}
                {/* --- AQUÍ ESTABA EL ERROR --- */}
                <ActualizarInstrumentoForm instrumentoId={parseInt(instrumentoId, 10)} /> {/* <-- Nombre de componente corregido */}
              </div>
              
              <div className="gestion-card">
                {/*
                  Asegúrate de que tu 'HistorialMantenimiento.jsx' acepte 'instrumentoId' como prop.
                */}
                <HistorialMantenimiento instrumentoId={parseInt(instrumentoId, 10)} />
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Gestion;