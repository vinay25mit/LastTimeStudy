import fs from "fs";
import os from "os";
import path from "path";

const BANK_NOTES = "Curated PYQ question bank. Add only verified BPSC/UPSC/State PCS questions or carefully paraphrased items where redistribution rights are clear.";

export function createQuestionStore({ dirname }) {
  const legacyPath = path.join(dirname, "..", "data", "question-bank.json");
  const configuredRoot = process.env.QUESTION_BANK_DIR ||
    path.join(process.env.DATA_DIR || path.join(dirname, "..", "data"), "question-bank");
  const fallbackRoot = path.join(os.tmpdir(), "daily-mcq-question-bank");
  let activeRoot = configuredRoot;

  function slugify(value = "general") {
    const slug = String(value)
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return slug || "general";
  }

  function ensureRoot() {
    try {
      fs.mkdirSync(activeRoot, { recursive: true });
    } catch (error) {
      if (error.code !== "EACCES" && error.code !== "EROFS") throw error;
      activeRoot = fallbackRoot;
      fs.mkdirSync(activeRoot, { recursive: true });
    }
  }

  function readJson(filePath, fallback) {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  }

  function writeJson(filePath, data) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  }

  function topicFilePath(question) {
    return path.join(activeRoot, slugify(question.subject), `${slugify(question.topic)}.json`);
  }

  function readTopicFile(filePath) {
    const data = readJson(filePath, { questions: [] });
    return Array.isArray(data.questions) ? data.questions : [];
  }

  function listTopicFiles() {
    ensureRoot();
    if (!fs.existsSync(activeRoot)) return [];

    return fs.readdirSync(activeRoot, { withFileTypes: true })
      .filter((subject) => subject.isDirectory())
      .flatMap((subject) => {
        const subjectPath = path.join(activeRoot, subject.name);
        return fs.readdirSync(subjectPath, { withFileTypes: true })
          .filter((topic) => topic.isFile() && topic.name.endsWith(".json"))
          .map((topic) => path.join(subjectPath, topic.name));
      });
  }

  function readQuestionsFromFolders() {
    return listTopicFiles().flatMap((filePath) => readTopicFile(filePath));
  }

  function readLegacyQuestions() {
    const legacy = readJson(legacyPath, { questions: [] });
    return Array.isArray(legacy.questions) ? legacy.questions : [];
  }

  function writeIndex(questions) {
    const subjectMap = new Map();
    for (const question of questions) {
      const subjectKey = slugify(question.subject);
      const topicKey = slugify(question.topic);
      const subject = subjectMap.get(subjectKey) || {
        id: question.subject,
        slug: subjectKey,
        count: 0,
        topics: new Map()
      };
      const topic = subject.topics.get(topicKey) || {
        name: question.topic || "General",
        slug: topicKey,
        file: `${subjectKey}/${topicKey}.json`,
        count: 0
      };
      subject.count += 1;
      topic.count += 1;
      subject.topics.set(topicKey, topic);
      subjectMap.set(subjectKey, subject);
    }

    const subjects = [...subjectMap.values()].map((subject) => ({
      ...subject,
      topics: [...subject.topics.values()].sort((a, b) => a.name.localeCompare(b.name))
    })).sort((a, b) => a.id.localeCompare(b.id));

    writeJson(path.join(activeRoot, "index.json"), {
      version: 2,
      updatedAt: new Date().toISOString(),
      notes: BANK_NOTES,
      count: questions.length,
      subjects
    });
  }

  function writeAggregate(questions) {
    writeJson(legacyPath, {
      version: 2,
      updatedAt: new Date().toISOString(),
      notes: BANK_NOTES,
      questions
    });
  }

  function writeQuestionFolders(questions) {
    const grouped = new Map();
    for (const question of questions) {
      const filePath = topicFilePath(question);
      grouped.set(filePath, [...(grouped.get(filePath) || []), question]);
    }

    for (const filePath of listTopicFiles()) {
      if (!grouped.has(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    for (const [filePath, items] of grouped) {
      writeJson(filePath, {
        version: 2,
        updatedAt: new Date().toISOString(),
        subject: items[0]?.subject || "",
        topic: items[0]?.topic || "General",
        count: items.length,
        questions: items
      });
    }
  }

  function ensureSeeded() {
    ensureRoot();
    const hasFolderQuestions = readQuestionsFromFolders().length > 0;
    if (hasFolderQuestions) return;

    const legacyQuestions = readLegacyQuestions();
    if (legacyQuestions.length) {
      writeQuestionFolders(legacyQuestions);
      writeIndex(legacyQuestions);
    }
  }

  function readQuestionBank() {
    ensureSeeded();
    const questions = readQuestionsFromFolders();
    return {
      version: 2,
      updatedAt: new Date().toISOString(),
      notes: BANK_NOTES,
      questions
    };
  }

  function writeQuestionBank(data) {
    ensureRoot();
    const questions = Array.isArray(data.questions) ? data.questions : [];
    writeQuestionFolders(questions);
    writeIndex(questions);
    writeAggregate(questions);
    return {
      version: 2,
      updatedAt: new Date().toISOString(),
      notes: data.notes || BANK_NOTES,
      questions
    };
  }

  function getGithubFiles() {
    ensureSeeded();
    const questions = readQuestionsFromFolders();
    const files = [
      {
        path: "data/question-bank.json",
        content: {
          version: 2,
          updatedAt: new Date().toISOString(),
          notes: BANK_NOTES,
          questions
        }
      },
      {
        path: "data/question-bank/index.json",
        content: readJson(path.join(activeRoot, "index.json"), {
          version: 2,
          updatedAt: new Date().toISOString(),
          notes: BANK_NOTES,
          count: questions.length,
          subjects: []
        })
      }
    ];

    for (const filePath of listTopicFiles()) {
      const relativePath = path.relative(activeRoot, filePath).replaceAll(path.sep, "/");
      files.push({
        path: `data/question-bank/${relativePath}`,
        content: readJson(filePath, { questions: [] })
      });
    }

    return files.map((file) => ({
      path: file.path,
      content: `${JSON.stringify(file.content, null, 2)}\n`
    }));
  }

  return {
    readQuestionBank,
    writeQuestionBank,
    getGithubFiles
  };
}
