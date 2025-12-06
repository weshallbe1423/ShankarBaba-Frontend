// services/subscriptionService.js
import axios from 'axios';
const API_BASE = process.env.REACT_APP_API_URL || 'https://shankar-backend-k8l1.onrender.com/api';

// Create axios instance with auth headers
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
export const subscriptionService = {
  // Admin subscription management
  updateUserSubscription: (userId, subscriptionData) =>
    api.post(`/subscription/admin/update-subscription/${userId}`, subscriptionData),
  
  toggleSubscription: (userId, isActive) =>
    api.post(`/subscription/admin/${userId}/toggle`, { isActive }),
  
  // User subscription info
  getUserSubscription: (userId) =>
    api.get(`/subscriptions/user/${userId}`),
  
  getSubscriptionStatus: (userId) =>
    api.get(`/subscriptions/user/${userId}/status`),
  
  // Game access control
  canUserAccessGame: (userId, gameId) =>
    api.get(`/subscriptions/user/${userId}/access/${gameId}`),
  
  getUserAccessibleGames: (userId) =>
    api.get(`/subscriptions/user/${userId}/games`),
  
  // Admin overview
  getAllSubscriptions: () =>
    api.get('/subscription/admin/all-subscriptions'),

  getSubscriptionAnalytics: () =>
    api.get('/subscription/admin/analytics'),
  
  // Maintenance
  cleanupExpiredSubscriptions: () =>
    api.post('/subscription/admin/cleanup'),

getMatkaList: () =>
    api.get('/subscription/admin/matkaList'),
};

export default subscriptionService;