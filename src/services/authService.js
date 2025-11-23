import axios from 'axios';

const API_BASE_URL = 'https://shankar-backend-k8l1.onrender.com/api';

class AuthService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Register new user
  async register(userData) {
    try {
      const response = await this.api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  // Verify Email OTP
  async verifyEmail(email, otp) {
    try {
      const response = await this.api.post('/auth/verify-email', { email, otp });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  // Verify Mobile OTP
  async verifyMobile(mobile, otp) {
    try {
      const response = await this.api.post('/auth/verify-mobile', { mobile, otp });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  // Login
  async login(identifier, password) {
    try {
      const response = await this.api.post('/auth/login', { identifier, password });
      
      // Store user data in localStorage
      if (response.data.success) {
        localStorage.setItem('user', JSON.stringify(response.data.data));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  // Resend OTP
  async resendOTP(identifier) {
    try {
      const response = await this.api.post('/auth/resend-otp', { identifier });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  // Logout
  logout() {
    localStorage.removeItem('user');
  }

  // Get current user
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // Check if user is authenticated
  isAuthenticated() {
    return this.getCurrentUser() !== null;
  }

  // Get user profile
  async getProfile(userId) {
    try {
      const response = await this.api.get(`/auth/profile/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
}

export default new AuthService();