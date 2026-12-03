import { useEffect, useState } from 'react';
import { request } from './api/client.js';
import { useAuth } from './auth/AuthContext.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import InventoryPage from './pages/InventoryPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import PaymentsPage from './pages/PaymentsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

const ROLE_LABELS = {
  ADMINISTRADOR: 'Administrador',
  GERENTE: 'Gerente',
  CONTADOR: 'Contador',
  COMPRAS: 'Compras',
  VENDEDOR: 'Vendedor',
};

const SECTIONS = [
  { name: 'Catálogo' },
  { name: 'Pedidos' },
  { name: 'Inventario' },
  { name: 'Pagos' },
  { name: 'Reportes' },
  { name: 'Configuración', roles: ['ADMINISTRADOR'] },
];

function Shell() {
  const { user, logout } = useAuth();
  const sections = SECTIONS.filter((item) => !item.roles || item.roles.includes(user.role));
  const [section, setSection] = useState(sections[0].name);
  const [apiStatus, setApiStatus] = useState('comprobando');

  useEffect(() => {
    request('/health')
      .then(() => setApiStatus('conectada'))
      .catch(() => setApiStatus('sin conexión'));
  }, []);

  function renderSection() {
    if (section === 'Catálogo') return <CatalogPage />;
    if (section === 'Pedidos') return <OrdersPage />;
    if (section === 'Inventario') return <InventoryPage />;
    if (section === 'Pagos') return <PaymentsPage />;
    if (section === 'Reportes') return <ReportsPage />;
    if (section === 'Configuración') return <SettingsPage />;
    return null;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">TS</span>
          <div>
            <strong>TechSolutions</strong>
            <small>Plataforma para pymes</small>
          </div>
        </div>

        <nav>
          {sections.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${section === item.name ? 'active' : ''}`}
              onClick={() => setSection(item.name)}
            >
              {item.name}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
          <h1>{section}</h1>
          <div className="topbar-right">
            <span className={`api-status ${apiStatus === 'conectada' ? 'ok' : 'down'}`}>
              API {apiStatus}
            </span>
            <span className="user-chip">
              <strong>{user.fullName}</strong>
              <small>{ROLE_LABELS[user.role]}</small>
            </span>
            <button className="btn" onClick={logout}>
              Cerrar sesión
            </button>
          </div>
        </header>

        <section className="content">{renderSection()}</section>
      </main>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();
  return user ? <Shell /> : <LoginPage />;
}