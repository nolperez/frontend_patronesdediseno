import { useCallback, useEffect, useState } from 'react';
import { request } from '../api/client.js';
import { useAuth } from '../auth/AuthContext.jsx';

const MANAGER_ROLES = ['ADMINISTRADOR', 'GERENTE', 'VENDEDOR'];
const STATUS_LABELS = { CREATED: 'Creado', PROCESSED: 'Procesado', CANCELLED: 'Cancelado' };
const STATUS_CLASSES = { CREATED: 'pending', PROCESSED: 'ok', CANCELLED: 'low' };

const money = (value) => 'S/ ' + value.toFixed(2);
const time = (value) => new Date(value).toLocaleString('es-PE');

function NewOrderForm({ products, onCreated, onError }) {
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [cart, setCart] = useState([]);
  const [busy, setBusy] = useState(false);

  const selectedProductId = productId || (products[0] ? String(products[0].id) : '');
  const nameOf = (id) => products.find((p) => p.id === id)?.name ?? `Producto ${id}`;

  function addLine() {
    const amount = Number(quantity);
    if (!selectedProductId || !Number.isInteger(amount) || amount <= 0) {
      onError('Indica una cantidad válida (número entero mayor a cero).');
      return;
    }
    onError('');
    const id = Number(selectedProductId);
    setCart((lines) => {
      const existing = lines.find((line) => line.productId === id);
      if (existing) {
        return lines.map((line) =>
          line.productId === id ? { ...line, quantity: line.quantity + amount } : line
        );
      }
      return [...lines, { productId: id, quantity: amount }];
    });
  }

  function removeLine(id) {
    setCart((lines) => lines.filter((line) => line.productId !== id));
  }

  async function createOrder() {
    setBusy(true);
    onError('');
    try {
      const created = await request('/orders', {
        method: 'POST',
        body: JSON.stringify({ items: cart }),
      });
      setCart([]);
      onCreated(created);
    } catch (e) {
      onError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h2 className="section-title">Nuevo pedido</h2>

      <div className="inline-form">
        <select value={selectedProductId} onChange={(e) => setProductId(e.target.value)}>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} (stock {product.stock})
            </option>
          ))}
        </select>
        <input
          className="number-input"
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
        <button className="btn" type="button" onClick={addLine}>
          Agregar
        </button>
      </div>

      {cart.length === 0 ? (
        <p className="muted">Agrega productos para armar el pedido.</p>
      ) : (
        <div className="cart">
          {cart.map((line) => (
            <div key={line.productId} className="cart-line">
              <span>
                {line.quantity} × {nameOf(line.productId)}
              </span>
              <button className="btn" type="button" onClick={() => removeLine(line.productId)}>
                Quitar
              </button>
            </div>
          ))}
          <button className="btn btn-primary" disabled={busy} onClick={createOrder}>
            Crear pedido
          </button>
        </div>
      )}
    </div>
  );
}

