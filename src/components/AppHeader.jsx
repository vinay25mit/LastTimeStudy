import { Clock3 } from "lucide-react";

export function AppHeader({ activeTab, setActiveTab, timeLabel }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">BPSC civil services practice</p>
        <h1>Daily MCQ Generator</h1>
      </div>
      <div className="header-actions">
        <nav className="tabs" aria-label="Primary sections">
          <button className={activeTab === "quiz" ? "active" : ""} onClick={() => setActiveTab("quiz")}>Quiz</button>
          <button className={activeTab === "bank" ? "active" : ""} onClick={() => setActiveTab("bank")}>Question Bank</button>
          <button className={activeTab === "current" ? "active" : ""} onClick={() => setActiveTab("current")}>Current Affairs</button>
          <button className={activeTab === "jobs" ? "active" : ""} onClick={() => setActiveTab("jobs")}>Jobs</button>
        </nav>
        <div className="timer">
          <Clock3 size={18} />
          <span>{timeLabel}</span>
        </div>
      </div>
    </header>
  );
}
