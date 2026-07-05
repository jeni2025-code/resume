"use client";
import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "https://jeni2025-resume-maker-api.hf.space";

export default function ATSAnalyzer({ resumeData }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/analyze/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: resumeData }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setError("Could not connect to backend. Make sure the FastAPI server is running.");
    } finally {
      setLoading(false);
    }
  };

  const gradeColor = (grade) => {
    const map = { A: "#22c55e", B: "#84cc16", C: "#f59e0b", D: "#f97316", F: "#ef4444" };
    return map[grade] || "#94a3b8";
  };

  const scoreBarColor = (score) => {
    if (score >= 75) return "#22c55e";
    if (score >= 50) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className="feature-container">
      <div className="feature-header">
        <span className="feature-icon">📊</span>
        <div>
          <h2>ATS Resume Analyzer</h2>
          <p>Check how well your resume performs against Applicant Tracking Systems.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <button className="btn-primary" onClick={analyze} disabled={loading}>
        {loading ? "Analyzing…" : "🔬 Analyze My Resume"}
      </button>

      {result && (
        <div className="ats-results">
          {/* Overall score */}
          <div className="ats-overall">
            <div className="ats-grade-card">
              <div className="ats-grade" style={{ color: gradeColor(result.grade) }}>
                {result.grade}
              </div>
              <div className="ats-score-label">ATS Grade</div>
            </div>
            <div className="ats-score-card">
              <div className="ats-score-number" style={{ color: scoreBarColor(result.overallScore) }}>
                {result.overallScore}<span style={{ fontSize: "1.5rem" }}>%</span>
              </div>
              <div className="ats-score-label">Overall Score</div>
            </div>
          </div>

          {/* Issues */}
          {result.topIssues.length > 0 && (
            <div className="alert alert-warning">
              <strong>⚠️ Top Issues to Fix:</strong>
              <ul style={{ marginTop: "0.5rem", paddingLeft: "1.25rem" }}>
                {result.topIssues.map((issue, i) => (
                  <li key={i} style={{ marginBottom: "0.25rem" }}>{issue}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Section scores */}
          <div className="section-scores">
            {result.sections.map((sec, i) => (
              <div className="section-score-card" key={i}>
                <div className="section-score-header">
                  <span className="section-score-name">{sec.section}</span>
                  <span className="section-score-value" style={{ color: scoreBarColor(sec.score) }}>
                    {sec.score}%
                  </span>
                </div>
                <div className="score-bar-track">
                  <div
                    className="score-bar-fill"
                    style={{
                      width: `${sec.score}%`,
                      background: scoreBarColor(sec.score),
                    }}
                  />
                </div>
                {sec.tips.length > 0 && (
                  <ul className="section-tips">
                    {sec.tips.map((tip, j) => (
                      <li key={j}>💡 {tip}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
