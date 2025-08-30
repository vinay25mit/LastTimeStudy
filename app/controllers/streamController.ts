import { api } from "../services/api";

export async function getStreamsByClass(classId: number) {
  try {
    const streams = await api.get("/streams", { classId });
    return streams;
  } catch (err) {
    console.error("Error fetching streams:", err);
    throw err;
  }
}
