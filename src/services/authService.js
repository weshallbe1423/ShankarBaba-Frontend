import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "https://shankar-backend-k8l1.onrender.com/api";

class AuthService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: { "Content-Type": "application/json" },
      withCredentials: true // 🔥 Important for session/JWT
    });

    this.setupInterceptors();
  }

  setupInterceptors() {
    // Add token to all requests automatically
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Handle token expiry globally
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.logout();
          // Redirect to login if we're in browser environment
          if (typeof window !== "undefined") {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  async register(userData) {
    return this.request("/auth/register", userData);
  }

  async verifyEmail(email, otp) {
    return this.request("/auth/verify-email", { email, otp });
  }

  async verifyMobile(mobile, otp) {
    return this.request("/auth/verify-mobile", { mobile, otp });
  }

  async login(identifier, password) {
    const response = await this.request("/auth/login", { identifier, password });

    if (response.success && response.data?.token && typeof window !== "undefined") {
      this.setToken(response.data.token);
      this.setUser(response.data);
    }

    return response;
  }

  async resendOTP(identifier) {
    return this.request("/auth/resend-otp", { identifier });
  }

  // 🔹 JWT Token Management
  setToken(token) {
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token);
    }
  }

  getToken() {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
  }

  setUser(userData) {
    if (typeof window !== "undefined") {
      // Store user data without token (token is stored separately)
      const { token, ...userWithoutToken } = userData;
      localStorage.setItem("user", JSON.stringify(userWithoutToken));
    }
  }

  getCurrentUser() {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }

  logout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  }

  isAuthenticated() {
    const token = this.getToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  async getProfile(userId) {
    return this.api.get(`/auth/profile/${userId}`).then(res => res.data);
  }

  // 🔹 Wrapper for better error handling
  async request(url, payload) {
    try {
      const response = await this.api.post(url, payload);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: "Network error" };
    }
  }
}

export default new AuthService();