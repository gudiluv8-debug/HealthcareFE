import axios from 'axios';

// 1. Instantiate the central network instance referencing your secure env pointer
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. SECURE INTERCEPTOR LAYER: Automatically intercept all outbound requests
API.interceptors.request.use(
  (config) => {
    // Read the authorization key safely from local storage context
    const token = localStorage.getItem('hc_token');
    if (token) {
      // Cleanly append Bearer credentials to header frames automatically
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
