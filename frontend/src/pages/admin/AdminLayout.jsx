import { NavLink, Outlet } from 'react-router-dom';
import { MdFlight, MdRoute, MdSchedule, MdPeople, MdDashboard } from 'react-icons/md';
import Navbar from '../../components/Navbar';

const NAV = [
  { to: '/admin',           icon: MdDashboard, label: 'Dashboard',  end: true },
  { to: '/admin/flights',   icon: MdFlight,    label: 'Flights'           },
  { to: '/admin/routes',    icon: MdRoute,     label: 'Routes'            },
  { to: '/admin/schedules', icon: MdSchedule,  label: 'Schedules'         },
  { to: '/admin/passengers',icon: MdPeople,    label: 'Passengers'        },
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-56 bg-white border-r border-slate-200 py-4 px-2 flex-shrink-0">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-3">
            Admin Panel
          </p>
          <nav className="space-y-0.5">
            {NAV.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
