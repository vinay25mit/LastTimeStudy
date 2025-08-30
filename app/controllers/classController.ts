// controllers/classController.ts
import { api } from "../services/api";

export async function getAllClasses() {
  return api.get("/classes");
}
