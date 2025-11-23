import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_URL || "https://shankar-backend-k8l1.onrender.com/api";

class AuthService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: { "Content-Type": "application/json" },
      withCredentials: true // 🔥 Important for session/JWT
    });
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

    if (response.success && typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(response.data));
    }

    return response;
  }

  async resendOTP(identifier) {
    return this.request("/auth/resend-otp", { identifier });
  }

  logout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
    }
  }

  getCurrentUser() {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated() {
    return this.getCurrentUser() !== null;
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
