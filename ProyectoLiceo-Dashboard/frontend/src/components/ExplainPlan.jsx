import React from 'react';

function ExplainPlan({ plan }) {
  if (!plan) {
    return null;
  }
  return (
    <div>
      <h3 style={{marginTop: '20px'}}>Plan de Ejecución de la Consulta:</h3>
      <pre>
        {plan}
      </pre>
    </div>
  );
}

export default ExplainPlan;