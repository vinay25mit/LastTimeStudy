type Query = Record<string, any>;

const mockDb = {
  classes: [
    { id: 1, name: "Class 1" },
    { id: 2, name: "Class 2" },
    { id: 3, name: "Class 3" },
    { id: 4, name: "Class 4" },
    { id: 5, name: "Class 5" },
    { id: 6, name: "Class 6" },
    { id: 7, name: "Class 7" },
    { id: 8, name: "Class 8" },
    { id: 9, name: "Class 9" },
    { id: 10, name: "Class 10" },
    { id: 11, name: "Class 11" },
    { id: 12, name: "Class 12" },
  ],

  // Streams only for 11 and 12
  streams: [
    { id: 1, classId: 11, name: "PCM" },
    { id: 2, classId: 11, name: "PCB" },
    { id: 3, classId: 12, name: "PCM" },
    { id: 4, classId: 12, name: "PCB" },
  ],

  subjects: [
    { id: 1, classId: 1, name: "Math" },
    { id: 2, classId: 1, name: "Science" },
    { id: 3, classId: 2, name: "English" },
    { id: 4, classId: 11, streamId: 1, name: "Physics" },
    { id: 5, classId: 11, streamId: 1, name: "Maths" },
    { id: 6, classId: 11, streamId: 2, name: "Biology" },
    { id: 7, classId: 12, streamId: 3, name: "Chemistry" },
    { id: 8, classId: 12, streamId: 4, name: "Zoology" },
  ],

  chapters: [
    { id: 1, subjectId: 1, name: "Algebra" },
    { id: 2, subjectId: 2, name: "Physics Basics" },
    { id: 3, subjectId: 3, name: "Grammar" },
    { id: 4, subjectId: 4, name: "Mechanics" },
    { id: 5, subjectId: 6, name: "Cell Biology" },
  ],

  users: [
    { id: 1, email: "test@example.com", name: "Test User", password: "123" },
    { id: 2, email: "asha@demo.com", name: "Asha", password: "password" },
  ],
};

function delay(ms = 300) {
  return new Promise((res) => setTimeout(res, ms));
}

export const api = {
  async get(path: string, query?: Query): Promise<any> {
    await delay();
    switch (path) {
      case "/classes":
        return mockDb.classes;

      case "/streams": {
        const { classId } = query ?? {};
        return mockDb.streams.filter((s) => s.classId === classId);
      }

      case "/subjects": {
        const { classId, streamId } = query ?? {};
        return mockDb.subjects.filter(
          (s) =>
            s.classId === classId &&
            (!s.streamId || s.streamId === streamId) // subjects with no stream OR match stream
        );
      }

      case "/chapters": {
        const { subjectId } = query ?? {};
        return mockDb.chapters.filter((c) => c.subjectId === subjectId);
      }

      case "/chapter": {
        const { chapterId } = query ?? {};
        const chapter = mockDb.chapters.find((c) => c.id === chapterId);
        if (!chapter) throw new Error("Chapter not found");
        return chapter;
      }

      default:
        throw new Error(`GET ${path} not implemented`);
    }
  },

  async post(path: string, body: any): Promise<any> {
    console.log(`API POST ${path}`, body);
    await delay();
    switch (path) {
      case "/login": {
        const u = mockDb.users.find(
          (x) => x.email === body.email && x.password === body.password
        );
        if (!u) throw new Error("Invalid credentials");
        return { user: u };
      }

      case "/logout":
        return { ok: true };

      case "/bot/ask": {
        const { prompt, context } = body;
        const prefix = context?.chapterId
          ? `On chapter ${context.chapterId}: `
          : "";
        return {
          answer: `${prefix}Here is a short explanation related to: "${prompt}"`,
        };
      }

      default:
        throw new Error(`POST ${path} not implemented`);
    }
  },
};
