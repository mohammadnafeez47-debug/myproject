import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  getProfile: () => api.get('/api/auth/profile'),
  updateProfile: (data) => api.put('/api/auth/profile', data),
};

// Doctor APIs
export const doctorAPI = {
  getAll: (params) => api.get('/api/doctors', { params }),
  getById: (id) => api.get(`/api/doctors/${id}`),
  getTopRated: (limit = 10) => api.get(`/api/doctors/top/rated?limit=${limit}`),
  add: (data) => api.post('/api/doctors/add', data),
  update: (id, data) => api.put(`/api/doctors/update/${id}`, data),
  delete: (id) => api.delete(`/api/doctors/delete/${id}`),
};

// Appointment APIs
export const appointmentAPI = {
  book: (data) => api.post('/api/appointments/book', data),
  getMyAppointments: (status) => api.get(`/api/appointments/my-appointments${status ? `?status=${status}` : ''}`),
  getDoctorAppointments: (params) => api.get('/api/appointments/doctor-appointments', { params }),
  getAll: (params) => api.get('/api/appointments/all', { params }),
  getById: (id) => api.get(`/api/appointments/${id}`),
  updateStatus: (id, status) => api.put(`/api/appointments/update-status/${id}`, { status }),
  cancel: (id, reason) => api.put(`/api/appointments/cancel/${id}`, { reason }),
  reschedule: (id, data) => api.put(`/api/appointments/reschedule/${id}`, data),
  getStats: () => api.get('/api/appointments/stats/overview'),
};

// Payment APIs
export const paymentAPI = {
  createOrder: (appointmentId, amount) => api.post('/api/payments/create-order', { appointmentId, amount }),
  verifyPayment: (data) => api.post('/api/payments/verify-payment', data),
  refund: (appointmentId, reason) => api.post(`/api/payments/refund/${appointmentId}`, { reason }),
  getHistory: () => api.get('/api/payments/history'),
};

// Prescription APIs
export const prescriptionAPI = {
  upload: (formData) => api.post('/api/prescriptions/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getMyPrescriptions: () => api.get('/api/prescriptions/my-prescriptions'),
  getById: (id) => api.get(`/api/prescriptions/${id}`),
  createReminder: (prescriptionId, data) => api.post(`/api/prescriptions/${prescriptionId}/reminders`, data),
  getActiveReminders: () => api.get('/api/prescriptions/reminders/active'),
  markReminderTaken: (reminderId, data) => api.post(`/api/prescriptions/reminders/${reminderId}/complete`, data),
};

// Review APIs
export const reviewAPI = {
  create: (data) => api.post('/api/reviews/create', data),
  getDoctorReviews: (doctorId, page = 1, limit = 10) => 
    api.get(`/api/reviews/doctor/${doctorId}?page=${page}&limit=${limit}`),
  getMyReviews: () => api.get('/api/reviews/my-reviews'),
  update: (reviewId, data) => api.put(`/api/reviews/${reviewId}`, data),
  delete: (reviewId) => api.delete(`/api/reviews/${reviewId}`),
};

export default api;
