import { useEffect, useState } from 'react';
import { routeApi } from '../../api/client';
import Modal from '../../components/Modal';
import { LoadingSpinner, EmptyState, ErrorMessage } from '../../components/ui';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { MdRoute } from 'react-icons/md';
import toast from 'react-hot-toast';

const EMPTY = { source: '', destination: '', distance: '', fare: '' };

export default function RoutesPage() {
  const [routes, setRoutes]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]     = useState(false);
  const [edit, setEdit]       = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  const load = () => {
    setLoading(true);
    routeApi.getAll().then(r => setRoutes(r.data.data ?? [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openAdd  = () => { setEdit(null); setForm(EMPTY); setError(''); setModal(true); };
  const openEdit = r  => { setEdit(r); setForm({ source: r.source, destination: r.destination, distance: r.distance, fare: r.fare }); setError(''); setModal(true); };

  const handleSave = async e => {
    e.preventDefault();
    setError('');
    const payload = { ...form, distance: +form.distance, fare: +form.fare };
    setSaving(true);
    try {
      if (edit) {
        await routeApi.update(edit.routeId, payload);
        toast.success('Route updated');
      } else {
        await routeApi.create(payload);
        toast.success('Route added');
      }
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, label) => {
    if (!confirm(`Delete route "${label}"?`)) return;
    try { await routeApi.remove(id); toast.success('Route deleted'); load(); }
    catch { toast.error('Failed to delete route'); }
  };

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1>Routes</h1>
        <button className="btn-primary" onClick={openAdd}><FiPlus /> Add Route</button>
      </div>

      <div className="card">
        {loading ? <LoadingSpinner /> : routes.length === 0 ? (
          <EmptyState icon={MdRoute} title="No routes yet" message="Add your first route to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr>
                <th>Route ID</th><th>Source</th><th>Destination</th>
                <th>Distance (km)</th><th>Fare/km (₹)</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {routes.map(r => (
                  <tr key={r.routeId}>
                    <td><span className="badge-blue">{r.routeId}</span></td>
                    <td className="font-medium">{r.source}</td>
                    <td className="font-medium">{r.destination}</td>
                    <td>{r.distance.toLocaleString()}</td>
                    <td>₹{r.fare}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn-ghost text-brand-600" onClick={() => openEdit(r)}>
                          <FiEdit2 size={14}/> Edit
                        </button>
                        <button className="btn-ghost text-red-600"
                          onClick={() => handleDelete(r.routeId, `${r.source} → ${r.destination}`)}>
                          <FiTrash2 size={14}/> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={edit ? 'Edit Route' : 'Add Route'}>
        <ErrorMessage message={error} />
        <form onSubmit={handleSave} className="space-y-4 mt-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Source City</label>
              <input className="input" name="source" value={form.source} onChange={set} placeholder="Mumbai" required />
            </div>
            <div>
              <label className="label">Destination City</label>
              <input className="input" name="destination" value={form.destination} onChange={set} placeholder="Delhi" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Distance (km)</label>
              <input className="input" name="distance" type="number" step="0.01" min="1"
                value={form.distance} onChange={set} required />
            </div>
            <div>
              <label className="label">Fare per km (₹)</label>
              <input className="input" name="fare" type="number" step="0.01" min="0.01"
                value={form.fare} onChange={set} required />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : edit ? 'Update' : 'Add Route'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