function OrderDetail({ order, canManage, gateways, onChanged, onError }) {
  const [discount, setDiscount] = useState('10');
  const [gateway, setGateway] = useState('');
  const [payer, setPayer] = useState('');
  const [busy, setBusy] = useState(false);

  const open = order.status === 'CREATED';
  const selectedGateway = gateway || gateways[0]?.code || '';
  const isPayPal = selectedGateway === 'PAYPAL';

  async function act(path, body) {
    setBusy(true);
    onError('');
    try {
      const updated = await request(`/orders/${order.id}${path}`, {
        method: 'POST',
        body: JSON.stringify(body ?? {}),
      });
      onChanged(updated);
    } catch (e) {
      onError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <div className="row-between">
        <h2 className="section-title">Pedido #{order.id}</h2>
        <span className={`badge ${STATUS_CLASSES[order.status]}`}>{STATUS_LABELS[order.status]}</span>
      </div>
      <p className="muted">
        Creado por {order.createdBy} · {time(order.createdAt)}
      </p>

      <table className="table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cant.</th>
            <th>Precio</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.productId}>
              <td>{item.productName}</td>
              <td>{item.quantity}</td>
              <td>{money(item.unitPrice)}</td>
              <td>{money(item.unitPrice * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="totals">
        <div>
          <span>Subtotal</span>
          <span>{money(order.subtotal)}</span>
        </div>
        <div>
          <span>Descuento ({order.discountPercent}%)</span>
          <span>- {money(order.subtotal - order.total)}</span>
        </div>
        <div className="grand">
          <span>Total</span>
          <span>{money(order.total)}</span>
        </div>
      </div>

      {order.status === 'PROCESSED' && (
        <p className="muted">
          Pagado con {order.paymentGateway} · Operación {order.transactionId}
        </p>
      )}

      {canManage && (
        <div className="actions">
          {open && (
            <>
              <div className="inline-form">
                <input
                  className="number-input"
                  type="number"
                  min="0"
                  max="100"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
                <button
                  className="btn"
                  disabled={busy || discount === ''}
                  onClick={() => act('/discount', { percent: Number(discount) })}
                >
                  Aplicar descuento (%)
                </button>
              </div>

              {gateways.length === 0 ? (
                <p className="muted">No hay pasarelas de pago habilitadas.</p>
              ) : (
                <div className="inline-form">
                  <select value={selectedGateway} onChange={(e) => setGateway(e.target.value)}>
                    {gateways.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder={isPayPal ? 'Correo del cliente' : 'Celular del cliente'}
                    value={payer}
                    onChange={(e) => setPayer(e.target.value)}
                  />
                  <button
                    className="btn btn-primary"
                    disabled={busy || !payer.trim()}
                    onClick={() => act('/process', { gateway: selectedGateway, payer: payer.trim() })}
                  >
                    Procesar y pagar
                  </button>
                </div>
              )}

              <button className="btn" disabled={busy} onClick={() => act('/cancel')}>
                Cancelar pedido
              </button>
            </>
          )}

          <button className="btn" disabled={busy || !order.canUndo} onClick={() => act('/undo')}>
            Deshacer última acción
          </button>
        </div>
      )}

      <h3 className="subtitle">Historial</h3>
      {[...order.history].reverse().map((entry, index) => (
        <div
          key={`${entry.performedAt}-${index}`}
          className={`history-entry ${entry.type === 'UNDONE' ? 'undone' : ''}`}
        >
          <strong>
            {entry.type === 'UNDONE' ? 'Deshecho: ' : ''}
            {entry.description}
          </strong>
          <small>
            {entry.performedBy} · {time(entry.performedAt)}
          </small>
        </div>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const { user } = useAuth();
  const canManage = MANAGER_ROLES.includes(user.role);

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [gateways, setGateways] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');

  const loadOrders = useCallback(() => {
    request('/orders')
      .then(setOrders)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    loadOrders();
    request('/inventory')
      .then(setProducts)
      .catch(() => {});
    request('/payments/gateways')
      .then((list) => setGateways(list.filter((gateway) => gateway.enabled)))
      .catch(() => {});
  }, [loadOrders]);

  function handleChanged(updated) {
    setOrders((list) => list.map((order) => (order.id === updated.id ? updated : order)));
  }

  function handleCreated(created) {
    setOrders((list) => [created, ...list]);
    setSelectedId(created.id);
  }

  const selected = orders.find((order) => order.id === selectedId) ?? null;

  return (
    <div className="stack">
      {error && <div className="panel error">{error}</div>}

      <div className="orders-layout">
        <div className="stack">
          {canManage && <NewOrderForm products={products} onCreated={handleCreated} onError={setError} />}

          <div className="panel">
            <h2 className="section-title">Pedidos</h2>
            {orders.length === 0 ? (
              <p className="empty">Aún no hay pedidos.</p>
            ) : (
              orders.map((order) => (
                <button
                  key={order.id}
                  className={`order-row ${order.id === selectedId ? 'selected' : ''}`}
                  onClick={() => setSelectedId(order.id)}
                >
                  <span>
                    <strong>#{order.id}</strong> · {time(order.createdAt)}
                  </span>
                  <span>
                    <span className={`badge ${STATUS_CLASSES[order.status]}`}>
                      {STATUS_LABELS[order.status]}
                    </span>{' '}
                    <strong>{money(order.total)}</strong>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {selected ? (
          <OrderDetail
            key={selected.id}
            order={selected}
            canManage={canManage}
            gateways={gateways}
            onChanged={handleChanged}
            onError={setError}
          />
        ) : (
          <div className="panel empty">Selecciona un pedido para ver su detalle.</div>
        )}
      </div>
    </div>
  );
}