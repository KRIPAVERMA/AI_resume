import axios from 'axios';

// Use environment variable for API URL, fallback to relative path for local dev
const API_BASE = import.meta.env.VITE_API_URL || '/api';

console.log('[API] Base URL:', API_BASE);

const API = axios.create({
  baseURL: API_BASE,
  timeout: 60000, // 60s timeout for Render cold starts
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Retry logic for failed requests (Render cold start handling)
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    
    // Don't retry if we've already retried 2 times, or if it's a 4xx client error
    if (config._retryCount >= 2) {
      return Promise.reject(error);
    }
    
    const status = error.response?.status;
    
    // Retry on network errors, timeouts, 502, 503 (Render cold start)
    if (!error.response || status === 502 || status === 503 || error.code === 'ECONNABORTED') {
      config._retryCount = (config._retryCount || 0) + 1;
      console.log(`[API] Retrying request (${config._retryCount}/2): ${config.url}`);
      
      // Wait before retrying (2s first retry, 4s second)
      await new Promise(resolve => setTimeout(resolve, config._retryCount * 2000));
      return API(config);
    }
    
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// Resume endpoints
export const resumeAPI = {
  upload: (formData) => API.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000, // 2 min timeout for resume upload + analysis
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
