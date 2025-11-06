import React, { useState } from 'react';

// Estado inicial para el formulario
const estadoInicial = {
    nombre: '',
    tipo: '',
    numero_serie: '',
    marca: '',
    modelo: '',
    fecha_adquisicion: '',
    estado: 'Disponible', // Valor por defecto
    id_peloton: '',
    id_categoria: '',
    id_proveedor: ''
};

function AgregarInstrumento() {
    // Usamos un solo objeto para el estado del formulario
    const [formData, setFormData] = useState(estadoInicial);
    
    const [mensaje, setMensaje] = useState(null);
    const [error, setError] = useState(null);

    // Manejador genérico para todos los inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    // Manejador para los campos numéricos (IDs)
    const handleNumericChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            // Permite valor vacío o convierte a número
            [name]: value === '' ? '' : parseInt(value, 10) 
        }));
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje(null);
        setError(null);

        try {
            // Llama al endpoint en el puerto 4000
            const response = await fetch('http://localhost:4000/api/instrumentos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error al agregar el instrumento');
            }

            // Éxito
            setMensaje(`Instrumento agregado con ID: ${data.id_instrumento}`);
            // Limpiar formulario
            setFormData(estadoInicial);

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
            <h3>Agregar Nuevo Instrumento</h3>
            
            <form onSubmit={handleSubmit}>
                {/* Usamos 'name' para que coincida con las claves de 'formData' */}
                <input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre" required />
                <input name="tipo" value={formData.tipo} onChange={handleChange} placeholder="Tipo (Ej: Viento)" />
                <input name="numero_serie" value={formData.numero_serie} onChange={handleChange} placeholder="Número de Serie" required />
                <input name="marca" value={formData.marca} onChange={handleChange} placeholder="Marca" />
                <input name="modelo" value={formData.modelo} onChange={handleChange} placeholder="Modelo" />
                <div>
                    <label>Fecha Adquisición:</label>
                    <input name="fecha_adquisicion" type="date" value={formData.fecha_adquisicion} onChange={handleChange} />
                </div>
                <div>
                    <label>Estado Inicial:</label>
                    <select name="estado" value={formData.estado} onChange={handleChange}>
                        <option value="Disponible">Disponible</option>
                        <option value="En mantenimiento">En mantenimiento</option>
                        <option value="En reparación">En reparación</option>
                    </select>
                </div>
                <input name="id_peloton" type="number" value={formData.id_peloton} onChange={handleNumericChange} placeholder="ID Pelotón" />
                <input name="id_categoria" type="number" value={formData.id_categoria} onChange={handleNumericChange} placeholder="ID Categoría" />
                <input name="id_proveedor" type="number" value={formData.id_proveedor} onChange={handleNumericChange} placeholder="ID Proveedor" />
                
                <button type="submit">Agregar Instrumento</button>
            </form>

            {mensaje && <p style={{ color: 'green', marginTop: '10px' }}>{mensaje}</p>}
            {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
        </div>
    );
}

export default AgregarInstrumento;