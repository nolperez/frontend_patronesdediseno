import { useEffect, useState } from 'react';
import { request } from '../api/client.js';

function PricingSettings() {
  const [config, setConfig] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    request('/pricing')
      .then(setConfig)
      .catch((e) => setError(e.message));
  }, []);

  async function selectStrategy(code) {
    setSaving(true);
    setError('');
    try {
      const updated = await request('/pricing', {
        method: 'PUT',
        body: JSON.stringify({ strategy: code }),
      });
      setConfig(updated);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (!config) {
    return <div className="panel">{error || 'Cargando configuración...'}</div>;
  }

  return (
    <div className="panel">
      <h2 className="section-title">Estrategia de precios</h2>
      <p className="muted">
        Define cómo se calcula el precio final de todos los productos del catálogo.
      </p>

      {error && <p className="error-text">{error}</p>}

      <div className="option-list">
        {config.available.map((strategy) => {
          const selected = config.current.code === strategy.code;
          return (
            <label key={strategy.code} className={`option ${selected ? 'selected' : ''}`}>
              <input
                type="radio"
                name="pricing"
                checked={selected}
                disabled={saving}
                onChange={() => selectStrategy(strategy.code)}
              />
              <div>
                <strong>{strategy.label}</strong>
                <span>{strategy.description}</span>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

function GatewaySettings() {
  const [gateways, setGateways] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    request('/payments/gateways')
      .then(setGateways)
      .catch((e) => setError(e.message));
  }, []);

  async function toggle(gateway) {
    setSaving(true);
    setError('');
    try {
      const updated = await request(`/payments/gateways/${gateway.code}`, {
        method: 'PUT',
        body: JSON.stringify({ enabled: !gateway.enabled }),
      });
      setGateways((list) => list.map((item) => (item.code === updated.code ? updated : item)));
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="panel">
      <h2 className="section-title">Pasarelas de pago</h2>
      <p className="muted">Habilita o deshabilita las pasarelas que aceptará la plataforma.</p>

      {error && <p className="error-text">{error}</p>}

      <div className="option-list">
        {gateways.map((gateway) => (
          <label key={gateway.code} className={`option ${gateway.enabled ? 'selected' : ''}`}>
            <input
              type="checkbox"
              checked={gateway.enabled}
              disabled={saving}
              onChange={() => toggle(gateway)}
            />
            <div>
              <strong>{gateway.label}</strong>
              <span>{gateway.enabled ? 'Habilitada' : 'Deshabilitada'}</span>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="stack">
      <PricingSettings />
      <GatewaySettings />
    </div>
  );
}