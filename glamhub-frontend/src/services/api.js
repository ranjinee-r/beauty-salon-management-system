// services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(`${API_BASE_URL}/token/refresh/`, {
          refresh: refreshToken
        });
        
        const { access } = response.data;
        localStorage.setItem('accessToken', access);
        api.defaults.headers.Authorization = `Bearer ${access}`;
        
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (username, password) => {
    return axios.post(`${API_BASE_URL}/token/`, { username, password });
  },
  
  register: (userData) => {
    return axios.post(`${API_BASE_URL}/register/`, userData);
  }
};

export const apiService = {
  register: (userData) => api.post('/register/', userData),

  // Branches
  getBranches: () => api.get('/branches/'),
  createBranch: (data) => api.post('/branches/', data),
  updateBranch: (id, data) => api.put(`/branches/${id}/`, data),
  deleteBranch: (id) => api.delete(`/branches/${id}/`),
  
  // Staff
  getStaff: () => api.get('/staffs/'),
  createStaff: (data) => api.post('/staffs/', data),
  updateStaff: (id, data) => api.put(`/staffs/${id}/`, data),
  deleteStaff: (id) => api.delete(`/staffs/${id}/`),
  
  // Customers
  getCustomers: () => api.get('/customers/'),
  createCustomer: (data) => api.post('/customers/', data),
  
  // Attendance
  getAttendance: (params) => api.get('/attendance/', { params }),
  markAttendance: (data) => api.post('/attendance/', data),
  updateAttendance: (id, data) => api.patch(`/attendance/${id}/`, data),

  
  // Bookings
  getBookings: (params) => api.get('/bookings/', { params }),
  createBooking: (data) => api.post('/bookings/', data),
  updateBooking: (id, data) => api.put(`/bookings/${id}/`, data),
  approveBooking: (id) => api.post(`/bookings/${id}/approve/`),
  cancelBooking: (id) => api.post(`/bookings/${id}/cancel/`),
  
  // Assign Works
  getAssignments: (params) => api.get('/assignworks/', { params }),
  createAssignment: (data) => api.post('/assignworks/', data),
  updateAssignment: (id, data) => api.put(`/assignworks/${id}/`, data),
  updateAssignmentStatus: (id, status) => api.post(`/assignworks/${id}/update_status/`, { status }),

  
  // Facilities
  getFacilities: () => api.get('/facilities/'),
  createFacility: (data) => api.post('/facilities/', data),
  updateFacility: (id, data) => api.put(`/facilities/${id}/`, data),
  deleteFacility: (id) => api.delete(`/facilities/${id}/`),
  
  // Offers
  getOffers: () => api.get('/offers/'),
  createOffer: (data) => api.post('/offers/', data),
  updateOffer: (id, data) => api.put(`/offers/${id}/`, data),
  deleteOffer: (id) => api.delete(`/offers/${id}/`),
  
  // Feedback
  getFeedback: () => api.get('/feedback/'),
  createFeedback: (data) => api.post('/feedback/', data),
  updateFeedback: (id, data) => api.put(`/feedback/${id}/`, data),
  updateFeedbackStatus: (id, status) => api.patch(`/feedback/${id}/`, { status }),
  
  // Complaints
  getComplaints: () => api.get('/complaints/'),
  createComplaint: (data) => api.post('/complaints/', data),
  updateComplaint: (id, data) => api.put(`/complaints/${id}/`, data),
  replyComplaint: (id, reply) => api.post(`/complaints/${id}/reply/`, { reply }),
};

export default api;