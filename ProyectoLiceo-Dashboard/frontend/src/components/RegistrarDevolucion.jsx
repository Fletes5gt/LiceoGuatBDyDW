import React, { useState } from 'react';

function RegistrarDevolucion() {
    // Estado para los campos del formulario
    const [idPrestamo, setIdPrestamo] = useState('');
    const [condicion, setCondicion] = useState('');
    const [nuevoEstado, setNuevoEstado] = useState('Disponible'); // Valor por defecto
    
    // Estado para los mensajes de la API
    const [mensaje, setMensaje] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje(null);
        setError(null);

        const datosDevolucion = {
            id_prestamo: parseInt(idPrestamo, 10),
            condicion: condicion,
            nuevo_estado_instrumento: nuevoEstado
        };

        try {
            // Llama al endpoint en el puerto 4000
            const response = await fetch('http://localhost:4000/api/prestamos/devolver', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(datosDevolucion),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error al registrar la devolución');
            }

            // Éxito
            setMensaje(data.message);
            // Limpiar formulario
            setIdPrestamo('');
            setCondicion('');
            setNuevoEstado('Disponible');

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h3>Registrar Devolución de Instrumento</h3>
            
            <form onSubmit={handleSubmit}>
                <div>
                    <label>ID del Préstamo a devolver:</label>
                    <input 
                        type="number" 
                        value={idPrestamo}
                        onChange={(e) => setIdPrestamo(e.target.value)}
                        required 
                    />
                </div>
                <div>
                    <label>Condición de Devolución:</label>
                    <input 
                        type="text" 
                        value={condicion}
                        onChange={(e) => setCondicion(e.target.value)}
                        placeholder="Ej: Buen estado, cuerda rota"
                        required 
                    />
                </div>
                <div>
                    <label>Nuevo Estado del Instrumento:</label>
                    <select value={nuevoEstado} onChange={(e) => setNuevoEstado(e.target.value)}>
                        <option value="Disponible">Disponible</option>
                        <option value="En mantenimiento">En mantenimiento</option>
                        <option value="En reparación">En reparación</option>
                    </select>
                </div>
                <button type="submit">Registrar Devolución</button>
            </form>

            {mensaje && <p style={{ color: 'green', marginTop: '10px' }}>{mensaje}</p>}
            {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
        </div>
    );
}

export default RegistrarDevolucion;