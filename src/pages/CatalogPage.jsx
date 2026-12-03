import { useEffect, useState } from 'react';
import { request } from '../api/client.js';

const PAGE_SIZE = 5;

export default function CatalogPage() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/products/categories')
      .then(setCategories)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ page, size: PAGE_SIZE });
      if (search.trim()) params.set('search', search.trim());
      if (category) params.set('category', category);

      setLoading(true);
      request(`/products?${params}`)
        .then((result) => {
          setData(result);
          setError('');
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 300);

    return () => clearTimeout(timer);
  }, [search, category, page]);

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleCategory(value) {
    setCategory(value);
    setPage(1);
  }

  return (
    <div className="panel">
      <div className="filters">
        <input
          type="search"
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => handleCategory(e.target.value)}>
          <option value="">Todas las categorías</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        {data && <span className="strategy-tag">Precios: {data.pricingStrategy}</span>}
      </div>

      {error && <p className="error-text">{error}</p>}

      {!data ? (
        <p className="empty">{loading ? 'Cargando productos...' : ''}</p>
      ) : data.items.length === 0 ? (
        <p className="empty">No se encontraron productos.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Mínimo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>
                  <strong>S/ {p.finalPrice.toFixed(2)}</strong>
                  {p.finalPrice !== p.price && (
                    <small className="old-price">S/ {p.price.toFixed(2)}</small>
                  )}
                </td>
                <td>{p.stock}</td>
                <td>{p.minStock}</td>
                <td>
                  <span className={`badge ${p.lowStock ? 'low' : 'ok'}`}>
                    {p.lowStock ? 'Stock bajo' : 'Disponible'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {data && data.totalPages > 0 && (
        <div className="pagination">
          <span>
            Página {data.page} de {data.totalPages} · {data.totalItems} productos
          </span>
          <div>
            <button className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Anterior
            </button>
            <button
              className="btn"
              disabled={page >= data.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}