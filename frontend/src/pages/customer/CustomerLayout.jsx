import { NavLink, Outlet } from 'react-router-dom';
import { MdFlightTakeoff, MdDashboard, MdConfirmationNumber } from 'react-icons/md';
import { FiSearch, FiKey } from 'react-icons/fi';
import Navbar from '../../components/Navbar';

const NAV = [
  { to: '/customer',             icon: MdDashboard,        label: 'Dashboard',       end: true  },
  { to: '/customer/search',      icon: FiSearch,            label: 'Search Flights'              },
  { to: '/customer/reservations',icon: MdConfirmationNumber,label: 'My Bookings'                 },
  { to: '/customer/password',    icon: FiKey,               label: 'Change Password'             },
];

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <aside className="w-56 bg-white border-r border-slate-200 py-4 px-2 flex-shrink-0">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-3">
            My Account
          </p>
          <nav className="space-y-0.5">
            {NAV.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to} to={to} end={end}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
