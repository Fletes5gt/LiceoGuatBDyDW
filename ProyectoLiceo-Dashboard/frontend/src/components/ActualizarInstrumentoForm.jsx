import React, { useState } from 'react';

// Recibe el ID del instrumento a editar
function ActualizarInstrumentoForm({ instrumentoId }) {
    // Nota: Un formulario real debería cargar primero los datos existentes.
    // Este es un ejemplo simple donde solo llenas lo que quieres cambiar.
    const [formData, setFormData] = useState({
        nombre: '',
        marca: '',
        modelo: '',
        estado: '',
    });
    const [mensaje, setMensaje] = useState(null);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje(null);
        setError(null);

        // Filtra los campos: solo envía los que no están vacíos
        const datosAEnviar = {};
        Object.keys(formData).forEach(key => {
            if (formData[key]) {
                datosAEnviar[key] = formData[key];
            }
        });

        try {
            // Llama al endpoint 4
            // --- CORRECCIÓN AQUÍ ---
            const response = await fetch(`http://localhost:4000/api/instrumentos/${instrumentoId}`, {
            // --- FIN DE CORRECCIÓN ---
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datosAEnviar),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Error al actualizar');
            }
            setMensaje(data.message);
            // Limpia el formulario después de actualizar
            setFormData({ nombre: '', marca: '', modelo: '', estado: '' });

        } catch (err) {
            setError(err.message);
        }
    };
    
    // Si no hay ID, no muestra nada
    if (!instrumentoId) {
        return null;
    }

    return (
        <div>
            <h3>Actualizar Instrumento (ID: {instrumentoId})</h3>
            <p>Deja en blanco los campos que no deseas cambiar.</p>
            <form onSubmit={handleSubmit}>
                <input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nuevo nombre" />
                <input name="marca" value={formData.marca} onChange={handleChange} placeholder="Nueva marca" />
                <input name="modelo" value={formData.modelo} onChange={handleChange} placeholder="Nuevo modelo" />
                <select name="estado" value={formData.estado} onChange={handleChange}>
                    <option value="">-- Sin cambiar estado --</option>
                    <option value="Disponible">Disponible</option>
                    <option value="En uso">En uso</option>
                    <option value="En mantenimiento">En mantenimiento</option>
                    <option value="En reparación">En reparación</option>
                </select>
                <button type="submit">Actualizar</button>
            </form>
            {mensaje && <p style={{ color: 'green' }}>{mensaje}</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}
        </div>
    );
}

export default ActualizarInstrumentoForm;