import axios from 'axios';

// Automatically pick from env or fallback to production URL
const API_BASE = process.env.REACT_APP_API_URL || 'https://shankar-backend-k8l1.onrender.com/api';

export const api = {
  // Auth APIs
  login: (email, password) => axios.post(`${API_BASE}/auth/login`, { email, password }),
  register: (name, email, password) => axios.post(`${API_BASE}/auth/register`, { name, email, password }),

  // Matka APIs
  getMatkaList: () => axios.get(`${API_BASE}/analysis/game-list`),
  analyzeMatka: (matkaId, daysLimit) => axios.post(`${API_BASE}/analysis/analyze`, { matkaId, daysLimit }),
  getDateGuesses: () => axios.get(`${API_BASE}/analysis/date-guesses`),
  appendRawData: (matkaId, rawData) => axios.post(`${API_BASE}/analysis/append-raw-data`, { matkaId, rawData }),
  getFileInfo: (matkaId) => axios.get(`${API_BASE}/analysis/file-info/${matkaId}`),

  // Health check
  healthCheck: () => axios.get(`${API_BASE}/health`)
};
