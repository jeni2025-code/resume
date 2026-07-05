"use client";
import { useState, useRef } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "https://jeni2025-resume-maker-api.hf.space";

export default function JobMatcher({ resumeData }) {
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleMatch = async () => {
    if (!jobDesc.trim()) return setError("Please paste a job description.");
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/match/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: resumeData, jobDescription: jobDesc }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setError("Could not connect to backend. Make sure the FastAPI server is running.");
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score) => {
    if (score >= 75) return "#22c55e";
    if (score >= 50) return "#f59e0b";
    return "#ef4444";
  };

  const scoreLabel = (score) => {
    if (score >= 75) return "Strong Match";
    if (score >= 50) return "Moderate Match";
    return "Weak Match";
  };

  return (
    <div className="feature-container">
      <div className="feature-header">
        <span className="feature-icon">🎯</span>
        <div>
          <h2>Job Description Matcher</h2>
          <p>Paste a job description to see how well your resume matches it.</p>
        </div>
      </div>

      <div className="form-group">
        <label>Job Description</label>
        <textarea
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          rows={10}
          placeholder="Paste the full job description here...&#10;&#10;Example:&#10;We are looking for a Senior Software Engineer with experience in Python, React, and cloud infrastructure. The ideal candidate will have 3+ years building scalable APIs..."
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <button className="btn-primary" onClick={handleMatch} disabled={loading}>
        {loading ? "Analyzing…" : "🔍 Analyze Match"}
      </button>

      {result && (
        <div className="match-results">
          {/* Score Circle */}
          <div className="score-card">
            <div
              className="score-circle"
              style={{ "--score-color": scoreColor(result.score) }}
            >
              <span className="score-number">{result.score}</span>
              <span className="score-pct">%</span>
            </div>
            <div className="score-label" style={{ color: scoreColor(result.score) }}>
              {scoreLabel(result.score)}
            </div>
          </div>

          <div className="match-grid">
            {/* Strengths */}
            <div className="match-card match-card--green">
              <h3>✅ Strengths</h3>
              <ul>
                {result.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            {/* Suggestions */}
            <div className="match-card match-card--amber">
              <h3>💡 Suggestions</h3>
              <ul>
                {result.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Keyword breakdown */}
          <div className="keyword-section">
            <div className="keyword-group">
              <h4>✅ Matched Keywords ({result.matchedKeywords.length})</h4>
              <div className="keyword-tags keyword-tags--green">
                {result.matchedKeywords.map((k, i) => (
                  <span key={i} className="ktag ktag--green">{k}</span>
                ))}
              </div>
            </div>
            <div className="keyword-group">
              <h4>❌ Missing Keywords ({result.missingKeywords.length})</h4>
              <div className="keyword-tags keyword-tags--red">
                {result.missingKeywords.length > 0
                  ? result.missingKeywords.map((k, i) => (
                      <span key={i} className="ktag ktag--red">{k}</span>
                    ))
                  : <span className="no-missing">No critical missing keywords!</span>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
