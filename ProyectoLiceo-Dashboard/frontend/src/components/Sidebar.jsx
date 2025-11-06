import React from 'react';
import { Link } from 'react-router-dom';

function Sidebar() {
  return (
    <nav className="sidebar">
      <h2>Análisis BD</h2>
      <ul>
        <li><Link to="/vistas">Vistas (Views)</Link></li>
        <li><Link to="/consultas">Consultas Avanzadas</Link></li>
        <li><Link to="/indices">Análisis de Índices</Link></li>
        <li><Link to="/gestion">Gestión (CRUD)</Link></li> {/* <-- AGREGA EL NUEVO ENLACE */}
      </ul>
    </nav>
  );
}

export default Sidebar;