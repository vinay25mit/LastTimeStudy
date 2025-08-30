import { api } from "../services/api";

export async function getSubjects(classId: number, streamId?: number) {
  try {
    const subjects = await api.get("/subjects", { classId, streamId });
    return subjects;
  } catch (err) {
    console.error("Error fetching subjects:", err);
    throw err;
  }
}
