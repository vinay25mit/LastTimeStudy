import express from "express";
import cors from "cors";
import Parser from "rss-parser";
import path from "path";
import fs from "fs";
import os from "os";
import { fileURLToPath } from "url";
import { sourceTopics, subjects } from "./questionBank.js";

const app = express();
const parser = new Parser({
  timeout: 9000,
  headers: {
    "User-Agent": "BPSC-Daily-MCQ/1.0 (+local learning app)"
  }
});

const PORT = process.env.PORT || 5000;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@123";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "1234567";
const DEFAULT_GITHUB_REPO = "vinay25mit/LastTimeStudy";
const DEFAULT_GITHUB_BRANCH = "daily-mcq";
const DEFAULT_GITHUB_QUESTION_BANK_PATH = "data/question-bank.json";
const PIB_RSS = "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1";
const DD_NEWS_URL = "https://ddnews.gov.in/en/";
const WIKIPEDIA_SUMMARY_URL = "https://en.wikipedia.org/api/rest_v1/page/summary/";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_QUESTION_BANK_PATH = path.join(__dirname, "..", "data", "question-bank.json");
const CONFIGURED_QUESTION_BANK_PATH = process.env.QUESTION_BANK_PATH ||
  path.join(process.env.DATA_DIR || (process.env.RENDER ? "/var/data" : path.join(__dirname, "..", "data")), "question-bank.json");
const FALLBACK_QUESTION_BANK_PATH = path.join(os.tmpdir(), "daily-mcq-question-bank.json");
let activeQuestionBankPath = CONFIGURED_QUESTION_BANK_PATH;
const JOB_SOURCES = [
  {
    name: "MyJobUpdates",
    url: "https://www.myjobupdates.com/feed.xml"
  },
  {
    name: "IndGovtJobs",
    url: "https://www.indgovtjobs.in/feeds/posts/default?alt=rss"
  }
];

app.use(cors());
app.use(express.json());

const fallbackCurrentAffairs = [
  {
    title: "Press Information Bureau - latest official releases",
    link: "https://pib.gov.in/ViewRss.aspx?lang=1&reg=1",
    source: "PIB RSS",
    published: new Date().toISOString(),
    summary: "Open the official PIB RSS page for Government of India press releases."
  },
  {
    title: "DD News - latest national current affairs",
    link: DD_NEWS_URL,
    source: "DD News",
    published: new Date().toISOString(),
    summary: "Open DD News for recent national updates from Prasar Bharati."
  }
];

const fallbackJobs = [
  {
    title: "National Career Service - Government of India job portal",
    organization: "Ministry of Labour & Employment",
    link: "https://www.ncs.gov.in/",
    location: "India",
    published: new Date().toISOString(),
    source: "NCS",
    summary: "Official Government of India career services and job listings portal."
  },
  {
    title: "Employment News - Government job notifications",
    organization: "Government of India",
    link: "https://www.employmentnews.gov.in/",
    location: "India",
    published: new Date().toISOString(),
    source: "Employment News",
    summary: "Weekly government recruitment notices, exam updates and public sector vacancies."
  }
];

