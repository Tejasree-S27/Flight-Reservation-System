import axios from 'axios';

// ── Base client ────────────
const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// ── Attach JWT to every request ────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('frs_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Handle Unauthorized (Auto logout) ────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? '';
    const isAuthEndpoint = url.startsWith('/auth/');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('frs_token');
      localStorage.removeItem('frs_user');

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// ── Auth API ───────────────
export const authApi = {
  login:          (userId, password) =>
    api.post('/auth/login', { userId, password }),

  register:       (data) =>
    api.post('/auth/register', data),

  logout:         () =>
    api.post('/auth/logout'),

  changePassword: (oldPassword, newPassword) =>
    api.post('/auth/change-password', { oldPassword, newPassword }),

  getProfile:     () =>
    api.get('/auth/profile'),
};

// ── Admin – Flights ─────────────
export const flightApi = {
  getAll:   ()         => api.get('/admin/flights'),
  getOne:   (id)       => api.get(`/admin/flights/${id}`),
  create:   (data)     => api.post('/admin/flights', data),
  update:   (id, data) => api.put(`/admin/flights/${id}`, data),
  remove:   (id)       => api.delete(`/admin/flights/${id}`),
};

// ── Admin – Routes ───────────────
export const routeApi = {
  getAll:   ()         => api.get('/admin/routes'),
  getOne:   (id)       => api.get(`/admin/routes/${id}`),
  create:   (data)     => api.post('/admin/routes', data),
  update:   (id, data) => api.put(`/admin/routes/${id}`, data),
  remove:   (id)       => api.delete(`/admin/routes/${id}`),
};

// ── Admin – Schedules ────────────
export const scheduleApi = {
  getAll:      ()                         => api.get('/admin/schedules'),
  getOne:      (id)                       => api.get(`/admin/schedules/${id}`),
  create:      (data)                     => api.post('/admin/schedules', data),
  update:      (id, data)                 => api.put(`/admin/schedules/${id}`, data),
  remove:      (id)                       => api.delete(`/admin/schedules/${id}`),

  search:      (source, dest, date) =>
    api.get('/schedules/search', {
      params: { source, destination: dest, journeyDate: date },
    }),

  getAllPublic: () => api.get('/schedules'),
};

// ── Admin – Passengers ────────
export const passengerApi = {
  getByFlight: (flightId, journeyDate) =>
    api.get('/admin/passengers', {
      params: { flightId, journeyDate },
    }),
};

// ── Customer – Reservations (FIXED) ───────────
export const reservationApi = {
  reserve: (data) =>
    api.post('/customer/reservations', data),

  // CANCEL API (matches backend)
  cancel: (reservationId) =>
    api.put(`/customer/cancel/${reservationId}`),

  getMyAll: () =>
    api.get('/customer/reservations'),

  getOne: (reservationId) =>
    api.get(`/customer/reservations/${reservationId}`),

  print: (reservationId) =>
    api.get(`/customer/reservations/${reservationId}/print`),
};