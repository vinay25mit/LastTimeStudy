import { CalendarDays, CheckCircle2, RotateCcw, Settings2 } from "lucide-react";
import { SUBJECT_OPTIONS } from "../constants";

export function QuizTab({
  answers,
  loading,
  quiz,
  quizMessage,
  score,
  settings,
  setAnswers,
  setSettings,
  startQuiz
}) {
  function toggleSubject(subjectId) {
    const exists = settings.subjects.includes(subjectId);
    const subjects = exists
      ? settings.subjects.filter((subject) => subject !== subjectId)
      : [...settings.subjects, subjectId];
    setSettings({ ...settings, subjects: subjects.length ? subjects : [subjectId] });
  }

  return (
    <div className="workspace">
      <aside className="control-panel">
        <div className="panel-heading">
          <Settings2 size={18} />
          <h2>Quiz setup</h2>
        </div>

        <label>
          Test cycle
          <select value={settings.mode} onChange={(event) => setSettings({ ...settings, mode: event.target.value })}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </label>

        <label>
          Exam level
          <select value={settings.level} onChange={(event) => setSettings({ ...settings, level: event.target.value })}>
            <option value="bpsc">BPSC level</option>
            <option value="upsc">UPSC level</option>
          </select>
        </label>

        <label>
          Questions
          <input type="number" min="5" max="50" value={settings.count} onChange={(event) => setSettings({ ...settings, count: event.target.value })} />
        </label>

        <label>
          Time in minutes
          <input type="number" min="5" max="180" value={settings.minutes} onChange={(event) => setSettings({ ...settings, minutes: event.target.value })} />
        </label>

        <label>
          Difficulty
          <select value={settings.difficulty} onChange={(event) => setSettings({ ...settings, difficulty: event.target.value })}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>

        <div className="subject-group">
          <div className="subject-heading">
            <span>Subjects</span>
            <button type="button" onClick={() => setSettings({ ...settings, subjects: SUBJECT_OPTIONS.map((subject) => subject.id) })}>All</button>
            <button type="button" onClick={() => setSettings({ ...settings, subjects: ["current-affairs"] })}>Current affairs only</button>
          </div>
          <div className="subject-list">
            {SUBJECT_OPTIONS.map((subject) => (
              <label className="subject-option" key={subject.id}>
                <input
                  type="checkbox"
                  checked={settings.subjects.includes(subject.id)}
                  onChange={() => toggleSubject(subject.id)}
                />
                <span>{subject.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button className="primary" onClick={startQuiz} disabled={loading}>
          <CalendarDays size={18} />
          {loading ? "Generating..." : "Generate test"}
        </button>

        {quiz?.questions?.length > 0 && (
          <div className="score-box">
            <CheckCircle2 size={18} />
            <span>{score}/{quiz.questions.length} answered correctly</span>
          </div>
        )}
      </aside>

      <section className="quiz-panel">
        {!quiz ? (
          <div className="empty-state">
            <h2>Set your test and begin</h2>
            <p>Questions are generated from live source APIs for the selected subjects and exam level.</p>
            {quizMessage && <p className="error-text">{quizMessage}</p>}
          </div>
        ) : (
          <>
            <div className="quiz-title">
              <div>
                <p className="eyebrow">{quiz.level?.toUpperCase()} - {quiz.mode} quiz - {quiz.difficulty}</p>
                <h2>{quiz.questions.length} questions</h2>
                {quizMessage && <p className="muted">{quizMessage}</p>}
              </div>
              <button className="ghost" onClick={startQuiz}>
                <RotateCcw size={17} />
                Regenerate
              </button>
            </div>

            <div className="questions">
              {(quiz.questions || []).map((question) => (
                <article className="question-card" key={question.id}>
                  <div className="question-meta">
                    <span>Q{question.serial}</span>
                    <span>{question.topic}</span>
                    <span>{question.levels?.join("/")?.toUpperCase()}</span>
                  </div>
                  <h3>{question.question}</h3>
                  <div className="options">
                    {(question.options || []).map((option) => {
                      const selected = answers[question.id] === option;
                      const correct = selected && option === question.answer;
                      const wrong = selected && option !== question.answer;
                      return (
                        <button
                          className={`option ${selected ? "selected" : ""} ${correct ? "correct" : ""} ${wrong ? "wrong" : ""}`}
                          key={option}
                          onClick={() => setAnswers({ ...answers, [question.id]: option })}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {answers[question.id] && <p className="explanation">{question.explanation}</p>}
                  {question.sourceUrl && (
                    <a className="source-link" href={question.sourceUrl} target="_blank" rel="noreferrer">
                      Source
                    </a>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