const fallbackQuizQuestions = [
  {
    id: "fallback-polity-constitution",
    subject: "polity",
    topic: "Polity & Governance",
    level: "bpsc",
    levels: ["bpsc", "upsc"],
    difficulty: "medium",
    question: "Which feature is associated with the Constitution of India?",
    options: ["Federal system with unitary bias", "Single-party presidential rule", "Hereditary executive authority", "Abolition of judicial review"],
    answer: "Federal system with unitary bias",
    explanation: "The Constitution creates a federal structure while giving the Union strong powers in several areas."
  },
  {
    id: "fallback-bihar-history-nalanda",
    subject: "bihar-history",
    topic: "Bihar History & Culture",
    level: "bpsc",
    levels: ["bpsc"],
    difficulty: "medium",
    question: "Nalanda Mahavihara is best associated with which historical theme?",
    options: ["Ancient centre of learning", "Mughal revenue settlement", "Maratha naval base", "Colonial textile mill"],
    answer: "Ancient centre of learning",
    explanation: "Nalanda was a major ancient monastic university in Bihar."
  },
  {
    id: "fallback-geography-kosi",
    subject: "geography",
    topic: "Geography",
    level: "bpsc",
    levels: ["bpsc"],
    difficulty: "medium",
    question: "The Kosi River is especially important for Bihar because it is linked with which issue?",
    options: ["Frequent flooding and course changes", "Desertification of western Bihar", "Tidal waves from the Arabian Sea", "Volcanic activity"],
    answer: "Frequent flooding and course changes",
    explanation: "The Kosi is known for shifting channels and serious flood risk in north Bihar."
  },
  {
    id: "fallback-economy-rbi",
    subject: "economy",
    topic: "Economy",
    level: "bpsc",
    levels: ["bpsc", "upsc"],
    difficulty: "medium",
    question: "Which institution is responsible for monetary policy in India?",
    options: ["Reserve Bank of India", "Election Commission of India", "Finance Commission", "Comptroller and Auditor General of India"],
    answer: "Reserve Bank of India",
    explanation: "The Reserve Bank of India is India's central bank and conducts monetary policy."
  },
  {
    id: "fallback-environment-tiger",
    subject: "environment",
    topic: "Environment",
    level: "bpsc",
    levels: ["bpsc", "upsc"],
    difficulty: "medium",
    question: "Project Tiger primarily aims to conserve which species?",
    options: ["Bengal tiger", "Ganges river dolphin", "Great Indian bustard", "Snow leopard"],
    answer: "Bengal tiger",
    explanation: "Project Tiger was launched to protect tiger populations and their habitats."
  },
  {
    id: "fallback-current-upi",
    subject: "current-affairs",
    topic: "Current Affairs",
    level: "bpsc",
    levels: ["bpsc", "upsc"],
    difficulty: "medium",
    question: "UPI in India is most closely associated with which area?",
    options: ["Digital payments", "Satellite launch vehicles", "Forest conservation", "Agricultural soil testing"],
    answer: "Digital payments",
    explanation: "Unified Payments Interface is a real-time digital payment system in India."
  }
];

