export const API_BASE = import.meta.env.VITE_API_BASE || "";

export const SUBJECT_OPTIONS = [
  { id: "bihar-history", label: "Bihar History & Culture" },
  { id: "history", label: "Indian History" },
  { id: "polity", label: "Polity & Governance" },
  { id: "geography", label: "Geography" },
  { id: "economy", label: "Economy" },
  { id: "environment", label: "Environment" },
  { id: "science-tech", label: "Science & Technology" },
  { id: "current-affairs", label: "Current Affairs" }
];

export const DEFAULT_SETTINGS = {
  mode: "daily",
  count: 10,
  minutes: 15,
  difficulty: "medium",
  level: "bpsc",
  subjects: ["bihar-history", "polity", "geography", "economy", "current-affairs"]
};

export const DEFAULT_ADMIN_QUESTION = {
  exam: "BPSC",
  year: "",
  paper: "",
  subject: "polity",
  topic: "",
  level: "bpsc",
  difficulty: "medium",
  question: "",
  options: ["", "", "", ""],
  answer: "",
  explanation: "",
  sourceUrl: "",
  status: "approved"
};
