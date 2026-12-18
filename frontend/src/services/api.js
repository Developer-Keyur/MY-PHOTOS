import axios from 'axios';

const defaultApiUrl = import.meta.env.PROD
  ? 'https://my-photos-neon.vercel.app/api'
  : 'http://localhost:5000/api';
const rawApiUrl = (import.meta.env.VITE_API_URL || defaultApiUrl)
  .trim()
  .replace(/\/+$/, '');
const API_BASE_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;
export const TOKEN_STORAGE_KEY = 'myphotos_token';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach JWT token to every outgoing request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid tokens globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthRoute =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthRoute) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('myphotos:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  me: () => api.get('/auth/me'),
};

export const photoAPI = {
  getPhotos: (search = '', trash = false) =>
    api.get('/photos', {
      params: {
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(trash ? { trash: 'true' } : {}),
      },
    }),
  uploadPhoto: (formData, onUploadProgress) =>
    api.post('/photos/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  toggleFavorite: (id) => api.patch(`/photos/${id}/favorite`),
  moveToTrash: (id) => api.patch(`/photos/${id}/trash`),
  restoreFromTrash: (id) => api.patch(`/photos/${id}/restore`),
  deletePhoto: (id) => api.delete(`/photos/${id}`),
};

export const albumAPI = {
  createAlbum: (payload) => api.post('/albums', payload),
  getAlbums: () => api.get('/albums'),
  getAlbumById: (id) => api.get(`/albums/${id}`),
  addPhotoToAlbum: (albumId, photoId) => api.post(`/albums/${albumId}/photos`, { photoId }),
  removePhotoFromAlbum: (albumId, photoId) => api.delete(`/albums/${albumId}/photos/${photoId}`),
  deleteAlbum: (id) => api.delete(`/albums/${id}`),
};

export default api;
