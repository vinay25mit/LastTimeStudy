import { Lock, LogOut, RefreshCw, Save, Upload } from "lucide-react";
import { SUBJECT_OPTIONS } from "../constants";

export function BankTab({
  adminAuth,
  adminCredentials,
  adminQuestion,
  bank,
  bankMessage,
  handleImportQuestions,
  loginAdmin,
  logoutAdmin,
  loadQuestionBank,
  saveAdminQuestion,
  setAdminCredentials,
  setAdminQuestion,
  syncQuestionBankToGithub,
  updateAdminOption
}) {
  return (
    <section className="bank-layout">
      <div className="feed-panel">
        <div className="section-title">
          <Save size={19} />
          <div>
            <h2>Question bank</h2>
            <p>{bank.count || 0} maintained questions</p>
          </div>
        </div>
        <div className="bank-actions">
          <button className="refresh-button" onClick={loadQuestionBank}>
            <RefreshCw size={17} />
            Refresh
          </button>
          {adminAuth && (
            <button className="refresh-button" onClick={syncQuestionBankToGithub}>
              <Save size={17} />
              Sync GitHub
            </button>
          )}
        </div>
        {bankMessage && <p className="muted">{bankMessage}</p>}
        <div className="bank-list">
          {(bank.questions || []).slice(0, 30).map((item) => (
            <article className="bank-item" key={item.id}>
              <div className="question-meta">
                <span>{item.exam}</span>
                <span>{item.year || "Year NA"}</span>
                <span>{item.topic}</span>
                <span>{item.status}</span>
              </div>
              <strong>{item.question}</strong>
              <small>{item.subject} - {item.level?.toUpperCase()} - {item.difficulty}</small>
            </article>
          ))}
        </div>
      </div>

      {!adminAuth ? (
        <form className="feed-panel admin-form" onSubmit={loginAdmin}>
          <div className="section-title">
            <Lock size={19} />
            <h2>Admin login</h2>
          </div>
          <label>
            Email
            <input
              value={adminCredentials.email}
              onChange={(event) => setAdminCredentials({ ...adminCredentials, email: event.target.value })}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={adminCredentials.password}
              onChange={(event) => setAdminCredentials({ ...adminCredentials, password: event.target.value })}
            />
          </label>
          <button className="primary">
            <Lock size={18} />
            Login
          </button>
        </form>
      ) : (
        <form className="feed-panel admin-form" onSubmit={saveAdminQuestion}>
          <div className="section-title split-title">
            <div className="title-inline">
              <Save size={19} />
              <h2>Add verified question</h2>
            </div>
            <button type="button" className="icon-button" onClick={logoutAdmin} title="Logout admin">
              <LogOut size={17} />
            </button>
          </div>
          <label className="upload-drop">
            <Upload size={18} />
            <span>Upload JSON question file</span>
            <input type="file" accept="application/json,.json" onChange={handleImportQuestions} />
          </label>
          <div className="form-grid">
            <label>
              Exam
              <input value={adminQuestion.exam} onChange={(event) => setAdminQuestion({ ...adminQuestion, exam: event.target.value })} />
            </label>
            <label>
              Year
              <input value={adminQuestion.year} onChange={(event) => setAdminQuestion({ ...adminQuestion, year: event.target.value })} />
            </label>
            <label>
              Paper
              <input value={adminQuestion.paper} onChange={(event) => setAdminQuestion({ ...adminQuestion, paper: event.target.value })} />
            </label>
            <label>
              Subject
              <select value={adminQuestion.subject} onChange={(event) => setAdminQuestion({ ...adminQuestion, subject: event.target.value })}>
                {SUBJECT_OPTIONS.map((subject) => <option value={subject.id} key={subject.id}>{subject.label}</option>)}
              </select>
            </label>
            <label>
              Level
              <select value={adminQuestion.level} onChange={(event) => setAdminQuestion({ ...adminQuestion, level: event.target.value })}>
                <option value="bpsc">BPSC</option>
                <option value="upsc">UPSC</option>
              </select>
            </label>
            <label>
              Difficulty
              <select value={adminQuestion.difficulty} onChange={(event) => setAdminQuestion({ ...adminQuestion, difficulty: event.target.value })}>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
          </div>
          <label>
            Topic
            <input value={adminQuestion.topic} onChange={(event) => setAdminQuestion({ ...adminQuestion, topic: event.target.value })} />
          </label>
          <label>
            Question
            <textarea value={adminQuestion.question} onChange={(event) => setAdminQuestion({ ...adminQuestion, question: event.target.value })} />
          </label>
          <div className="form-grid">
            {adminQuestion.options.map((option, index) => (
              <label key={index}>
                Option {index + 1}
                <input value={option} onChange={(event) => updateAdminOption(index, event.target.value)} />
              </label>
            ))}
          </div>
          <label>
            Correct answer
            <select value={adminQuestion.answer} onChange={(event) => setAdminQuestion({ ...adminQuestion, answer: event.target.value })}>
              <option value="">Select answer</option>
              {adminQuestion.options.filter(Boolean).map((option) => <option value={option} key={option}>{option}</option>)}
            </select>
          </label>
          <label>
            Explanation
            <textarea value={adminQuestion.explanation} onChange={(event) => setAdminQuestion({ ...adminQuestion, explanation: event.target.value })} />
          </label>
          <label>
            Source URL
            <input value={adminQuestion.sourceUrl} onChange={(event) => setAdminQuestion({ ...adminQuestion, sourceUrl: event.target.value })} />
          </label>
          <button className="primary">
            <Save size={18} />
            Save question
          </button>
        </form>
      )}
    </section>
  );
}
