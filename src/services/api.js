import axios from 'axios';

const API_BASE = 'https://shankar-backend-k8l1.onrender.com/api';

export const api = {
  getMatkaList: () => axios.get(`${API_BASE}/analysis/game-list`),
  analyzeMatka: (matkaId, daysLimit) => 
    axios.post(`${API_BASE}/analysis/analyze`, { matkaId, daysLimit }),
  getDateGuesses: () => axios.get(`${API_BASE}/analysis/date-guesses`),
  
  // Simple data append endpoint
  appendRawData: (matkaId, rawData) => 
    axios.post(`${API_BASE}/analysis/append-raw-data`, { matkaId, rawData }),
  getFileInfo: (matkaId) => 
    axios.get(`${API_BASE}/analysis/file-info/${matkaId}`),
  
  healthCheck: () => axios.get(`${API_BASE}/health`)
  
};