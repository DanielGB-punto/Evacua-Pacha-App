import { useState, useEffect } from 'react';
import { clientsApi } from '../services/api';
import { Plus, Pencil, Trash2, X, Users } from 'lucide-react';

const emptyForm = { name: '', email: '', phone: '' };

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadClients() {
    try {
      const data = await clientsApi.getAll();
      setClients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadClients(); }, []);

  function openCreate() {
    setForm(emptyForm);
    setEditing(null);
    setError('');
    setShowForm(true);
  }

  function openEdit(c) {
    setForm({ name: c.name, email: c.email, phone: c.phone });
    setEditing(c.id);
    setError('');
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const data = { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() };
    if (!data.name) { setError('El nombre es obligatorio'); return; }
    try {
      if (editing) {
        await clientsApi.update(editing, data);
      } else {
        await clientsApi.create(data);
      }
      setShowForm(false);
      loadClients();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar este cliente?')) return;
    try {
      await clientsApi.delete(id);
      loadClients();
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Clientes</h2>
          <p className="text-gray-500 mt-1">{clients.length} clientes registrados</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Nuevo Cliente
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{editing ? 'Editar Cliente' : 'Nuevo Cliente'}</h3>
            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          </div>
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Nombre *</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label">Teléfono</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="sm:col-span-3 flex gap-3">
              <button type="submit" className="btn-primary">{editing ? 'Guardar Cambios' : 'Crear Cliente'}</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancelar</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.map((c) => (
          <div key={c.id} className="card flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Users size={20} className="text-blue-600" />
              </div>
              <div>
                <p className="font-medium">{c.name}</p>
                {c.email && <p className="text-sm text-gray-500">{c.email}</p>}
                {c.phone && <p className="text-sm text-gray-500">{c.phone}</p>}
              </div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => openEdit(c)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded">
                <Pencil size={16} />
              </button>
              <button onClick={() => handleDelete(c.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {clients.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 py-12 text-center text-gray-400">
            No hay clientes registrados. ¡Agrega el primero!
          </div>
        )}
      </div>
    </div>
  );
}
