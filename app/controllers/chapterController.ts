import { api } from "../services/api";

export async function getChapters(subjectId: number) {
  try {
    const chapters = await api.get("/chapters", { subjectId });
    return chapters;
  } catch (err) {
    console.error("Error fetching chapters:", err);
    throw err;
  }
}

export async function getChapterDetails(chapterId: number) {
  try {
    const chapter = await api.get("/chapter", { chapterId });
    return chapter;
  } catch (err) {
    console.error("Error fetching chapter details:", err);
    throw err;
  }
}
