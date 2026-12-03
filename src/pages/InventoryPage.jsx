import { useCallback, useEffect, useState } from 'react';
import { request } from '../api/client.js';

function InventoryRow({ product, onSaved, onError }) {
  const [stock, setStock] = useState(product.stock);
  const [minStock, setMinStock] = useState(product.minStock);
  const [saving, setSaving] = useState(false);

  const invalid = stock === '' || minStock === '';
  const changed =
    !invalid && (Number(stock) !== product.stock || Number(minStock) !== product.minStock);

  async function save() {
    setSaving(true);
    onError('');
    try {
      if (Number(minStock) !== product.minStock) {
        await request(`/inventory/${product.id}/min-stock`, {
          method: 'PUT',
          body: JSON.stringify({ minStock: Number(minStock) }),
        });
      }
      if (Number(stock) !== product.stock) {
        await request(`/inventory/${product.id}/stock`, {
          method: 'PUT',
          body: JSON.stringify({ stock: Number(stock) }),
        });
      }
    } catch (e) {
      onError(e.message);
    } finally {
      setSaving(false);
      onSaved();
    }
  }

  return (
    <tr>
      <td>{product.name}</td>
      <td>
        <input
          className="number-input"
          type="number"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />
      </td>
      <td>
        <input
          className="number-input"
          type="number"
          min="0"
          value={minStock}
          onChange={(e) => setMinStock(e.target.value)}
        />
      </td>
      <td>
        <span className={`badge ${product.lowStock ? 'low' : 'ok'}`}>
          {product.lowStock ? 'Stock bajo' : 'Disponible'}
        </span>
      </td>
      <td>
        <button className="btn btn-primary" disabled={!changed || saving} onClick={save}>
          Guardar
        </button>
      </td>
    </tr>
  );
}

function NotificationsPanel({ refreshKey }) {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    let active = true;
    const load = () =>
      request('/notifications')
        .then((data) => {
          if (active) setNotifications(data);
        })
        .catch(() => {});

    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [refreshKey]);

  return (
    <div className="panel">
      <h2 className="section-title">Mis notificaciones</h2>
      <p className="muted">Las alertas de stock bajo les llegan al Gerente y a Compras.</p>

      {notifications.length === 0 ? (
        <p className="empty">Sin notificaciones.</p>
      ) : (
        notifications.map((n) => (
          <div key={n.id} className="notification">
            {n.message}
            <small>{new Date(n.createdAt).toLocaleString('es-PE')}</small>
          </div>
        ))
      )}
    </div>
  );
}

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const loadProducts = useCallback(() => {
    request('/inventory')
      .then(setProducts)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function handleSaved() {
    loadProducts();
    setRefreshKey((key) => key + 1);
  }

  return (
    <div className="two-columns">
      <div className="panel">
        {error && <p className="error-text">{error}</p>}
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Stock</th>
              <th>Mínimo</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              // La clave incluye los valores, así cada fila reinicia sus campos tras guardar.
              <InventoryRow
                key={`${product.id}-${product.stock}-${product.minStock}`}
                product={product}
                onSaved={handleSaved}
                onError={setError}
              />
            ))}
          </tbody>
        </table>
      </div>

      <NotificationsPanel refreshKey={refreshKey} />
    </div>
  );
}