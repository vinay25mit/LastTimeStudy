import { api } from "../api/api";

export const authService = {
  login: async (email: string, password: string) => {
    return api.post("/login", { email, password });
  },
  logout: async () => {
    return api.post("/logout", {});
  },
};
