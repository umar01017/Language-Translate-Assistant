import { api } from "@/lib/api-client";
import type { AuthResponse, User } from "@/types";

export const authService = {
  async signup(name: string, email: string, password: string): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/api/auth/signup", { name, email, password });
    localStorage.setItem("access_token", response.access_token);
    localStorage.setItem("refresh_token", response.refresh_token);
    localStorage.setItem("user", JSON.stringify(response.user));
    return response;
  },

  async login(email: string, password: string, rememberMe = false): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/api/auth/login", {
      email,
      password,
      remember_me: rememberMe,
    });
    localStorage.setItem("access_token", response.access_token);
    localStorage.setItem("refresh_token", response.refresh_token);
    localStorage.setItem("user", JSON.stringify(response.user));
    return response;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    return api.post("/api/auth/forgot-password", { email });
  },

  async getProfile(): Promise<User> {
    return api.get<User>("/api/auth/me");
  },

  async updateProfile(data: { name?: string; email?: string }): Promise<User> {
    return api.put<User>("/api/auth/me", data);
  },

  async updatePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    return api.put("/api/auth/password", {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },

  logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
  },

  getStoredUser(): User | null {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated(): boolean {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("access_token");
  },
};
