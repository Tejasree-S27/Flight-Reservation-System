import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiUser, FiHome } from 'react-icons/fi';
import { MdFlightTakeoff } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAdmin, isCustomer } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <nav className="bg-brand-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <MdFlightTakeoff className="text-2xl text-brand-200" />
            <span>SkyRoute JTB Air Travels</span>
            <span className="hidden sm:inline text-brand-300 text-sm font-normal">| FRS</span>
          </Link>

          {/* Right side */}
          {user && (
            <div className="flex items-center gap-3">
              {/* Dashboard shortcut */}
              <Link
                to={isAdmin ? '/admin' : '/customer'}
                className="hidden sm:flex items-center gap-1.5 text-sm text-brand-200 hover:text-white transition-colors"
              >
                <FiHome size={14} />
                Dashboard
              </Link>

              {/* User info */}
              <div className="flex items-center gap-2 bg-brand-800 rounded-full px-3 py-1.5">
                <FiUser size={14} className="text-brand-300" />
                <span className="text-sm font-medium">{user.firstName || user.userId}</span>
                <span className="text-xs text-brand-300 hidden sm:inline">
                  ({isAdmin ? 'Admin' : 'Customer'})
                </span>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm text-brand-200 hover:text-white
                           hover:bg-brand-600 px-2.5 py-1.5 rounded-lg transition-colors"
                title="Logout"
              >
                <FiLogOut size={15} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
