import { useEffect, useState } from 'react';
import { flightApi, routeApi, scheduleApi } from '../../api/client';
import { MdFlight, MdRoute, MdSchedule } from 'react-icons/md';
import { LoadingSpinner } from '../../components/ui';

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      flightApi.getAll(),
      routeApi.getAll(),
      scheduleApi.getAll(),
    ]).then(([f, r, s]) => {
      setStats({
        flights:   f.data.data?.length ?? 0,
        routes:    r.data.data?.length ?? 0,
        schedules: s.data.data?.length ?? 0,
      });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const CARDS = [
    { icon: MdFlight,    label: 'Total Flights',   value: stats.flights,   color: 'bg-blue-50 text-blue-600',   href: '/admin/flights'   },
    { icon: MdRoute,     label: 'Total Routes',    value: stats.routes,    color: 'bg-purple-50 text-purple-600',href: '/admin/routes'    },
    { icon: MdSchedule,  label: 'Total Schedules', value: stats.schedules, color: 'bg-green-50 text-green-600',  href: '/admin/schedules' },
  ];

  return (
    <div>
      <h1 className="mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {CARDS.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-5 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${color} bg-opacity-80`}>
              <Icon size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-6 max-w-lg">
        <h3 className="mb-3">Quick Guide</h3>
        <ul className="text-sm text-slate-600 space-y-2 list-disc list-inside">
          <li>Add <strong>Flights</strong> first (flight name, seating & reservation capacity)</li>
          <li>Add <strong>Routes</strong> (source → destination, distance, fare/km)</li>
          <li>Add <strong>Schedules</strong> linking a flight to a route with departure times</li>
          <li>View <strong>Passengers</strong> by flight + date of journey</li>
        </ul>
      </div>
    </div>
  );
}
