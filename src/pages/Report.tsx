import { useEffect, useState } from "react";
import { interviewStore, ReportData } from "../store/interviewStore";
import { getReport } from "../services/interviewApi";

export default function Report() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const sessionId = interviewStore.getState().sessionId;
    if (!sessionId) {
      setError("No interview session found");
      setLoading(false);
      return;
    }

    getReport(sessionId)
      .then((data) => {
        setReport(data);
        interviewStore.setState({ report: data });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleNewInterview = () => {
    interviewStore.reset();
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="page page--report">
        <div className="report-loading">
          <div className="spinner"></div>
          <h2>Generating Report...</h2>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="page page--report">
        <div className="report-error">
          <h2>⚠️ Error</h2>
          <p>{error || "Could not load report"}</p>
          <button className="btn btn--primary" onClick={handleNewInterview}>
            Start New Interview
          </button>
        </div>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return "#22c55e";
    if (score >= 6) return "#f59e0b";
    if (score >= 4) return "#f97316";
    return "#ef4444";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 8) return "Excellent";
    if (score >= 6) return "Good";
    if (score >= 4) return "Average";
    return "Needs Work";
  };

  return (
    <div className="page page--report">
      <div className="report-container">
        <div className="report-header">
          <h1>📋 Interview Report</h1>
          <p className="report-header__duration">
            Duration: {formatDuration(report.duration_seconds)}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="report-stats">
          <div className="stat-card">
            <div className="stat-card__value">{report.total_questions}</div>
            <div className="stat-card__label">Total Questions</div>
          </div>
          <div className="stat-card stat-card--success">
            <div className="stat-card__value">{report.answered}</div>
            <div className="stat-card__label">Answered</div>
          </div>
          <div className="stat-card stat-card--warning">
            <div className="stat-card__value">{report.skipped}</div>
            <div className="stat-card__label">Skipped</div>
          </div>
          <div className="stat-card stat-card--accent">
            <div className="stat-card__value">
              {report.average_score}
              <span className="stat-card__unit">/10</span>
            </div>
            <div className="stat-card__label">Average Score</div>
          </div>
        </div>

        {/* Overall Feedback */}
        <div className="report-feedback">
          <h2>💬 Overall Feedback</h2>
          <p>{report.overall_feedback}</p>
        </div>

        {/* Best Answer */}
        {report.best_answer && (
          <div className="report-highlight report-highlight--best">
            <h2>⭐ Best Answer</h2>
            <div className="report-highlight__question">
              Q{report.best_answer.question_number}: {report.best_answer.question}
            </div>
            <div className="report-highlight__answer">
              {report.best_answer.answer}
            </div>
            <div className="report-highlight__score">
              Score: {report.best_answer.score}/10 - {report.best_answer.feedback}
            </div>
          </div>
        )}

        {/* All Questions */}
        <div className="report-questions">
          <h2>📝 Question-by-Question Breakdown</h2>
          {report.results.map((result, index) => (
            <div
              key={index}
              className={`report-question-card ${
                result.skipped ? "report-question-card--skipped" : ""
              }`}
            >
              <div className="report-question-card__header">
                <span className="report-question-card__number">
                  Q{result.question_number}
                </span>
                <span
                  className="report-question-card__category"
                  style={{
                    backgroundColor:
                      {
                        technical: "#3b82f6",
                        behavioral: "#8b5cf6",
                        project: "#10b981",
                        skill: "#f59e0b",
                        general: "#6b7280",
                      }[result.category] || "#6b7280",
                  }}
                >
                  {result.category}
                </span>
                {!result.skipped && (
                  <span
                    className="report-question-card__score"
                    style={{ color: getScoreColor(result.score) }}
                  >
                    {result.score}/10 - {getScoreLabel(result.score)}
                  </span>
                )}
                {result.skipped && (
                  <span className="report-question-card__skipped-badge">
                    Skipped
                  </span>
                )}
              </div>
              <p className="report-question-card__question">{result.question}</p>
              {!result.skipped && result.answer && (
                <>
                  <p className="report-question-card__answer">
                    <strong>Your Answer:</strong> {result.answer}
                  </p>
                  <p className="report-question-card__feedback">
                    <strong>Feedback:</strong> {result.feedback}
                  </p>
                </>
              )}
            </div>
          ))}
        </div>

        <button
          className="btn btn--primary btn--large btn--full"
          onClick={handleNewInterview}
          style={{ marginTop: "2rem" }}
        >
          🔄 Start New Interview
        </button>
      </div>
    </div>
  );
}