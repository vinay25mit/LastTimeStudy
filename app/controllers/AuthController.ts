import { api } from "../services/api";
import type { User } from "../models/User";

export const AuthController = {
  async login(email: string, password: string): Promise<User> {
    // replace with real API call
    console.log("AuthController: login called", email, password);
    const res = await api.post("/login", { email, password });
    console.log("AuthController: login response", res);
    return res.user as User;
  },
  async logout(): Promise<void> {
    await api.post("/logout", {});
  },
};
