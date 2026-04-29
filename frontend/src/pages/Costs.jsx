import { useState, useEffect } from 'react';
import { costsApi } from '../services/api';
import { Plus, Pencil, Trash2, X, DollarSign } from 'lucide-react';

function formatMoney(n) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(n);
}

const categories = [
  { value: 'operativo', label: 'Operativo (luz, alquiler, etc.)' },
  { value: 'producto', label: 'Producto (compra de stock)' },
  { value: 'transporte', label: 'Transporte' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'otro', label: 'Otro' },
];

const emptyForm = { description: '', amount: '', category: 'operativo', date: new Date().toISOString().split('T')[0] };

export default function Costs() {
  const [costs, setCosts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadCosts() {
    try {
      const data = await costsApi.getAll();
      setCosts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCosts(); }, []);

  function openCreate() {
    setForm(emptyForm);
    setEditing(null);
    setError('');
    setShowForm(true);
  }

  function openEdit(c) {
    setForm({ description: c.description, amount: String(c.amount), category: c.category, date: c.date });
    setEditing(c.id);
    setError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const data = {
      description: form.description.trim(),
      amount: parseFloat(form.amount),
      category: form.category,
      date: form.date,
    };
    if (!data.description || !data.amount) {
      setError('Descripción y monto son obligatorios');
      return;
    }
    try {
      if (editing) {
        await costsApi.update(editing, data);
      } else {
        await costsApi.create(data);
      }
      setShowForm(false);
      loadCosts();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar este costo?')) return;
    try {
      await costsApi.delete(id);
      loadCosts();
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

  const totalCosts = costs.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Costos</h2>
          <p className="text-gray-500 mt-1">
            {costs.length} registros — Total: {formatMoney(totalCosts)}
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Nuevo Costo
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{editing ? 'Editar Costo' : 'Nuevo Costo'}</h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Descripción *</label>
              <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Ej: Pago de luz mes de enero" />
            </div>
            <div>
              <label className="label">Monto *</label>
              <input type="number" step="0.01" min="0" className="input" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </div>
            <div>
              <label className="label">Categoría</label>
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Fecha</label>
              <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" className="btn-primary">{editing ? 'Guardar Cambios' : 'Registrar Costo'}</button>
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
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Descripción</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 hidden sm:table-cell">Categoría</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Monto</th>
              <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {costs.map((c) => (
              <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4 text-sm">{c.date}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <DollarSign size={16} className="text-gray-400" />
                    <span className="font-medium">{c.description}</span>
                  </div>
                </td>
                <td className="py-3 px-4 hidden sm:table-cell">
                  <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 capitalize">
                    {c.category}
                  </span>
                </td>
                <td className="py-3 px-4 text-right font-medium text-red-600">{formatMoney(c.amount)}</td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => handleDelete(c.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {costs.length === 0 && (
              <tr>
                <td colSpan="5" className="py-12 text-center text-gray-400">
                  No hay costos registrados. ¡Registra el primero!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
