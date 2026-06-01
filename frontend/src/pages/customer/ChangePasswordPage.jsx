import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ErrorMessage } from '../../components/ui';
import { FiKey, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ChangePasswordPage() {
  const { changePassword } = useAuth();
  const [form, setForm]     = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [show, setShow]     = useState(false);
  const [error, setError]   = useState('');
  const [saving, setSaving] = useState(false);

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (form.newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    if (form.oldPassword === form.newPassword) {
      setError('New password must differ from old password');
      return;
    }
    setSaving(true);
    try {
      await changePassword(form.oldPassword, form.newPassword);
      toast.success('Password changed successfully');
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Password change failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="mb-6">Change Password</h1>
      <div className="card card-body max-w-md">
        <ErrorMessage message={error} />
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <label className="label">Current Password</label>
            <div className="relative">
              <input className="input pr-10" type={show ? 'text' : 'password'}
                name="oldPassword" value={form.oldPassword} onChange={set} required />
              <button type="button" onClick={() => setShow(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {show ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>
          <div>
            <label className="label">New Password</label>
            <input className="input" type="password" name="newPassword"
              value={form.newPassword} onChange={set} minLength={6} required />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input className="input" type="password" name="confirmPassword"
              value={form.confirmPassword} onChange={set} minLength={6} required />
          </div>
          <button type="submit" className="btn-primary w-full justify-center" disabled={saving}>
            <FiKey /> {saving ? 'Saving…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
