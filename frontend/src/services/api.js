import axios from 'axios';

// Use environment variable for API URL, fallback to relative path for local dev
const API_BASE = import.meta.env.VITE_API_URL || '/api';

const API = axios.create({
  baseURL: API_BASE,
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// Resume endpoints
export const resumeAPI = {
  upload: (formData) => API.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getHistory: () => API.get('/resume/history'),
  getById: (id) => API.get(`/resume/${id}`),
  delete: (id) => API.delete(`/resume/${id}`),
};

// Interview endpoints
export const interviewAPI = {
  getQuestion: (data) => API.post('/interview/question', data),
  getResumeQuestion: (data) => API.post('/interview/resume-question', data),
  submitAnswer: (data) => API.post('/interview/submit', data),
  getHistory: (params) => API.get('/interview/history', { params }),
  getStats: () => API.get('/interview/stats'),
  getById: (id) => API.get(`/interview/${id}`),
};

// Tracker endpoints
export const trackerAPI = {
  create: (data) => API.post('/tracker', data),
  getAll: (params) => API.get('/tracker', { params }),
  getById: (id) => API.get(`/tracker/${id}`),
  update: (id, data) => API.put(`/tracker/${id}`, data),
  delete: (id) => API.delete(`/tracker/${id}`),
  getStats: () => API.get('/tracker/stats/overview'),
};

export default API;
