import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MdFlightTakeoff } from 'react-icons/md';
import { authApi } from '../api/client';
import toast from 'react-hot-toast';
import { ErrorMessage } from '../components/ui';

const INITIAL = {
  firstName: '',
  lastName: '',
  password: '',
  dateOfBirth: '',
  gender: '',
  street: '',
  location: '',
  city: '',
  state: '',
  pinCode: '',
  mobileNo: '',
  emailId: '',
};

const GENDERS = ['Male', 'Female', 'Other'];

/*  Move Field OUTSIDE component */
function Field({ label, name, type = 'text', placeholder, required = true, value, onChange, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children ?? (
        <input
          className="input"
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
        />
      )}
    </div>
  );
}

export default function RegisterPage() {
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  /* ✅ Stable handler */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (!/^\d{10}$/.test(form.mobileNo)) {
      setError('Mobile number must be 10 digits');
      return;
    }

    setLoading(true);

    try {
      const res = await authApi.register(form);
      const userId = res.data.data;

      toast.success(`Registered! Your User ID is: ${userId}`, {
        duration: 6000,
      });

      navigate('/login');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 py-10 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-white text-xl font-bold">
            <MdFlightTakeoff className="text-2xl" />
            SkyRoute JTB Air Travels – Register
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold mb-1">Create your account</h2>
          <p className="text-sm text-slate-500 mb-6">
            Fill in your details to register as a customer.
          </p>

          <ErrorMessage message={error} />

          <form onSubmit={handleSubmit} className="space-y-5 mt-4">

            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="First Name" name="firstName" value={form.firstName} onChange={handleChange} placeholder="John" />
              <Field label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} placeholder="Doe" />
            </div>

            {/* Password */}
            <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 characters" />

            {/* DOB + Gender */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} />

              <div>
                <label className="label">Gender</label>
                <select
                  className="input"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select gender</option>
                  {GENDERS.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Address */}
            <Field label="Street Address" name="street" value={form.street} onChange={handleChange} placeholder="123 Main Street" />

            <div className="grid grid-cols-2 gap-4">
              <Field label="Location / Area" name="location" value={form.location} onChange={handleChange} placeholder="Downtown" />
              <Field label="City" name="city" value={form.city} onChange={handleChange} placeholder="Mumbai" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Field label="State" name="state" value={form.state} onChange={handleChange} placeholder="Maharashtra" />
              <Field label="Pin Code" name="pinCode" value={form.pinCode} onChange={handleChange} placeholder="400001" required={false} />
            </div>

            {/* Contact */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="Mobile Number" name="mobileNo" value={form.mobileNo} onChange={handleChange} placeholder="9876543210" />
              <Field label="Email ID" name="emailId" type="email" value={form.emailId} onChange={handleChange} placeholder="john@example.com" />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-2.5 mt-2"
            >
              {loading ? 'Registering…' : 'Register'}
            </button>

          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}