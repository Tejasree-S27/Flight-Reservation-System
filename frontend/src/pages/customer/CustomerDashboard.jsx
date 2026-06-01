import { useEffect, useState } from 'react';
import { reservationApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { MdFlightTakeoff, MdConfirmationNumber } from 'react-icons/md';
import { FiSearch } from 'react-icons/fi';
import { LoadingSpinner, StatusBadge } from '../../components/ui';

export default function CustomerDashboard() {
  const { user }              = useAuth();
  const navigate              = useNavigate();
  const [recent, setRecent]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reservationApi.getMyAll()
      .then(r => setRecent((r.data.data ?? []).slice(0, 3)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Welcome */}
      <div className="bg-gradient-to-r from-brand-700 to-brand-600 rounded-2xl p-6 text-white mb-6">
        <div className="flex items-center gap-3 mb-2">
          <MdFlightTakeoff className="text-3xl text-brand-200" />
          <div>
            <h1 className="text-xl font-bold">Welcome, {user?.firstName}!</h1>
            <p className="text-brand-200 text-sm">User ID: {user?.userId}</p>
          </div>
        </div>
        <p className="text-brand-100 text-sm">
          Ready for your next journey? Search and book flights instantly.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <button
          onClick={() => navigate('/customer/search')}
          className="card p-5 text-left hover:shadow-md hover:border-brand-200 transition-all group"
        >
          <FiSearch className="text-2xl text-brand-600 mb-2 group-hover:scale-110 transition-transform" />
          <h3>Search Flights</h3>
          <p className="text-sm text-slate-500 mt-1">Find available schedules and book tickets</p>
        </button>

        <button
          onClick={() => navigate('/customer/reservations')}
          className="card p-5 text-left hover:shadow-md hover:border-brand-200 transition-all group"
        >
          <MdConfirmationNumber className="text-2xl text-brand-600 mb-2 group-hover:scale-110 transition-transform" />
          <h3>My Bookings</h3>
          <p className="text-sm text-slate-500 mt-1">View, print, or cancel your reservations</p>
        </button>
      </div>

      {/* Recent bookings */}
      <div className="card">
        <div className="card-header">
          <h3>Recent Bookings</h3>
          <button className="text-sm text-brand-600 hover:underline" onClick={() => navigate('/customer/reservations')}>
            View all →
          </button>
        </div>
        <div className="card-body">
          {loading ? <LoadingSpinner /> : recent.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">No bookings yet. Start by searching for a flight!</p>
          ) : (
            <div className="space-y-3">
              {recent.map(r => (
                <div key={r.reservationId}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div>
                    <p className="font-medium text-sm text-slate-800">
                      {r.source} → {r.destination}
                    </p>
                    <p className="text-xs text-slate-500">{r.flightName} • {r.journeyDate} • {r.noOfSeats} seat(s)</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={r.bookingStatus} />
                    <p className="text-sm font-semibold text-slate-800 mt-1">₹{r.totalFare.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
