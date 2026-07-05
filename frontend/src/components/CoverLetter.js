"use client";
import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "https://jeni2025-resume-maker-api.hf.space";

export default function CoverLetter({ resumeData }) {
  const [jobDesc, setJobDesc] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [tone, setTone] = useState("professional");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!jobDesc.trim()) return setError("Please paste the job description.");
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/cover-letter/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: resumeData,
          jobDescription: jobDesc,
          companyName: companyName || "the company",
          tone,
        }),
      });
      const data = await res.json();
      setResult(data.coverLetter);
    } catch {
      setError("Could not connect to backend. Make sure the FastAPI server is running.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cover_letter.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="feature-container">
      <div className="feature-header">
        <span className="feature-icon">📝</span>
        <div>
          <h2>Cover Letter Generator</h2>
          <p>Generate a tailored cover letter from your resume and the job description.</p>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Company Name</label>
          <input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g. Google, Amazon..."
          />
        </div>
        <div className="form-group">
          <label>Tone</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              color: "var(--text)",
              padding: "0.65rem 0.85rem",
              fontFamily: "inherit",
              fontSize: "0.9rem",
              width: "100%",
              cursor: "pointer",
            }}
          >
            <option value="professional">Professional</option>
            <option value="enthusiastic">Enthusiastic</option>
            <option value="formal">Formal</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Job Description</label>
        <textarea
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          rows={8}
          placeholder="Paste the job description here to get a tailored cover letter..."
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <button className="btn-primary" onClick={generate} disabled={loading}>
        {loading ? "Generating…" : "✨ Generate Cover Letter"}
      </button>

      {result && (
        <div className="cover-letter-result">
          <div className="cover-letter-toolbar">
            <span style={{ fontWeight: 600, color: "var(--text-muted)", fontSize: "0.85rem" }}>
              ✅ Cover letter ready
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="btn-secondary" onClick={copyToClipboard}>
                {copied ? "✅ Copied!" : "📋 Copy"}
              </button>
              <button className="btn-secondary" onClick={downloadTxt}>
                ⬇️ Download .txt
              </button>
            </div>
          </div>
          <pre className="cover-letter-text">{result}</pre>
        </div>
      )}
    </div>
  );
}
