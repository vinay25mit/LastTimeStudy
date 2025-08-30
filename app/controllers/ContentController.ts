import { api } from "../services/api";
import type { Class, Subject, Chapter } from "../models/Content";

export const ContentController = {
  async getClasses(): Promise<Class[]> {
    return api.get("/classes");
  },
  async getSubjects(classId: string, streamId?: string): Promise<Subject[]> {
    console.log("Fetching subjects for", classId, streamId);
    return api.get("/subjects", { classId, streamId });
  },
  async getChapters(subjectId: string): Promise<Chapter[]> {
    return api.get("/chapters", { subjectId });
  },
  async getChapterDetail(chapterId: string): Promise<Chapter> {
    return api.get("/chapter", { chapterId });
  },
};
