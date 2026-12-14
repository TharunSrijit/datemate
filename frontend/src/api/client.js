import axios from 'axios';

// Get API base URL from environment or fallback to relative '/api' (handled by Vite dev proxy)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request interceptor: inject access token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: automatically refresh expired access token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Do not attempt refresh on auth endpoints (login, refresh, signup)
    const isAuthEndpoint =
      originalRequest.url.includes('/token/') ||
      originalRequest.url.includes('/users/signup/');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      const refreshToken = localStorage.getItem('refresh_token');

      if (!refreshToken) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.dispatchEvent(new Event('auth:logout'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await axios.post(`${BASE_URL}/token/refresh/`, {
          refresh: refreshToken,
        });

        const newAccessToken = refreshResponse.data.access;
        localStorage.setItem('access_token', newAccessToken);
        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.dispatchEvent(new Event('auth:logout'));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Helper to format DRF errors into readable string messages
export function extractErrorMessage(error) {
  if (!error.response) {
    return error.message || 'Network error. Please ensure the backend server is running.';
  }

  const { data, status } = error.response;

  if (typeof data === 'string') {
    return data;
  }

  if (data?.detail) {
    return data.detail;
  }

  if (data?.non_field_errors) {
    return Array.isArray(data.non_field_errors)
      ? data.non_field_errors.join(' ')
      : data.non_field_errors;
  }

  if (data?.__all__) {
    return Array.isArray(data.__all__)
      ? data.__all__.join(' ')
      : data.__all__;
  }

  // Iterate over field errors
  const messages = [];
  for (const [key, value] of Object.entries(data)) {
    const formattedKey = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    if (Array.isArray(value)) {
      messages.push(`${formattedKey}: ${value.join(' ')}`);
    } else if (typeof value === 'object' && value !== null) {
      messages.push(`${formattedKey}: ${JSON.stringify(value)}`);
    } else {
      messages.push(`${formattedKey}: ${value}`);
    }
  }

  return messages.length > 0 ? messages.join(' | ') : `Request failed with status ${status}.`;
}

// API methods
export const authAPI = {
  signup: (payload) => api.post('/users/signup/', payload),
  login: (payload) => api.post('/token/', payload),
  refreshToken: (refreshToken) => api.post('/token/refresh/', { refresh: refreshToken }),
  deleteAccount: () => api.delete('/users/me/'),
};

export const profileAPI = {
  // Returns list of profiles (by backend design, returns requesting user's own profile)
  getOwnProfiles: () => api.get('/clients/'),
  getProfile: (id) => api.get(`/clients/${id}/`),
  createProfile: (payload) => api.post('/clients/', payload),
  updateProfile: (id, payload) => api.patch(`/clients/${id}/`, payload),
  deleteProfile: (id) => api.delete(`/clients/${id}/`),
  getMatches: (params = {}) => api.get('/clients/matches/', { params }),
};

export const interestsAPI = {
  getHobbies: () => api.get('/hobbies/'),
  getFoods: () => api.get('/foods/'),
  getGenres: () => api.get('/genres/'),
};

export default api;
