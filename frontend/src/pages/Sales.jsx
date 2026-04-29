import { useState, useEffect } from 'react';
import { salesApi, productsApi, clientsApi } from '../services/api';
import { Plus, Trash2, X, ShoppingCart } from 'lucide-react';

function formatMoney(n) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n);
}

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ product_id: '', client_id: '', quantity: '1', unit_price: '', date: new Date().toISOString().split('T')[0] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      const [s, p, c] = await Promise.all([salesApi.getAll(), productsApi.getAll(), clientsApi.getAll()]);
      setSales(s);
      setProducts(p);
      setClients(c);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  function onProductChange(productId) {
    const p = products.find((prod) => prod.id === parseInt(productId));
    setForm({ ...form, product_id: productId, unit_price: p ? String(p.sale_price) : '' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const data = {
      product_id: parseInt(form.product_id),
      client_id: form.client_id ? parseInt(form.client_id) : null,
      quantity: parseInt(form.quantity),
      unit_price: parseFloat(form.unit_price),
      date: form.date,
    };
    if (!data.product_id || !data.quantity) {
      setError('Selecciona un producto y cantidad');
      return;
    }
    try {
      await salesApi.create(data);
      setShowForm(false);
      setForm({ product_id: '', client_id: '', quantity: '1', unit_price: '', date: new Date().toISOString().split('T')[0] });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar esta venta? El stock será restaurado.')) return;
    try {
      await salesApi.delete(id);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const totalSales = sales.reduce((sum, s) => sum + s.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Ventas</h2>
          <p className="text-gray-500 mt-1">
            {sales.length} ventas — Total: {formatMoney(totalSales)}
          </p>
        </div>
        <button onClick={() => { setShowForm(true); setError(''); }} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Nueva Venta
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Registrar Venta</h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label">Producto *</label>
              <select className="input" value={form.product_id} onChange={(e) => onProductChange(e.target.value)}>
                <option value="">Seleccionar...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Cliente (opcional)</label>
              <select className="input" value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                <option value="">Sin cliente</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Cantidad *</label>
              <input type="number" min="1" className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </div>
            <div>
              <label className="label">Precio unitario</label>
              <input type="number" step="0.01" min="0" className="input" value={form.unit_price} onChange={(e) => setForm({ ...form, unit_price: e.target.value })} />
            </div>
            <div>
              <label className="label">Fecha</label>
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            {form.product_id && form.quantity && form.unit_price && (
              <div className="flex items-end">
                <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg font-medium">
                  Total: {formatMoney(parseFloat(form.unit_price) * parseInt(form.quantity || 0))}
                </div>
              </div>
            )}
            <div className="sm:col-span-2 lg:col-span-3 flex gap-3">
              <button type="submit" className="btn-primary">Registrar Venta</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancelar</button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Fecha</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Producto</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 hidden sm:table-cell">Cliente</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Cant.</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Precio</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Total</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Acción</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4 text-sm">{s.date}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <ShoppingCart size={16} className="text-gray-400" />
                    <span className="font-medium">{s.product_name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-500 hidden sm:table-cell">{s.client_name || '—'}</td>
                <td className="py-3 px-4 text-right">{s.quantity}</td>
                <td className="py-3 px-4 text-right">{formatMoney(s.unit_price)}</td>
                <td className="py-3 px-4 text-right font-medium">{formatMoney(s.total)}</td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => handleDelete(s.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {sales.length === 0 && (
              <tr>
                <td colSpan="7" className="py-12 text-center text-gray-400">
                  No hay ventas registradas. ¡Registra la primera!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
