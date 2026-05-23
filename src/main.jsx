import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { AppHeader } from "./components/AppHeader";
import { BankTab } from "./components/BankTab";
import { CurrentAffairsTab } from "./components/CurrentAffairsTab";
import { JobsTab } from "./components/JobsTab";
import { QuizTab } from "./components/QuizTab";
import { API_BASE, DEFAULT_ADMIN_QUESTION, DEFAULT_SETTINGS } from "./constants";
import "./styles.css";

const ADMIN_SESSION_KEY = "daily-mcq-admin";

function getStoredAdminAuth() {
  try {
    return JSON.parse(sessionStorage.getItem(ADMIN_SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

function createAdminHeader(auth) {
  if (!auth?.email || !auth?.password) return {};
  return { Authorization: `Basic ${btoa(`${auth.email}:${auth.password}`)}` };
}

function resetAdminQuestion(previous) {
  return {
    ...previous,
    year: "",
    paper: "",
    topic: "",
    question: "",
    options: ["", "", "", ""],
    answer: "",
    explanation: "",
    sourceUrl: ""
  };
}

function describeGithubSync(sync) {
  if (!sync) return "";
  if (sync.ok) return ` Synced to GitHub: ${sync.commit || sync.content}`;
  return ` GitHub sync pending: ${sync.error || "configure GITHUB_TOKEN on Render."}`;
}

async function readJsonResponse(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(response.ok ? "Server returned an invalid response." : `Server returned ${response.status}.`);
  }
}

function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [quiz, setQuiz] = useState(null);
  const [quizMessage, setQuizMessage] = useState("");
  const [answers, setAnswers] = useState({});
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [activeTab, setActiveTab] = useState("quiz");
  const [currentAffairs, setCurrentAffairs] = useState([]);
  const [currentAffairsSource, setCurrentAffairsSource] = useState("");
  const [currentAffairsLoading, setCurrentAffairsLoading] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [jobQuery, setJobQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [bank, setBank] = useState({ questions: [], count: 0 });
  const [bankMessage, setBankMessage] = useState("");
  const [adminQuestion, setAdminQuestion] = useState(DEFAULT_ADMIN_QUESTION);
  const [adminAuth, setAdminAuth] = useState(() => getStoredAdminAuth());
  const [adminCredentials, setAdminCredentials] = useState({
    email: adminAuth?.email || "admin@123",
    password: adminAuth?.password || ""
  });

  useEffect(() => {
    loadCurrentAffairs();
    fetch(`${API_BASE}/api/jobs?limit=8`)
      .then((res) => res.json())
      .then((data) => setJobs(data.items || []))
      .catch(() => setJobs([]));
    loadQuestionBank();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const remainingSeconds = useMemo(() => {
    if (!quiz || !startedAt) return settings.minutes * 60;
    return Math.max(0, quiz.minutes * 60 - Math.floor((now - startedAt) / 1000));
  }, [now, quiz, settings.minutes, startedAt]);

  const score = useMemo(() => {
    if (!quiz?.questions?.length) return 0;
    return quiz.questions.reduce((total, question) => total + (answers[question.id] === question.answer ? 1 : 0), 0);
  }, [answers, quiz]);

  async function loadCurrentAffairs() {
    setCurrentAffairsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/current-affairs?limit=16`);
      const data = await response.json();
      setCurrentAffairs(data.items || []);
      setCurrentAffairsSource(data.source || "PIB RSS");
    } catch {
      setCurrentAffairs([]);
      setCurrentAffairsSource("Unable to load");
    } finally {
      setCurrentAffairsLoading(false);
    }
  }

  async function startQuiz() {
    setLoading(true);
    setQuizMessage("");

    try {
      const response = await fetch(`${API_BASE}/api/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      const data = await readJsonResponse(response);

      if (!response.ok) {
        throw new Error(data.error || "Unable to generate quiz.");
      }

      if (!Array.isArray(data.questions) || !data.questions.length) {
        throw new Error(data.error || "No questions were returned. Add questions in the admin section or try again.");
      }

      setQuiz(data);
      setAnswers({});
      setStartedAt(Date.now());
      setQuizMessage(data.warning || "");
    } catch (error) {
      setQuiz(null);
      setStartedAt(null);
      setQuizMessage(error.message || "Unable to generate quiz.");
    } finally {
      setLoading(false);
    }
  }

  async function searchJobs(event) {
    event.preventDefault();
    const response = await fetch(`${API_BASE}/api/jobs?limit=12&q=${encodeURIComponent(jobQuery)}`);
    const data = await response.json();
    setJobs(data.items || []);
  }

  async function loadQuestionBank() {
    const response = await fetch(`${API_BASE}/api/question-bank`);
    const data = await response.json();
    setBank(data);
  }

  async function loginAdmin(event) {
    event.preventDefault();
    setBankMessage("Checking admin credentials...");
    const response = await fetch(`${API_BASE}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(adminCredentials)
    });
    const data = await response.json();

    if (!response.ok) {
      setBankMessage(data.error || "Invalid admin credentials.");
      return;
    }

    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminCredentials));
    setAdminAuth(adminCredentials);
    setBankMessage("Admin access enabled.");
  }

  function logoutAdmin() {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setAdminAuth(null);
    setAdminCredentials({ email: "admin@123", password: "" });
    setBankMessage("Admin logged out.");
  }

  function updateAdminOption(index, value) {
    const options = [...adminQuestion.options];
    options[index] = value;
    setAdminQuestion({ ...adminQuestion, options });
  }

  async function saveAdminQuestion(event) {
    event.preventDefault();
    setBankMessage("Saving...");
    const response = await fetch(`${API_BASE}/api/question-bank`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...createAdminHeader(adminAuth) },
      body: JSON.stringify(adminQuestion)
    });
    const data = await response.json();

    if (!response.ok) {
      setBankMessage(data.error || "Unable to save question.");
      return;
    }

    setBankMessage(`Question saved.${describeGithubSync(data.githubSync)}`);
    setAdminQuestion(resetAdminQuestion);
    loadQuestionBank();
  }

  async function handleImportQuestions(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setBankMessage("Uploading question file...");
      const text = await file.text();
      const parsed = JSON.parse(text);
      const questions = Array.isArray(parsed) ? parsed : parsed.questions;
      const response = await fetch(`${API_BASE}/api/question-bank/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...createAdminHeader(adminAuth) },
        body: JSON.stringify({ questions })
      });
      const data = await response.json();

      if (!response.ok) {
        setBankMessage(data.error || "Question upload failed.");
        return;
      }

      setBankMessage(`Uploaded ${data.imported} questions.${describeGithubSync(data.githubSync)}`);
      loadQuestionBank();
    } catch {
      setBankMessage("Upload failed. Select a valid JSON file.");
    } finally {
      event.target.value = "";
    }
  }

  async function syncQuestionBankToGithub() {
    setBankMessage("Syncing to GitHub...");
    const response = await fetch(`${API_BASE}/api/question-bank/github-sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...createAdminHeader(adminAuth) },
      body: JSON.stringify({ message: "Update curated question bank" })
    });
    const data = await response.json();
    setBankMessage(response.ok ? `Synced to GitHub: ${data.commit || data.content}` : data.error || "GitHub sync failed.");
  }

  const timeLabel = `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`;

  return (
    <main>
      <section className="app-shell">
        <AppHeader activeTab={activeTab} setActiveTab={setActiveTab} timeLabel={timeLabel} />

        {activeTab === "quiz" && (
          <QuizTab
            answers={answers}
            loading={loading}
            quiz={quiz}
            score={score}
            settings={settings}
            quizMessage={quizMessage}
            setAnswers={setAnswers}
            setSettings={setSettings}
            startQuiz={startQuiz}
          />
        )}

        {activeTab === "bank" && (
          <BankTab
            adminAuth={adminAuth}
            adminCredentials={adminCredentials}
            adminQuestion={adminQuestion}
            bank={bank}
            bankMessage={bankMessage}
            handleImportQuestions={handleImportQuestions}
            loginAdmin={loginAdmin}
            logoutAdmin={logoutAdmin}
            loadQuestionBank={loadQuestionBank}
            saveAdminQuestion={saveAdminQuestion}
            setAdminCredentials={setAdminCredentials}
            setAdminQuestion={setAdminQuestion}
            syncQuestionBankToGithub={syncQuestionBankToGithub}
            updateAdminOption={updateAdminOption}
          />
        )}

        {activeTab === "current" && (
          <CurrentAffairsTab
            currentAffairs={currentAffairs}
            currentAffairsLoading={currentAffairsLoading}
            currentAffairsSource={currentAffairsSource}
            loadCurrentAffairs={loadCurrentAffairs}
          />
        )}

        {activeTab === "jobs" && (
          <JobsTab jobQuery={jobQuery} jobs={jobs} searchJobs={searchJobs} setJobQuery={setJobQuery} />
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
