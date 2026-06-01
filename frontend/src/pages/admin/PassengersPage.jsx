import { useEffect, useState } from 'react';
import { passengerApi, flightApi } from '../../api/client';
import { LoadingSpinner, EmptyState, ErrorMessage } from '../../components/ui';
import { MdPeople, MdSearch } from 'react-icons/md';

export default function PassengersPage() {
  const [flights, setFlights]     = useState([]);
  const [flightId, setFlightId]   = useState('');
  const [date, setDate]           = useState('');
  const [passengers, setPass]     = useState([]);
  const [loading, setLoading]     = useState(false);
  const [searched, setSearched]   = useState(false);
  const [error, setError]         = useState('');

  useEffect(() => {
    flightApi.getAll().then(r => setFlights(r.data.data ?? []));
  }, []);

  const handleSearch = async e => {
    e.preventDefault();
    if (!flightId || !date) return;
    setError(''); setLoading(true); setSearched(true);
    try {
      const res = await passengerApi.getByFlight(flightId, date);
      setPass(res.data.data ?? []);
    } catch (err) {
      setError('Failed to load passenger data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="mb-6">Passenger Details</h1>

      {/* Search filter */}
      <div className="card card-body mb-6 max-w-xl">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="label">Flight</label>
            <select className="input" value={flightId} onChange={e => setFlightId(e.target.value)} required>
              <option value="">Select flight</option>
              {flights.map(f => (
                <option key={f.flightId} value={f.flightId}>{f.flightName} ({f.flightId})</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="label">Journey Date</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary">
              <MdSearch size={16} /> Search
            </button>
          </div>
        </form>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner text="Fetching passenger list…" />
      ) : searched && passengers.length === 0 ? (
        <EmptyState icon={MdPeople} title="No passengers found"
          message="No confirmed bookings for this flight on the selected date." />
      ) : passengers.length > 0 ? (
        <div className="card">
          <div className="card-header">
            <h3>Passenger List</h3>
            <span className="text-sm text-slate-500">{passengers.length} passenger(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr>
                <th>Reservation ID</th><th>Passenger Name</th><th>Gender</th>
                <th>Age</th><th>Seat No.</th><th>Booking Date</th><th>Journey Date</th>
              </tr></thead>
              <tbody>
                {passengers.map((p, i) => (
                  <tr key={i}>
                    <td><span className="badge-blue">{p.reservationId}</span></td>
                    <td className="font-medium text-slate-800">{p.passengerName}</td>
                    <td>{p.gender}</td>
                    <td>{p.age}</td>
                    <td>{p.seatNo}</td>
                    <td>{p.bookingDate}</td>
                    <td>{p.journeyDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
