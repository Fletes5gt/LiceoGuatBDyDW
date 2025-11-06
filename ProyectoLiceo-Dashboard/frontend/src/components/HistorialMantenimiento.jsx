import React, { useState, useEffect } from 'react';

// Recibe el ID del instrumento como prop
function HistorialMantenimiento({ instrumentoId }) {
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Solo busca si hay un ID
        if (!instrumentoId) {
            setLoading(false);
            setHistorial([]); // Limpia el historial si no hay ID
            setError(null); // Limpia errores previos
            return;
        }

        const fetchHistorial = async () => {
            setLoading(true);
            setError(null);
            try {
                // Llama al endpoint 5
                // --- CORRECCIÓN AQUÍ ---
                const response = await fetch(`http://localhost:4000/api/instrumentos/${instrumentoId}/mantenimiento`);
                // --- FIN DE CORRECCIÓN ---

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error || 'No se pudo cargar el historial');
                }
                const data = await response.json();
                setHistorial(data);
            } catch (err) {
                // Capturamos el error "Failed to fetch" o el error de la API
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchHistorial();
    }, [instrumentoId]); // Se ejecuta cada vez que el instrumentoId cambia

    // Si no hay ID, no muestra nada (el componente padre ya tiene el input)
    if (!instrumentoId) {
        return null; 
    }
    
    if (loading) return <p>Cargando historial...</p>;
    
    // Muestra el error si existe
    if (error) return <p style={{ color: 'red' }}>Error: {error}</p>;
    
    // Muestra mensaje si no hay historial
    if (historial.length === 0) return <p>Este instrumento no tiene historial de mantenimiento.</p>;

    // Muestra la tabla si todo está bien
    return (
        <div>
            <h4>Historial de Mantenimiento (ID: {instrumentoId})</h4>
            <table>
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Acción</th>
                        <th>Descripción</th>
                        <th>Costo</th>
                        <th>Técnico</th>
                    </tr>
                </thead>
                <tbody>
                    {historial.map((item) => (
                        <tr key={item.id_mantenimiento}>
                            {/* Asegura que la fecha se formatee correctamente */}
                            <td>{item.fecha_registro ? new Date(item.fecha_registro).toLocaleDateString() : 'N/A'}</td>
                            <td>{item.tipo_accion}</td>
                            <td>{item.descripcion}</td>
                            <td>Q{item.costo}</td>
                            <td>{item.nombre_tecnico}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default HistorialMantenimiento;