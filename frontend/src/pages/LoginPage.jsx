import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MdFlightTakeoff } from 'react-icons/md';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { ErrorMessage } from '../components/ui';

export default function LoginPage() {
  const [form, setForm]         = useState({ userId: '', password: '' });
  const [showPw, setShowPw]     = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login }               = useAuth();
  const navigate                = useNavigate();
  const location                = useLocation();
  const from = location.state?.from?.pathname;

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await login(form.userId.trim(), form.password);
    setLoading(false);
    if (!res.success) { setError(res.message); return; }
    toast.success(`Welcome back!`);
    if (from && from !== '/login') { navigate(from, { replace: true }); return; }
    navigate(res.userType === 'A' ? '/admin' : '/customer', { replace: true });
  }; 

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-4">
            <MdFlightTakeoff className="text-4xl text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">SkyRoute JTB Air Travels</h1>
          <p className="text-brand-300 text-sm mt-1">Flight Reservation System</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">Sign in</h2>

          <ErrorMessage message={error} />

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label className="label">User ID</label>
              <input
                className="input"
                name="userId"
                value={form.userId}
                onChange={handleChange}
                placeholder="e.g. HA1000"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  className="input pr-10"
                  name="password"
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            New customer?{' '}
            <Link to="/register" className="text-brand-600 font-medium hover:underline">
              Register here
            </Link>
          </p>
        </div>

        <p className="text-center text-brand-400 text-xs mt-6">
          © 2024 SkyRoute JTB Air Travels Ltd. All rights reserved.
        </p>
      </div>
    </div>
  );
}
