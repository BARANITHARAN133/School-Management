import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getMe: () => API.get('/auth/me'),
  updatePassword: (data) => API.put('/auth/update-password', data),
};

export const studentAPI = {
  getAll: (params) => API.get('/students', { params }),
  getOne: (id) => API.get(`/students/${id}`),
  create: (data) => API.post('/students', data),
  update: (id, data) => API.put(`/students/${id}`, data),
  delete: (id) => API.delete(`/students/${id}`),
  getStats: () => API.get('/students/stats'),
};

export const teacherAPI = {
  getAll: (params) => API.get('/teachers', { params }),
  getOne: (id) => API.get(`/teachers/${id}`),
  create: (data) => API.post('/teachers', data),
  update: (id, data) => API.put(`/teachers/${id}`, data),
  delete: (id) => API.delete(`/teachers/${id}`),
  getStats: () => API.get('/teachers/stats'),
};

export const classAPI = {
  getAll: () => API.get('/classes'),
  getOne: (id) => API.get(`/classes/${id}`),
  create: (data) => API.post('/classes', data),
  update: (id, data) => API.put(`/classes/${id}`, data),
  delete: (id) => API.delete(`/classes/${id}`),
};

export const subjectAPI = {
  getAll: () => API.get('/subjects'),
  create: (data) => API.post('/subjects', data),
  update: (id, data) => API.put(`/subjects/${id}`, data),
  delete: (id) => API.delete(`/subjects/${id}`),
};

export const attendanceAPI = {
  mark: (data) => API.post('/attendance', data),
  getAll: (params) => API.get('/attendance', { params }),
  getStudentSummary: (studentId, params) => API.get(`/attendance/student/${studentId}/summary`, { params }),
  getClassSummary: (classId, params) => API.get(`/attendance/class/${classId}/summary`, { params }),
};

export const gradeAPI = {
  getAll: (params) => API.get('/grades', { params }),
  create: (data) => API.post('/grades', data),
  bulkCreate: (data) => API.post('/grades/bulk', data),
  update: (id, data) => API.put(`/grades/${id}`, data),
  delete: (id) => API.delete(`/grades/${id}`),
  getReportCard: (studentId, params) => API.get(`/grades/student/${studentId}/report-card`, { params }),
};

export const feeAPI = {
  getAll: (params) => API.get('/fees', { params }),
  getOne: (id) => API.get(`/fees/${id}`),
  create: (data) => API.post('/fees', data),
  update: (id, data) => API.put(`/fees/${id}`, data),
  delete: (id) => API.delete(`/fees/${id}`),
  getStats: (params) => API.get('/fees/stats', { params }),
};

export const dashboardAPI = {
  getStats: () => API.get('/dashboard/stats'),
};

export default API;
