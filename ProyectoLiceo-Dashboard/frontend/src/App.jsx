import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Consultas from './pages/Consultas';
import Vistas from './pages/Vistas';
import Indices from './pages/Indices';
import Gestion from './pages/Gestion'; // <--- 1. IMPORTA LA NUEVA PÁGINA
import Sidebar from './components/Sidebar';
// Ya no importamos 'App.css' sino 'index.css'
// (main.jsx se encarga de importar index.css)

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          {/* Quitamos el H1 de aquí para que cada página ponga el suyo */}
          <Routes>
            {/* Redirige la ruta raíz a /vistas */}
            <Route path="/" element={<Navigate to="/vistas" replace />} />
            <Route path="/consultas" element={<Consultas />} />
            <Route path="/vistas" element={<Vistas />} />
            <Route path="/indices" element={<Indices />} />
            <Route path="/gestion" element={<Gestion />} /> {/* <-- 2. AGREGA LA NUEVA RUTA */}
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;