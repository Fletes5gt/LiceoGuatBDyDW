import React from 'react';

function DataTable({ data }) {
  if (!data || data.length === 0) {
    return <p>No hay datos para mostrar. Selecciona una opción.</p>;
  }

  // Obtiene los encabezados de la primera fila de datos
  const headers = Object.keys(data[0]);

  return (
    <table>
      <thead>
        <tr>
          {headers.map(header => (
            <th key={header}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => (
          <tr key={index}>
            {headers.map(header => (
              <td key={header}>
                {/* Convertimos a String para evitar errores si un valor es null o un objeto */}
                {String(row[header])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default DataTable;