import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import FlightsPage from './pages/admin/FlightsPage';
import RoutesPage from './pages/admin/RoutesPage';
import SchedulesPage from './pages/admin/SchedulesPage';
import PassengersPage from './pages/admin/PassengersPage';

import CustomerLayout from './pages/customer/CustomerLayout';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import SearchPage from './pages/customer/SearchPage';
import ReservationsPage from './pages/customer/ReservationsPage';
import ChangePasswordPage from './pages/customer/ChangePasswordPage';


function RootRedirect() {
  const { isLoggedIn, isAdmin } = useAuth();
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  return <Navigate to={isAdmin ? '/admin' : '/customer'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/admin"
          element={
            <PrivateRoute role="A">
              <AdminLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="flights" element={<FlightsPage />} />
          <Route path="routes" element={<RoutesPage />} />
          <Route path="schedules" element={<SchedulesPage />} />
          <Route path="passengers" element={<PassengersPage />} />
        </Route>

        <Route
          path="/customer"
          element={
            <PrivateRoute role="C">
              <CustomerLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<CustomerDashboard />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="reservations" element={<ReservationsPage />} />
          <Route path="password" element={<ChangePasswordPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
