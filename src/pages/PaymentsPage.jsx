import { useEffect, useState } from 'react';
import { request } from '../api/client.js';

export default function PaymentsPage() {
  const [gateways, setGateways] = useState([]);
  const [gateway, setGateway] = useState('');
  const [amount, setAmount] = useState('50.00');
  const [payer, setPayer] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    request('/payments/gateways')
      .then((list) => {
        setGateways(list);
        const first = list.find((item) => item.enabled);
        if (first) setGateway(first.code);
      })
      .catch((e) => setError(e.message));
  }, []);

  const enabledGateways = gateways.filter((item) => item.enabled);
  const isPayPal = gateway === 'PAYPAL';

  async function handleSubmit(event) {
    event.preventDefault();
    setPaying(true);
    setError('');
    setResult(null);
    try {
      const data = await request('/payments', {
        method: 'POST',
        body: JSON.stringify({ gateway, amount: Number(amount), payer: payer.trim() }),
      });
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setPaying(false);
    }
  }

  if (gateways.length > 0 && enabledGateways.length === 0) {
    return (
      <div className="panel">
        No hay pasarelas habilitadas. Actívalas en la sección <strong>Configuración</strong>.
      </div>
    );
  }

  return (
    <div className="panel">
      <h2 className="section-title">Probar un pago</h2>
      <p className="muted">Todas las pasarelas se usan igual, gracias a los adaptadores.</p>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Pasarela
          <select value={gateway} onChange={(e) => setGateway(e.target.value)}>
            {enabledGateways.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Monto (S/)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>

        <label>
          {isPayPal ? 'Correo del cliente' : 'Celular del cliente'}
          <input
            type="text"
            placeholder={isPayPal ? 'cliente@correo.com' : '987654321'}
            value={payer}
            onChange={(e) => setPayer(e.target.value)}
          />
        </label>

        <button className="btn btn-primary" type="submit" disabled={paying || !gateway}>
          {paying ? 'Procesando...' : 'Pagar'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      {result && (
        <div className={`result ${result.success ? 'ok' : 'fail'}`}>
          <strong>{result.message}</strong>
          <small>
            Pasarela: {result.gateway}
            {result.transactionId && ` · Operación: ${result.transactionId}`}
          </small>
        </div>
      )}
    </div>
  );
}