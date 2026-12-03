import { useEffect, useState } from 'react';
import { request } from '../api/client.js';

const money = (value) =>
  'S/ ' + value.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request('/reports/financial')
      .then(setReport)
      .catch((e) => setError({ message: e.message, denied: e.status === 403 }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="panel">Cargando reporte...</div>;
  }

  if (error) {
    return (
      <div className={`panel ${error.denied ? 'denied' : 'error'}`}>
        {error.denied && <strong>Acceso denegado</strong>}
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="stats">
        <div className="stat">
          <span>Valor del inventario (precio base)</span>
          <strong>{money(report.inventoryValueAtBasePrice)}</strong>
        </div>
        <div className="stat">
          <span>Valor con los precios actuales</span>
          <strong>{money(report.inventoryValueAtCurrentPrice)}</strong>
        </div>
        <div className="stat">
          <span>Unidades en stock</span>
          <strong>{report.totalUnits}</strong>
        </div>
        <div className="stat">
          <span>Productos con stock bajo</span>
          <strong>{report.lowStockProducts}</strong>
        </div>
      </div>

      <div className="panel">
        <h2 className="section-title">Valorización por categoría</h2>
        <p className="muted">
          Estrategia de precios: {report.pricingStrategy} · Generado:{' '}
          {new Date(report.generatedAt).toLocaleString('es-PE')}
        </p>
        <table className="table">
          <thead>
            <tr>
              <th>Categoría</th>
              <th>Productos</th>
              <th>Unidades</th>
              <th>Valor</th>
            </tr>
          </thead>
          <tbody>
            {report.categories.map((line) => (
              <tr key={line.category}>
                <td>{line.category}</td>
                <td>{line.products}</td>
                <td>{line.units}</td>
                <td>{money(line.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}