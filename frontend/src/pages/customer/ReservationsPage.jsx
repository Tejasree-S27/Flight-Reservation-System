import { useEffect, useState } from 'react';
import { reservationApi } from '../../api/client';
import Modal from '../../components/Modal';
import { LoadingSpinner, EmptyState, StatusBadge } from '../../components/ui';
import { MdConfirmationNumber, MdPrint } from 'react-icons/md';
import { FiEye, FiXCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function ReservationsPage() {
  const { user }                  = useAuth();
  const [reservations, setRes]    = useState([]);
  const [loading, setLoading]     = useState(true);
  const [ticket, setTicket]       = useState(null);
  const [ticketLoading, setTL]    = useState(false);

  const load = () => {
    setLoading(true);
    reservationApi.getMyAll().then(r => setRes(r.data.data ?? [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const viewTicket = async (id) => { 
    setTL(true);
    try {
      const res = await reservationApi.getOne(id);
      setTicket(res.data.data);
    } catch { toast.error('Failed to load ticket'); }
    finally { setTL(false); }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this reservation? This cannot be undone.')) return;
    try {
      await reservationApi.cancel(id);
      toast.success('Reservation cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    }
  };

  const handlePrint = () => window.print();

  return (
    <div>
      <h1 className="mb-6">My Bookings</h1>

      <div className="card">
        {loading ? <LoadingSpinner /> : reservations.length === 0 ? (
          <EmptyState icon={MdConfirmationNumber} title="No bookings yet"
            message="Search for flights and book your first ticket!" />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead><tr>
                <th>Reservation ID</th><th>Route</th><th>Flight</th>
                <th>Journey Date</th><th>Seats</th><th>Total Fare</th>
                <th>Status</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {reservations.map(r => (
                  <tr key={r.reservationId}>
                    <td><span className="badge-blue">{r.reservationId}</span></td>
                    <td className="font-medium">{r.source} → {r.destination}</td>
                    <td>{r.flightName}</td>
                    <td>{r.journeyDate}</td>
                    <td>{r.noOfSeats}</td>
                    <td>₹{r.totalFare?.toLocaleString()}</td>
                    <td><StatusBadge status={r.bookingStatus} /></td>
                    <td>
                      <div className="flex gap-1.5">
                        <button className="btn-ghost text-brand-600" onClick={() => viewTicket(r.reservationId)}>
                          <FiEye size={13}/> View
                        </button>
                        {r.bookingStatus === 1 && (
                          <button className="btn-ghost text-red-600" onClick={() => handleCancel(r.reservationId)}>
                            <FiXCircle size={13}/> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ticket Detail Modal (US-005 / US-006) */}
      <Modal open={!!ticket} onClose={() => setTicket(null)} title="E-Ticket" size="lg">
        {ticketLoading ? <LoadingSpinner /> : ticket && (
          <div className="print-ticket">
            {/* Print button */}
            <div className="flex justify-end mb-4 no-print">
              <button className="btn-secondary" onClick={handlePrint}>
                <MdPrint /> Print Ticket
              </button>
            </div>

            {/* Ticket header */}
            <div className="bg-gradient-to-r from-brand-700 to-brand-600 rounded-xl p-5 text-white mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-brand-200 text-xs font-medium uppercase tracking-wider">E-Ticket</p>
                  <p className="text-lg font-bold mt-0.5">{ticket.source} → {ticket.destination}</p>
                  <p className="text-sm text-brand-200">{ticket.flightName}</p>
                </div>
                <div className="text-right">
                  <p className="text-brand-200 text-xs">Reservation ID</p>
                  <p className="font-mono font-bold text-lg">{ticket.reservationId}</p>
                </div>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              {[
                ['Journey Date',    ticket.journeyDate],
                ['Departure',       ticket.departureTime],
                ['Booking Date',    ticket.bookingDate],
                ['Class',           ticket.reservationType],
                ['No. of Seats',    ticket.noOfSeats],
                ['Total Fare',      `₹${ticket.totalFare?.toLocaleString()}`],
                ['Status',          ticket.statusLabel],
                ['Booked By',       user?.userId],
              ].map(([k, v]) => (
                <div key={k} className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs text-slate-400 font-medium">{k}</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{v}</p>
                </div>
              ))}
            </div>
            
            {/* Passengers */}
            {ticket.passengers?.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">Passengers</h3>
                <div className="overflow-x-auto">
                  <table className="table-base">
                    <thead><tr>
                      <th>#</th><th>Name</th><th>Gender</th><th>Age</th><th>Seat No.</th>
                    </tr></thead>
                    <tbody>
                      {ticket.passengers.map((p, i) => (
                        <tr key={p.id}>
                          <td>{i + 1}</td>
                          <td className="font-medium">{p.name}</td>
                          <td>{p.gender}</td>
                          <td>{p.age}</td>
                          <td>{p.seatNo}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            <p className="text-xs text-slate-400 text-center mt-4">SkyRoutes JTB Air Travels Ltd. • Have a pleasant journey! ✈️</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
