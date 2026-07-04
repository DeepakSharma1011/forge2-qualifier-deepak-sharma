import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ── Boards ──────────────────────────────────────────────
export const boardsApi = {
  getAll: () => api.get('/boards'),
  get: (id) => api.get(`/boards/${id}`),
  create: (data) => api.post('/boards', data),
  update: (id, data) => api.put(`/boards/${id}`, data),
  delete: (id) => api.delete(`/boards/${id}`),
};

// ── Lists ───────────────────────────────────────────────
export const listsApi = {
  getAll: (boardId) => api.get(`/boards/${boardId}/lists`),
  create: (boardId, data) => api.post(`/boards/${boardId}/lists`, data),
  update: (id, data) => api.put(`/lists/${id}`, data),
  delete: (id) => api.delete(`/lists/${id}`),
  reorder: (boardId, data) => api.put(`/boards/${boardId}/lists/reorder`, data),
};

// ── Cards ───────────────────────────────────────────────
export const cardsApi = {
  getAll: (listId) => api.get(`/lists/${listId}/cards`),
  get: (id) => api.get(`/cards/${id}`),
  create: (listId, data) => api.post(`/lists/${listId}/cards`, data),
  update: (id, data) => api.put(`/cards/${id}`, data),
  delete: (id) => api.delete(`/cards/${id}`),
  move: (id, data) => api.put(`/cards/${id}/move`, data),
  reorder: (listId, data) => api.put(`/lists/${listId}/cards/reorder`, data),
};

// ── Tags ────────────────────────────────────────────────
export const tagsApi = {
  getAll: (boardId) => api.get(`/boards/${boardId}/tags`),
  create: (boardId, data) => api.post(`/boards/${boardId}/tags`, data),
  delete: (id) => api.delete(`/tags/${id}`),
};

// ── Members ─────────────────────────────────────────────
export const membersApi = {
  getAll: (boardId) => api.get(`/boards/${boardId}/members`),
  create: (boardId, data) => api.post(`/boards/${boardId}/members`, data),
  delete: (id) => api.delete(`/members/${id}`),
};

// ── Comments ────────────────────────────────────────────
export const commentsApi = {
  getAll: (cardId) => api.get(`/cards/${cardId}/comments`),
  create: (cardId, data) => api.post(`/cards/${cardId}/comments`, data),
  delete: (id) => api.delete(`/comments/${id}`),
};

export default api;
