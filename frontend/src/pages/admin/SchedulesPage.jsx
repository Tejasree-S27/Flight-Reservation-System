import { useEffect, useState } from 'react';
import { scheduleApi, flightApi, routeApi } from '../../api/client';
import Modal from '../../components/Modal';
import { LoadingSpinner, EmptyState, ErrorMessage } from '../../components/ui';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { MdSchedule } from 'react-icons/md';
import toast from 'react-hot-toast';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EMPTY = { flightId: '', routeId: '', travelDuration: '', availableDays: [], departureTime: '' };

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState([]);
  const [flights, setFlights]     = useState([]);
  const [routes, setRoutes]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [edit, setEdit]           = useState(null);
  const [form, setForm]           = useState(EMPTY);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([scheduleApi.getAll(), flightApi.getAll(), routeApi.getAll()])
      .then(([s, f, r]) => {
        setSchedules(s.data.data ?? []);
        setFlights(f.data.data ?? []);
        setRoutes(r.data.data ?? []);
      }).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const openAdd = () => {
    setEdit(null);
    setForm({ ...EMPTY, availableDays: [] });
    setError(''); setModal(true);
  };
  const openEdit = s => {
    setEdit(s);
    setForm({
      flightId: s.flightId, routeId: s.routeId,
      travelDuration: s.travelDuration,
      availableDays: s.availableDays.split(',').map(d => d.trim()),
      departureTime: s.departureTime,
    });
    setError(''); setModal(true);
  };

  const toggleDay = day => setForm(f => ({
    ...f,
    availableDays: f.availableDays.includes(day)
      ? f.availableDays.filter(d => d !== day)
      : [...f.availableDays, day],
  }));

  const handleSave = async e => {
    e.preventDefault();
    setError('');
    if (form.availableDays.length === 0) { setError('Select at least one day'); return; }
    const payload = {
      ...form,
      travelDuration: +form.travelDuration,
      availableDays: form.availableDays.join(','),
    };
    setSaving(true);
    try {
      if (edit) {
        await scheduleApi.update(edit.scheduleId, payload);
        toast.success('Schedule updated');
      } else {
        await scheduleApi.create(payload);
        toast.success('Schedule added');
      }
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, label) => {
    if (!confirm(`Delete schedule "${label}"?`)) return;
    try { await scheduleApi.remove(id); toast.success('Schedule deleted'); load(); }
    catch { toast.error('Failed to delete schedule'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1>Schedules</h1>
        <button className="btn-primary" onClick={openAdd}><FiPlus /> Add Schedule</button>
      </div>

      <div className="card">
        {loading ? <LoadingSpinner /> : schedules.length === 0 ? (
          <EmptyState icon={MdSchedule} title="No schedules yet" message="Create flights and routes first, then add schedules." />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr>
                <th>Schedule ID</th><th>Flight</th><th>Route</th>
                <th>Departure</th><th>Duration (hrs)</th><th>Days</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {schedules.map(s => (
                  <tr key={s.scheduleId}>
                    <td><span className="badge-blue">{s.scheduleId}</span></td>
                    <td className="font-medium">{s.flightName}</td>
                    <td>{s.source} → {s.destination}</td>
                    <td>{s.departureTime}</td>
                    <td>{s.travelDuration}h</td>
                    <td>
                      <span className="text-xs text-slate-500">{s.availableDays}</span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn-ghost text-brand-600" onClick={() => openEdit(s)}>
                          <FiEdit2 size={14}/> Edit
                        </button>
                        <button className="btn-ghost text-red-600"
                          onClick={() => handleDelete(s.scheduleId, `${s.source}→${s.destination}`)}>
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

      <Modal open={modal} onClose={() => setModal(false)} title={edit ? 'Edit Schedule' : 'Add Schedule'} size="lg">
        <ErrorMessage message={error} />
        <form onSubmit={handleSave} className="space-y-4 mt-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Flight</label>
              <select className="input" value={form.flightId}
                onChange={e => setForm(f => ({ ...f, flightId: e.target.value }))} required>
                <option value="">Select flight</option>
                {flights.map(f => <option key={f.flightId} value={f.flightId}>{f.flightName} ({f.flightId})</option>)}
              </select>
            </div>
            <div>
              <label className="label">Route</label>
              <select className="input" value={form.routeId}
                onChange={e => setForm(f => ({ ...f, routeId: e.target.value }))} required>
                <option value="">Select route</option>
                {routes.map(r => <option key={r.routeId} value={r.routeId}>{r.source} → {r.destination}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Departure Time (HH:MM)</label>
              <input className="input" type="time" value={form.departureTime}
                onChange={e => setForm(f => ({ ...f, departureTime: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Travel Duration (hours)</label>
              <input className="input" type="number" min={1} value={form.travelDuration}
                onChange={e => setForm(f => ({ ...f, travelDuration: e.target.value }))} required />
            </div>
          </div>

          <div>
            <label className="label">Available Days</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {DAYS.map(d => (
                <button key={d} type="button"
                  onClick={() => toggleDay(d)}
                  className={`px-3 py-1.5 text-sm rounded-lg border font-medium transition-colors ${
                    form.availableDays.includes(d)
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-brand-400'
                  }`}
                >{d}</button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : edit ? 'Update' : 'Add Schedule'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
