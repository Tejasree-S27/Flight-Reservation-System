import { useEffect, useState } from 'react';
import { flightApi } from '../../api/client';
import Modal from '../../components/Modal';
import { LoadingSpinner, EmptyState, ErrorMessage } from '../../components/ui';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { MdFlight } from 'react-icons/md';
import toast from 'react-hot-toast';

const EMPTY_FORM = { flightName: '', seatingCapacity: '', reservationCapacity: '' };

export default function FlightsPage() {
  const [flights, setFlights]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modalOpen, setModal]   = useState(false);
  const [editItem, setEdit]     = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');

  const load = () => {
    setLoading(true);
    flightApi.getAll()
      .then(r => setFlights(r.data.data ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openAdd  = () => { setEdit(null); setForm(EMPTY_FORM); setError(''); setModal(true); };
  const openEdit = (f) => { setEdit(f); setForm({ flightName: f.flightName, seatingCapacity: f.seatingCapacity, reservationCapacity: f.reservationCapacity }); setError(''); setModal(true); };

  const handleSave = async e => {
    e.preventDefault();
    setError('');
    const payload = { ...form, seatingCapacity: +form.seatingCapacity, reservationCapacity: +form.reservationCapacity };
    if (payload.reservationCapacity > payload.seatingCapacity) {
      setError('Reservation capacity cannot exceed seating capacity'); return;
    }
    setSaving(true);
    try {
      if (editItem) {
        await flightApi.update(editItem.flightId, payload);
        toast.success('Flight updated');
      } else {
        await flightApi.create(payload);
        toast.success('Flight added');
      }
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete flight "${name}"? This will also remove associated schedules.`)) return;
    try {
      await flightApi.remove(id);
      toast.success('Flight deleted');
      load();
    } catch {
      toast.error('Failed to delete flight');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1>Flights</h1>
        <button className="btn-primary" onClick={openAdd}>
          <FiPlus /> Add Flight
        </button>
      </div>

      <div className="card">
        {loading ? (
          <LoadingSpinner />
        ) : flights.length === 0 ? (
          <EmptyState icon={MdFlight} title="No flights yet" message="Click 'Add Flight' to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Flight ID</th>
                  <th>Flight Name</th>
                  <th>Seating Capacity</th>
                  <th>Reservation Capacity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {flights.map(f => (
                  <tr key={f.flightId}>
                    <td><span className="badge-blue">{f.flightId}</span></td>
                    <td className="font-medium text-slate-800">{f.flightName}</td>
                    <td>{f.seatingCapacity}</td>
                    <td>{f.reservationCapacity}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn-ghost text-brand-600" onClick={() => openEdit(f)}>
                          <FiEdit2 size={14} /> Edit
                        </button>
                        <button className="btn-ghost text-red-600" onClick={() => handleDelete(f.flightId, f.flightName)}>
                          <FiTrash2 size={14} /> Delete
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

      {/* Add / Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModal(false)} title={editItem ? 'Edit Flight' : 'Add Flight'}>
        <ErrorMessage message={error} />
        <form onSubmit={handleSave} className="space-y-4 mt-3">
          <div>
            <label className="label">Flight Name</label>
            <input className="input" value={form.flightName}
              onChange={e => setForm(f => ({ ...f, flightName: e.target.value }))}
              placeholder="e.g. Air India 101" maxLength={15} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Seating Capacity</label>
              <input className="input" type="number" min={1} value={form.seatingCapacity}
                onChange={e => setForm(f => ({ ...f, seatingCapacity: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Reservation Capacity</label>
              <input className="input" type="number" min={1} value={form.reservationCapacity}
                onChange={e => setForm(f => ({ ...f, reservationCapacity: e.target.value }))} required />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editItem ? 'Update' : 'Add Flight'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
