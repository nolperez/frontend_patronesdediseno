import { useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';

const DEMO_USERS = [
  { username: 'admin', password: 'admin123', role: 'Administrador' },
  { username: 'gerente', password: 'gerente123', role: 'Gerente' },
  { username: 'contador', password: 'contador123', role: 'Contador' },
  { username: 'compras', password: 'compras123', role: 'Compras' },
  { username: 'vendedor', password: 'vendedor123', role: 'Vendedor' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(username.trim(), password);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand">
          <span className="brand-icon">TS</span>
          <div>
            <strong>TechSolutions</strong>
            <small>Plataforma para pymes</small>
          </div>
        </div>

        <form className="form login-form" onSubmit={handleSubmit}>
          <label>
            Usuario
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={loading || !username || !password}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <div className="demo-users">
          <p className="muted">Usuarios de demostración (pulsa uno para rellenar):</p>
          {DEMO_USERS.map((demo) => (
            <button
              key={demo.username}
              type="button"
              className="demo-user"
              onClick={() => {
                setUsername(demo.username);
                setPassword(demo.password);
              }}
            >
              <strong>{demo.role}</strong>
              <span>
                {demo.username} / {demo.password}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}