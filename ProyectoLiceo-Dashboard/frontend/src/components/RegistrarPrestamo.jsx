import React, { useState } from 'react';

function RegistrarPrestamo() {
    // Estado para los campos del formulario
    const [idInstrumento, setIdInstrumento] = useState('');
    const [idPersonal, setIdPersonal] = useState('');
    const [fechaPrevista, setFechaPrevista] = useState('');
    
    // Estado para los mensajes de la API
    const [mensaje, setMensaje] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault(); // Evita que el formulario recargue la página
        setMensaje(null);
        setError(null);

        const datosPrestamo = {
            id_instrumento: parseInt(idInstrumento, 10),
            id_personal: parseInt(idPersonal, 10),
            fecha_prevista: fechaPrevista 
        };

        try {
            // Llama al endpoint en el puerto 4000
            const response = await fetch('http://localhost:4000/api/prestamos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(datosPrestamo),
            });

            const data = await response.json();

            if (!response.ok) {
                // Si la API devuelve un error (ej: "Instrumento no disponible")
                throw new Error(data.error || 'Error al registrar el préstamo');
            }

            // Éxito
            setMensaje(data.message);
            // Limpiar formulario
            setIdInstrumento('');
            setIdPersonal('');
            setFechaPrevista('');

        } catch (err) {
            // Captura el error para mostrarlo
            setError(err.message);
        }
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h3>Registrar Nuevo Préstamo</h3>
            
            <form onSubmit={handleSubmit}>
                <div>
                    <label>ID del Instrumento:</label>
                    <input 
                        type="number" 
                        value={idInstrumento}
                        onChange={(e) => setIdInstrumento(e.target.value)}
                        required 
                    />
                </div>
                <div>
                    <label>ID del Personal:</label>
                    <input 
                        type="number" 
                        value={idPersonal}
                        onChange={(e) => setIdPersonal(e.target.value)}
                        required 
                    />
                </div>
                <div>
                    <label>Fecha Devolución Prevista:</label>
                    <input 
                        type="date" 
                        value={fechaPrevista}
                        onChange={(e) => setFechaPrevista(e.target.value)}
                        required 
                    />
                </div>
                <button type="submit">Registrar Préstamo</button>
            </form>

            {/* Muestra mensajes de éxito o error */}
            {mensaje && <p style={{ color: 'green', marginTop: '10px' }}>{mensaje}</p>}
            {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
        </div>
    );
}

export default RegistrarPrestamo;