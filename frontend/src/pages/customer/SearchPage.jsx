import { useState } from 'react';
import { scheduleApi, reservationApi } from '../../api/client';
import Modal from '../../components/Modal';
import { LoadingSpinner, EmptyState, ErrorMessage } from '../../components/ui';
import { FiSearch } from 'react-icons/fi';
import { MdFlightTakeoff, MdAirlineSeatReclineNormal } from 'react-icons/md';
import toast from 'react-hot-toast';

const TYPES_INTL = ['Economy', 'Business', 'First Class'];
const TYPES_DOM  = ['Economy', 'Business'];

const PASS_TEMPLATE = { name: '', gender: 'Male', age: '', seatNo: '' };

export default function SearchPage() {
  const [search, setSearch]       = useState({ source: '', destination: '', journeyDate: '' });
  const [results, setResults]     = useState([]);
  const [searched, setSearched]   = useState(false);
  const [loading, setLoading]     = useState(false);

  // Booking modal state
  const [selected, setSelected]   = useState(null);
  const [bookForm, setBook]       = useState({
    noOfSeats: 1, reservationType: 'Economy', creditCardNumber: '', passengers: [{ ...PASS_TEMPLATE }]
  });
  const [booking, setBooking]     = useState(false);
  const [bookError, setBookError] = useState('');

  const handleSearch = async e => {
    e.preventDefault();
    setLoading(true); setSearched(true);
    try {
      const res = await scheduleApi.search(search.source.trim(), search.destination.trim(), search.journeyDate);
      setResults(res.data.data ?? []);
    } catch { toast.error('Search failed'); }
    finally { setLoading(false); }
  };

  const openBook = (schedule) => {
    setSelected(schedule);
    setBook({ noOfSeats: 1, reservationType: 'Economy', creditCardNumber: '', passengers: [{ ...PASS_TEMPLATE }] });
    setBookError('');
  };

  const updateSeats = (n) => {
    const count = Math.max(1, Math.min(10, +n || 1));
    const pax   = Array.from({ length: count }, (_, i) => bookForm.passengers[i] ?? { ...PASS_TEMPLATE });
    setBook(b => ({ ...b, noOfSeats: count, passengers: pax }));
  };

  const updatePassenger = (idx, field, val) => {
    setBook(b => ({
      ...b,
      passengers: b.passengers.map((p, i) => i === idx ? { ...p, [field]: val } : p),
    }));
  };

  const calcFare = () => {
    if (!selected) return 0;
    const mult = bookForm.reservationType === 'First Class' ? 2 : bookForm.reservationType === 'Business' ? 1.5 : 1;
    return Math.round(selected.distance * selected.farePerKm * mult * bookForm.noOfSeats);
  };

  const handleBook = async e => {
    e.preventDefault();
    setBookError('');
    setBooking(true);
    // Validate passengers have seat nos
    for (let p of bookForm.passengers) {
      if (!p.name || !p.seatNo) { setBookError('All passenger fields (name and seat) are required'); setBooking(false); return; }
    }
    try {
      const payload = {
        scheduleId: selected.scheduleId,
        reservationType: bookForm.reservationType,
        journeyDate: search.journeyDate,
        noOfSeats: bookForm.noOfSeats,
        creditCardNumber: bookForm.creditCardNumber,
        passengers: bookForm.passengers.map((p, i) => ({
          name: p.name, gender: p.gender, age: +p.age || 25, seatNo: p.seatNo || `S${i + 1}`,
        })),
      };
      const res = await reservationApi.reserve(payload);
      const resId = res.data.data?.reservationId;
      toast.success(`Booking confirmed! Reservation ID: ${resId}`, { duration: 7000 });
      setSelected(null);
    } catch (err) {
      setBookError(err.response?.data?.message || 'Booking failed');
    } finally { setBooking(false); }
  };

  const types = selected?.source?.toLowerCase() === selected?.destination?.toLowerCase() ? TYPES_DOM : TYPES_INTL;

  return (
    <div>
      <h1 className="mb-6">Search Flights</h1>

      {/* Search form */}
      <div className="card card-body mb-6">
        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="label">From (City)</label>
              <input className="input" placeholder="e.g. Mumbai" value={search.source}
                onChange={e => setSearch(s => ({ ...s, source: e.target.value }))} required />
            </div>
            <div>
              <label className="label">To (City)</label>
              <input className="input" placeholder="e.g. Delhi" value={search.destination}
                onChange={e => setSearch(s => ({ ...s, destination: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Journey Date</label>
              <input className="input" type="date" value={search.journeyDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => setSearch(s => ({ ...s, journeyDate: e.target.value }))} required />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            <FiSearch /> Search Flights
          </button>
        </form>
      </div>

      {/* Results */}
      {loading ? <LoadingSpinner text="Searching flights…" /> :
       searched && results.length === 0 ? (
        <EmptyState icon={MdFlightTakeoff} title="No flights found"
          message="Try different cities or travel dates." />
       ) : (
        <div className="space-y-3">
          {results.map(s => {
            const fare = Math.round(s.distance * s.farePerKm);
            return (
              <div key={s.scheduleId}
                className="card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4
                           hover:shadow-md hover:border-brand-200 transition-all">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-brand-50 rounded-xl">
                    <MdFlightTakeoff className="text-brand-600 text-xl" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{s.flightName}</p>
                    <p className="text-lg font-bold">{s.source} → {s.destination}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Departs {s.departureTime} • {s.travelDuration}h • {s.availableDays}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-brand-700">₹{fare.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">per seat (Economy)</p>
                  <button className="btn-primary mt-2 text-sm" onClick={() => openBook(s)}>
                    Book Now
                  </button>
                </div>
              </div>
            );
          })}
        </div>
       )
      }

      {/* Booking Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Book Ticket" size="lg">
        {selected && (
          <>
            {/* Flight summary */}
            <div className="bg-brand-50 rounded-xl p-4 mb-4">
              <p className="font-semibold text-brand-800">{selected.flightName}</p>
              <p className="text-lg font-bold mt-1">{selected.source} → {selected.destination}</p>
              <p className="text-sm text-slate-600">Departs {selected.departureTime} • {search.journeyDate}</p>
            </div>

            <ErrorMessage message={bookError} />

            <form onSubmit={handleBook} className="space-y-4 mt-3">
              {/* Seats & Type */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Number of Seats</label>
                  <input className="input" type="number" min={1} max={10} value={bookForm.noOfSeats}
                    onChange={e => updateSeats(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Reservation Type</label>
                  <select className="input" value={bookForm.reservationType}
                    onChange={e => setBook(b => ({ ...b, reservationType: e.target.value }))}>
                    {TYPES_INTL.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Credit Card */}
              <div>
                <label className="label">Credit Card Number (16 digits)</label>
                <input className="input" value={bookForm.creditCardNumber}
                  onChange={e => setBook(b => ({ ...b, creditCardNumber: e.target.value }))}
                  placeholder="4111111111111111" maxLength={16} pattern="\d{16}" required />
                <p className="text-xs text-slate-400 mt-1">Use test card: 4111111111111111</p>
              </div>

              {/* Fare preview */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Estimated Total Fare</span>
                  <span className="font-bold text-green-700 text-base">₹{calcFare().toLocaleString()}</span>
                </div>
              </div>

              {/* Passengers */}
              <div>
                <label className="label flex items-center gap-1.5">
                  <MdAirlineSeatReclineNormal /> Passenger Details
                </label>
                <div className="space-y-3 mt-2">
                  {bookForm.passengers.map((p, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                      <p className="text-xs font-semibold text-slate-500 mb-2">Passenger {idx + 1}</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="col-span-2">
                          <input className="input" placeholder="Full Name" value={p.name}
                            onChange={e => updatePassenger(idx, 'name', e.target.value)} required />
                        </div>
                        <select className="input" value={p.gender}
                          onChange={e => updatePassenger(idx, 'gender', e.target.value)}>
                          {['Male','Female','Other'].map(g => <option key={g}>{g}</option>)}
                        </select>
                        <input className="input" placeholder="Age" type="number" min={0} max={120}
                          value={p.age} onChange={e => updatePassenger(idx, 'age', e.target.value)} required />
                        <div className="col-span-2">
                          <input className="input" placeholder="Seat No. (e.g. 12A)" value={p.seatNo}
                            onChange={e => updatePassenger(idx, 'seatNo', e.target.value)} required />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" className="btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={booking}>
                  {booking ? 'Processing…' : `Confirm & Pay ₹${calcFare().toLocaleString()}`}
                </button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </div>
  );
}