function cleanText(value = "") {
  return String(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, "\"")
    .replace(/&#8221;/g, "\"")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function isAdminCredentialMatch(email, password) {
  return email === ADMIN_EMAIL && password === ADMIN_PASSWORD;
}

function readAdminCredentials(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Basic ")) return null;

  try {
    const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
    const separator = decoded.indexOf(":");
    if (separator < 0) return null;
    return {
      email: decoded.slice(0, separator),
      password: decoded.slice(separator + 1)
    };
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const credentials = readAdminCredentials(req);
  if (credentials && isAdminCredentialMatch(credentials.email, credentials.password)) {
    next();
    return;
  }

  res.status(401).json({ error: "Admin login is required." });
}

function hashSeed(input) {
  let hash = 2166136261;
  for (const char of input) {
    hash ^= char.charCodeAt(0);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let state = seed || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffle(items, random) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function firstSentence(text = "") {
  const cleaned = cleanText(text);
  const sentence = cleaned.match(/^.*?[.!?](?:\s|$)/)?.[0] || cleaned;
  return sentence.length > 260 ? `${sentence.slice(0, 257).trim()}...` : sentence.trim();
}

function shortOption(text = "") {
  const cleaned = cleanText(text);
  if (!cleaned) return "";
  return cleaned.length > 110 ? `${cleaned.slice(0, 107).trim()}...` : cleaned;
}

function normalizeDifficulty(value) {
  const allowed = ["easy", "medium", "hard"];
  return allowed.includes(value) ? value : "medium";
}

function normalizeLevel(value) {
  return ["bpsc", "upsc"].includes(value) ? value : "bpsc";
}

function normalizeSubjects(value) {
  const requested = Array.isArray(value) ? value : [];
  const allowed = new Set(subjects.map((subject) => subject.id));
  const selected = requested.filter((subject) => allowed.has(subject));
  return selected.length ? selected : subjects.map((subject) => subject.id);
}

function readQuestionBank() {
  ensureQuestionBankFile();

  if (!fs.existsSync(activeQuestionBankPath)) {
    return { version: 1, updatedAt: new Date().toISOString(), notes: "", questions: [] };
  }

  const raw = fs.readFileSync(activeQuestionBankPath, "utf8");
  const data = JSON.parse(raw);
  return {
    version: data.version || 1,
    updatedAt: data.updatedAt || null,
    notes: data.notes || "",
    questions: Array.isArray(data.questions) ? data.questions : []
  };
}

function ensureQuestionBankFile() {
  if (fs.existsSync(activeQuestionBankPath)) return;

  try {
    fs.mkdirSync(path.dirname(activeQuestionBankPath), { recursive: true });
  } catch (error) {
    if (error.code !== "EACCES" && error.code !== "EROFS") throw error;
    activeQuestionBankPath = FALLBACK_QUESTION_BANK_PATH;
    fs.mkdirSync(path.dirname(activeQuestionBankPath), { recursive: true });
  }

  if (activeQuestionBankPath !== DEFAULT_QUESTION_BANK_PATH && fs.existsSync(DEFAULT_QUESTION_BANK_PATH)) {
    fs.copyFileSync(DEFAULT_QUESTION_BANK_PATH, activeQuestionBankPath);
  }
}

function writeQuestionBank(data) {
  const next = {
    version: data.version || 1,
    updatedAt: new Date().toISOString(),
    notes: data.notes || "",
    questions: data.questions || []
  };

  ensureQuestionBankFile();
  fs.writeFileSync(activeQuestionBankPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}

async function syncQuestionBankToGithub(message = "Update question bank") {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO || DEFAULT_GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || DEFAULT_GITHUB_BRANCH;
  const filePath = process.env.GITHUB_QUESTION_BANK_PATH || DEFAULT_GITHUB_QUESTION_BANK_PATH;

  if (!token) {
    return {
      ok: false,
      configured: false,
      error: "GitHub sync needs GITHUB_TOKEN on Render. Repo and branch are already set by default."
    };
  }

  const bank = readQuestionBank();
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${filePath}`;
  const githubHeaders = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "BPSC-Daily-MCQ/1.0"
  };
  const current = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers: githubHeaders
  });
  const currentData = current.ok ? await current.json() : {};
  const content = Buffer.from(`${JSON.stringify(bank, null, 2)}\n`, "utf8").toString("base64");
  const commit = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      ...githubHeaders,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message,
      content,
      branch,
      sha: currentData.sha
    })
  });

  if (!commit.ok) {
    const detail = await commit.text();
    const authHint = commit.status === 404
      ? `GitHub returned 404 for ${repo}/${filePath} on ${branch}. Check that GITHUB_TOKEN has Contents read/write access to this exact repository and that the branch exists.`
      : "GitHub rejected the question bank sync.";
    throw new Error(`${authHint} Detail: ${detail}`);
  }

  const result = await commit.json();
  return {
    ok: true,
    configured: true,
    repo,
    branch,
    commit: result.commit?.html_url,
    content: result.content?.html_url
  };
}

function normalizeQuestionPayload(payload) {
  const subjectIds = new Set(subjects.map((subject) => subject.id));
  const level = normalizeLevel(payload.level);
  const difficulty = normalizeDifficulty(payload.difficulty);
  const subject = subjectIds.has(payload.subject) ? payload.subject : "current-affairs";
  const options = Array.isArray(payload.options)
    ? payload.options.map(cleanText).filter(Boolean).slice(0, 4)
    : [];
  const answer = cleanText(payload.answer);

  if (!cleanText(payload.question) || options.length !== 4 || !answer || !options.includes(answer)) {
    throw new Error("Question, four options, and an answer matching one option are required.");
  }

  return {
    id: payload.id || `qb-${Date.now()}-${hashSeed(`${payload.question}-${answer}`)}`,
    exam: cleanText(payload.exam || level.toUpperCase()),
    year: cleanText(payload.year || ""),
    paper: cleanText(payload.paper || ""),
    subject,
    topic: cleanText(payload.topic || subjects.find((item) => item.id === subject)?.label || subject),
    level,
    levels: [level],
    difficulty,
    question: cleanText(payload.question),
    options,
    answer,
    explanation: cleanText(payload.explanation || ""),
    sourceUrl: cleanText(payload.sourceUrl || ""),
    status: ["draft", "reviewed", "approved"].includes(payload.status) ? payload.status : "approved",
    tags: Array.isArray(payload.tags) ? payload.tags.map(cleanText).filter(Boolean) : [],
    createdAt: payload.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

function selectBankQuestions({ selectedSubjects, count, level, difficulty, random }) {
  const bank = readQuestionBank();
  const eligible = bank.questions.filter((question) =>
    question.status === "approved" &&
    question.level === level &&
    question.difficulty === difficulty &&
    selectedSubjects.includes(question.subject)
  );
  const fallback = bank.questions.filter((question) =>
    question.status === "approved" &&
    question.level === level &&
    selectedSubjects.includes(question.subject)
  );

  return shuffle(eligible.length >= count ? eligible : fallback, random).slice(0, count).map((question, index) => ({
    ...question,
    serial: index + 1,
    levels: question.levels || [question.level],
    options: shuffle(question.options, random)
  }));
}

function selectFallbackQuizQuestions({ selectedSubjects, count, level, random, offset = 0 }) {
  const eligible = fallbackQuizQuestions.filter((question) =>
    selectedSubjects.includes(question.subject) &&
    (question.levels || [question.level]).includes(level)
  );
  const pool = eligible.length ? eligible : fallbackQuizQuestions;

  return shuffle(pool, random).slice(0, count).map((question, index) => ({
    ...question,
    id: `${question.id}-${offset + index + 1}`,
    serial: offset + index + 1,
    options: shuffle(question.options, random)
  }));
}

async function fetchPibItems(limit = 12) {
  const feed = await parser.parseURL(PIB_RSS);
  const items = feed.items.slice(0, limit).map((item) => ({
    title: cleanText(item.title),
    link: item.link,
    source: "PIB",
    published: item.isoDate || item.pubDate || null,
    summary: cleanText(item.contentSnippet || item.content || item.summary || "")
  }));
  return items.filter((item) => item.title);
}

async function fetchDdNewsItems(limit = 12) {
  const response = await fetch(DD_NEWS_URL, {
    headers: {
      "User-Agent": "BPSC-Daily-MCQ/1.0 (+local learning app)"
    }
  });
  const html = await response.text();
  const items = [];
  const seen = new Set();
  const anchorPattern = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;

  while ((match = anchorPattern.exec(html)) && items.length < limit) {
    const title = cleanText(match[2]);
    if (title.length < 35 || /view all|feedback|skip navigation/i.test(title)) continue;

    const link = match[1].startsWith("http") ? match[1] : new URL(match[1], DD_NEWS_URL).toString();
    const key = `${title}-${link}`;
    if (seen.has(key)) continue;
    seen.add(key);

    items.push({
      title,
      link,
      source: "DD News",
      published: new Date().toISOString(),
      summary: "Latest national/current-affairs item from DD News."
    });
  }

  return items;
}

async function fetchCurrentAffairsItems(limit = 12) {
  const items = [];

  try {
    items.push(...await fetchPibItems(limit));
  } catch {
    // PIB can occasionally block or return an empty feed; DD News keeps the tab useful.
  }

  if (items.length < limit) {
    try {
      items.push(...await fetchDdNewsItems(limit - items.length));
    } catch {
      // Final static official links are returned below.
    }
  }

  return items.length ? items.slice(0, limit) : fallbackCurrentAffairs.slice(0, limit);
}

async function fetchWikipediaSummary(title, subject) {
  const response = await fetch(`${WIKIPEDIA_SUMMARY_URL}${encodeURIComponent(title)}`, {
    headers: {
      "User-Agent": "BPSC-Daily-MCQ/1.0 (+local exam-prep app)"
    }
  });

  if (!response.ok) {
    throw new Error(`Wikipedia summary failed for ${title}`);
  }

  const data = await response.json();
  const description = shortOption(data.description || firstSentence(data.extract));
  const extract = firstSentence(data.extract || data.description);

  if (!data.title || !description || !extract || data.type === "disambiguation") {
    throw new Error(`Wikipedia summary did not contain enough factual text for ${title}`);
  }

  return {
    subject,
    title: cleanText(data.title),
    description,
    extract,
    source: "Wikipedia REST API",
    sourceUrl: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replaceAll(" ", "_"))}`
  };
}

async function fetchSubjectFacts(selectedSubjects, count, random) {
  const topicRequests = selectedSubjects
    .filter((subject) => subject !== "current-affairs")
    .flatMap((subject) => shuffle(sourceTopics[subject] || [], random).slice(0, Math.max(4, Math.ceil(count / selectedSubjects.length) + 3)).map((title) => ({ subject, title })));

  const settled = await Promise.allSettled(topicRequests.map((topic) => fetchWikipediaSummary(topic.title, topic.subject)));
  return settled
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);
}

function currentAffairsFactsFromItems(items) {
  return items
    .filter((item) =>
      item.title &&
      item.summary &&
      !/^Press Information Bureau - latest official releases$/i.test(item.title) &&
      !/^DD News - latest national current affairs$/i.test(item.title)
    )
    .map((item) => ({
      subject: "current-affairs",
      title: cleanText(item.title),
      description: cleanText(item.title),
      extract: firstSentence(item.summary || item.title),
      source: item.source || "Current affairs feed",
      sourceUrl: item.link
    }));
}

async function buildDynamicQuestionPool({ selectedSubjects, count, level, difficulty, random }) {
  const facts = [];

  if (selectedSubjects.some((subject) => subject !== "current-affairs")) {
    facts.push(...await fetchSubjectFacts(selectedSubjects, count, random));
  }

  if (selectedSubjects.includes("current-affairs")) {
    const wikiCurrentTopics = shuffle(sourceTopics["current-affairs"], random).slice(0, Math.max(count + 10, 16));
    const settled = await Promise.allSettled(wikiCurrentTopics.map((title) => fetchWikipediaSummary(title, "current-affairs")));
    const wikiFacts = settled.filter((result) => result.status === "fulfilled").map((result) => result.value);
    facts.push(...wikiFacts);

    if (wikiFacts.length < count) {
      const currentItems = await fetchCurrentAffairsItems(Math.max(count, 12));
      facts.push(...currentAffairsFactsFromItems(currentItems));
    }
  }

  const uniqueFacts = [];
  const seen = new Set();
  for (const fact of facts) {
    const key = `${fact.subject}-${fact.title}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueFacts.push(fact);
    }
  }

  return createQuestionsFromFacts(uniqueFacts, { count, level, difficulty, random });
}

function createQuestionsFromFacts(facts, { count, level, difficulty, random }) {
  const eligible = facts.filter((fact) => fact.title && fact.description && fact.extract);
  const bySubject = new Map(subjects.map((subject) => [subject.id, subject.label]));

  return shuffle(eligible, random).slice(0, count).map((fact, index) => {
    const distractorFacts = shuffle(
      eligible.filter((candidate) => candidate.title !== fact.title && candidate.description !== fact.description),
      random
    ).slice(0, 3);
    const fallbackOptions = [
      "a constitutional body concerned with election management",
      "a river-valley irrigation project in western India",
      "a monetary policy instrument of the Reserve Bank of India",
      "a biodiversity conservation programme"
    ];

    const isCurrentFeedQuestion = fact.subject === "current-affairs" && fact.source !== "Wikipedia REST API";
    const optionPool = isCurrentFeedQuestion
      ? [fact.title, ...distractorFacts.map((candidate) => candidate.title), ...fallbackOptions]
      : [fact.description, ...distractorFacts.map((candidate) => candidate.description), ...fallbackOptions];

    const options = shuffle([...new Set(optionPool)].slice(0, 4), random);
    const questionPrefix = isCurrentFeedQuestion
      ? `Which latest current-affairs item was fetched from ${fact.source}?`
      : difficulty === "hard"
      ? "Based on the fetched source, identify the correct association:"
      : difficulty === "easy"
        ? `What is ${fact.title} most closely associated with?`
        : `${fact.title} is best described as:`;

    return {
      id: `dyn-${hashSeed(`${fact.title}-${Date.now()}-${index}`)}`,
      subject: fact.subject,
      topic: bySubject.get(fact.subject) || fact.subject,
      levels: [level],
      difficulty,
      question: difficulty === "hard" && !isCurrentFeedQuestion ? `${questionPrefix} "${fact.extract}"` : questionPrefix,
      options,
      answer: isCurrentFeedQuestion ? fact.title : fact.description,
      explanation: `Fetched from ${fact.source}: ${isCurrentFeedQuestion ? fact.title : fact.extract}`,
      sourceUrl: fact.sourceUrl,
      serial: index + 1
    };
  });
}

async function fetchJobs(limit = 12) {
  const jobs = [];
  for (const source of JOB_SOURCES) {
    try {
      const feed = await parser.parseURL(source.url);
      jobs.push(
        ...feed.items.map((item) => ({
          title: cleanText(item.title),
          organization: source.name,
          link: item.link,
          location: "India",
          published: item.isoDate || item.pubDate || null,
          source: source.name,
          summary: cleanText(item.contentSnippet || item.content || item.summary || "")
        }))
      );
    } catch {
      // External job feeds are best-effort; official fallback links remain available.
    }
  }

  const merged = jobs.length ? jobs : fallbackJobs;
  return merged.slice(0, limit);
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, date: new Date().toISOString() });
});

app.post("/api/admin/login", (req, res) => {
  const email = cleanText(req.body.email || "");
  const password = String(req.body.password || "");

  if (!isAdminCredentialMatch(email, password)) {
    res.status(401).json({ error: "Invalid admin email or password." });
    return;
  }

  res.json({ ok: true, email });
});

app.get("/api/current-affairs", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 12, 30);
  try {
    const items = await fetchCurrentAffairsItems(limit);
    res.json({ source: "PIB RSS + DD News", sourceUrl: PIB_RSS, items });
  } catch (error) {
    res.json({ source: "Fallback", sourceUrl: PIB_RSS, items: fallbackCurrentAffairs, warning: error.message });
  }
});

app.get("/api/subjects", (req, res) => {
  res.json({ subjects });
});

app.get("/api/question-bank", (req, res) => {
  const bank = readQuestionBank();
  const level = req.query.level ? normalizeLevel(req.query.level) : null;
  const subject = req.query.subject ? cleanText(req.query.subject) : null;
  const exam = req.query.exam ? cleanText(req.query.exam).toLowerCase() : null;

  const questions = bank.questions.filter((question) =>
    (!level || question.level === level) &&
    (!subject || question.subject === subject) &&
    (!exam || question.exam.toLowerCase().includes(exam))
  );

  res.json({ ...bank, count: questions.length, questions });
});

app.post("/api/question-bank", requireAdmin, async (req, res) => {
  try {
    const question = normalizeQuestionPayload(req.body);
    const bank = readQuestionBank();
    const existingIndex = bank.questions.findIndex((item) => item.id === question.id);

    if (existingIndex >= 0) {
      bank.questions[existingIndex] = { ...bank.questions[existingIndex], ...question };
    } else {
      bank.questions.unshift(question);
    }

    const saved = writeQuestionBank(bank);
    let githubSync;
    try {
      githubSync = await syncQuestionBankToGithub(existingIndex >= 0 ? "Update admin question" : "Add admin question");
    } catch (error) {
      githubSync = { ok: false, configured: true, error: error.message };
    }

    res.status(existingIndex >= 0 ? 200 : 201).json({ question, count: saved.questions.length, githubSync });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/question-bank/import", requireAdmin, async (req, res) => {
  try {
    const incoming = Array.isArray(req.body.questions) ? req.body.questions : [];
    const normalized = incoming.map(normalizeQuestionPayload);
    const bank = readQuestionBank();
    const byId = new Map(bank.questions.map((question) => [question.id, question]));

    for (const question of normalized) {
      byId.set(question.id, { ...byId.get(question.id), ...question });
    }

    const saved = writeQuestionBank({ ...bank, questions: [...byId.values()] });
    let githubSync;
    try {
      githubSync = await syncQuestionBankToGithub("Import admin questions");
    } catch (error) {
      githubSync = { ok: false, configured: true, error: error.message };
    }

    res.json({ imported: normalized.length, count: saved.questions.length, githubSync });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/question-bank/github-sync", requireAdmin, async (req, res) => {
  try {
    const result = await syncQuestionBankToGithub(req.body.message || "Update question bank");
    if (!result.configured) {
      res.status(400).json(result);
      return;
    }
    res.json(result);
  } catch (error) {
    res.status(502).json({ error: "GitHub sync failed.", detail: error.message });
  }
});

app.get("/api/jobs", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 12, 30);
  const query = cleanText(req.query.q || "").toLowerCase();
  const jobs = await fetchJobs(limit * 2);
  const filtered = query
    ? jobs.filter((job) => `${job.title} ${job.summary} ${job.organization}`.toLowerCase().includes(query))
    : jobs;

  res.json({ source: "Public job feeds plus official fallback links", items: filtered.slice(0, limit) });
});

app.post("/api/quiz", async (req, res) => {
  const mode = ["daily", "weekly", "monthly"].includes(req.body.mode) ? req.body.mode : "daily";
  const difficulty = normalizeDifficulty(req.body.difficulty);
  const level = normalizeLevel(req.body.level);
  const selectedSubjects = normalizeSubjects(req.body.subjects);
  const count = Math.min(Math.max(Number(req.body.count) || 10, 5), 50);
  const minutes = Math.min(Math.max(Number(req.body.minutes) || 15, 5), 180);
  const seed = hashSeed(`${mode}-${difficulty}-${level}-${selectedSubjects.join(",")}-${Date.now()}`);
  const random = seededRandom(seed);

  const bankQuestions = selectBankQuestions({ selectedSubjects, count, level, difficulty, random });
  let liveQuestions = [];
  let warning = null;

  if (bankQuestions.length < count) {
    try {
      liveQuestions = await buildDynamicQuestionPool({ selectedSubjects, count: count - bankQuestions.length, level, difficulty, random });
    } catch (error) {
      warning = `Live sources unavailable: ${error.message}`;
    }
  }

  try {
    const selected = [...bankQuestions, ...liveQuestions].map((question, index) => ({
      ...question,
      serial: index + 1
    }));
    const fallbackQuestions = selected.length < count
      ? selectFallbackQuizQuestions({ selectedSubjects, count: count - selected.length, level, random, offset: selected.length })
      : [];
    const questions = [...selected, ...fallbackQuestions];

    res.json({
      mode,
      difficulty,
      level,
      subjects: selectedSubjects,
      count: questions.length,
      minutes,
      generatedAt: new Date().toISOString(),
      sourceMode: fallbackQuestions.length ? "question-bank+fallback" : bankQuestions.length ? "question-bank+live-api" : "live-api",
      sources: ["Curated Question Bank", "Wikipedia REST API", "PIB RSS", "DD News", "Built-in fallback"],
      warning,
      questions
    });
  } catch (error) {
    const questions = selectFallbackQuizQuestions({ selectedSubjects, count, level, random });
    res.json({
      mode,
      difficulty,
      level,
      subjects: selectedSubjects,
      count: questions.length,
      minutes,
      generatedAt: new Date().toISOString(),
      sourceMode: "fallback",
      sources: ["Built-in fallback"],
      warning: `Fallback quiz used: ${error.message}`,
      questions
    });
  }
});

const distPath = path.join(__dirname, "..", "dist");

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/.*/, (req, res) => res.sendFile(path.join(distPath, "index.html")));
}

app.listen(PORT, () => {
  console.log(`BPSC Daily MCQ server running on http://localhost:${PORT}`);
});
