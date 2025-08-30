// mockDb.ts
function generateClasses() {
  return Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    name: `Class ${i + 1}`,
  }));
}

function generateStreams() {
  return [
    { id: 1, classId: 11, name: "PCM" },
    { id: 2, classId: 11, name: "PCB" },
    { id: 3, classId: 12, name: "PCM" },
    { id: 4, classId: 12, name: "PCB" },
  ];
}

type Subject = {
  id: number;
  name: string;
  classId: number;
  streamId?: number;
};

function generateSubjects(): Subject[] {
  const subjects: Subject[] = [];
  let id = 1;

  for (let classId = 1; classId <= 12; classId++) {
    // subjects per class
    const subjectCount = classId <= 10 ? 5 : 8;

    for (let i = 1; i <= subjectCount; i++) {
      let streamId: number | undefined = undefined;

      if (classId === 11 || classId === 12) {
        // random streamId between 1–4
        streamId = Math.floor(Math.random() * 4) + 1;
      }

      subjects.push({
        id: id++,
        name: `Subject ${i} - Class ${classId}${streamId ? ` (Stream ${streamId})` : ""}`,
        classId,
        streamId,
      });
    }
  }

  return subjects;
}

// Example usage:
const mockSubjects = generateSubjects();
console.log(mockSubjects);


function generateChapters(subjects: any[]) {
  const chapters: any[] = [];
  let id = 1;
  subjects.forEach((s: any) => {
    for (let i = 1; i <= 5; i++) {
      chapters.push({
        id: id++,
        subjectId: s.id,
        name: `Chapter_${s.name}_${i}`,
      });
    }
  });
  return chapters;
}

function generateUsers() {
  return Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    email: `user${i + 1}@demo.com`,
    name: `User ${i + 1}`,
    password: "password",
  }));
}

export const mockDb = {
  classes: generateClasses(),
  streams: generateStreams(),
  subjects: generateSubjects(),
  chapters: [] as any[],
  users: generateUsers(),
};

// attach chapters after subjects
mockDb.chapters = generateChapters(mockDb.subjects);

// Check total records
console.log(
  "Classes:", mockDb.classes.length,
  "Streams:", mockDb.streams.length,
  "Subjects:", mockDb.subjects.length,
  "Chapters:", mockDb.chapters.length,
  "Users:", mockDb.users.length,
);
