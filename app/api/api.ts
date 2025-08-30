// api.ts
import { mockDb } from "./mockDb";

function delay(ms = 300) {
  return new Promise((res) => setTimeout(res, ms));
}

export type Query = Record<string, any>;

export const api = {
  async get(path: string, query?: Query): Promise<any> {
    await delay();
    switch (path) {
      case "/classes":
        return mockDb.classes;

      case "/streams":
        return mockDb.streams.filter((s) => s.classId === query?.classId);

      case "/subjects":
        console.log("API GET /subjects with query:", query);
        console.log("All subjects in mockDb:", mockDb.subjects);
        return mockDb.subjects.filter(
          (s) =>
            s.classId === query?.classId &&
            (!s.streamId || s.streamId === query?.streamId)
        );

      case "/chapters":
        return mockDb.chapters.filter((c) => c.subjectId === query?.subjectId);

      case "/users":
        return mockDb.users;

      default:
        throw new Error(`GET ${path} not implemented`);
    }
  },

  async post(path: string, body: any): Promise<any> {
    await delay();
    switch (path) {
      case "/login":
        const user = mockDb.users.find(
          (u) => u.email === body.email && u.password === body.password
        );
        if (!user) throw new Error("Invalid credentials");
        return { user };

      case "/logout":
        return { ok: true };

      default:
        throw new Error(`POST ${path} not implemented`);
    }
  },
};
