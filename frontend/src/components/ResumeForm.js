"use client";
import { useState, useCallback } from "react";

const ICONS = {
  person: "👤",
  work: "💼",
  education: "🎓",
  skills: "⚡",
  add: "+",
};

function FormGroup({ label, children }) {
  return (
    <div className="form-group">
      <label>{label}</label>
      {children}
    </div>
  );
}

export default function ResumeForm({ data, onUpdate, onSave }) {
  const [skillInput, setSkillInput] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handlePersonal = (e) => {
    const { name, value } = e.target;
    onUpdate({ ...data, [name]: value });
  };

  // --- Experience ---
  const addExp = () => {
    onUpdate({
      ...data,
      experience: [
        ...data.experience,
        { company: "", position: "", startDate: "", endDate: "", description: "" },
      ],
    });
  };

  const removeExp = (i) => {
    const updated = data.experience.filter((_, idx) => idx !== i);
    onUpdate({ ...data, experience: updated });
  };

  const handleExp = (i, e) => {
    const { name, value } = e.target;
    const updated = data.experience.map((exp, idx) =>
      idx === i ? { ...exp, [name]: value } : exp
    );
    onUpdate({ ...data, experience: updated });
  };

  // --- Education ---
  const addEdu = () => {
    onUpdate({
      ...data,
      education: [
        ...data.education,
        { institution: "", degree: "", startDate: "", endDate: "" },
      ],
    });
  };

  const removeEdu = (i) => {
    const updated = data.education.filter((_, idx) => idx !== i);
    onUpdate({ ...data, education: updated });
  };

  const handleEdu = (i, e) => {
    const { name, value } = e.target;
    const updated = data.education.map((edu, idx) =>
      idx === i ? { ...edu, [name]: value } : edu
    );
    onUpdate({ ...data, education: updated });
  };

  // --- Skills ---
  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !data.skills.includes(trimmed)) {
      onUpdate({ ...data, skills: [...data.skills, trimmed] });
      setSkillInput("");
    }
  };

  const removeSkill = (skill) => {
    onUpdate({ ...data, skills: data.skills.filter((s) => s !== skill) });
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  };

  // --- Save ---
  const handleSave = async () => {
    try {
      const API = process.env.NEXT_PUBLIC_API_URL || "https://jeni2025-resume-maker-api.hf.space";
      const res = await fetch(`${API}/resumes/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        showToast("✅ Resume saved to database!", "success");
      } else {
        showToast("❌ Failed to save resume.", "error");
      }
    } catch {
      showToast("⚠️ Could not connect to backend.", "error");
    }
  };

  return (
    <>
      {/* Personal Info */}
      <div className="form-section">
        <div className="section-title">
          <span>{ICONS.person}</span> Personal Information
        </div>
        <div className="form-row">
          <FormGroup label="Full Name">
            <input name="fullName" value={data.fullName} onChange={handlePersonal} placeholder="Jane Doe" />
          </FormGroup>
          <FormGroup label="Email">
            <input name="email" value={data.email} onChange={handlePersonal} placeholder="jane@example.com" />
          </FormGroup>
        </div>
        <div className="form-row">
          <FormGroup label="Phone">
            <input name="phone" value={data.phone} onChange={handlePersonal} placeholder="(555) 000-1234" />
          </FormGroup>
          <FormGroup label="Location">
            <input name="location" value={data.location} onChange={handlePersonal} placeholder="San Francisco, CA" />
          </FormGroup>
        </div>
        <FormGroup label="Professional Summary">
          <textarea
            name="summary"
            value={data.summary}
            onChange={handlePersonal}
            rows={4}
            placeholder="A brief summary of your career goals and top skills..."
          />
        </FormGroup>
      </div>

      {/* Experience */}
      <div className="form-section">
        <div className="section-title">
          <span>{ICONS.work}</span> Work Experience
        </div>
        {data.experience.map((exp, i) => (
          <div className="entry-card" key={i}>
            <button className="remove-btn" onClick={() => removeExp(i)}>✕ Remove</button>
            <div className="form-row">
              <FormGroup label="Position">
                <input name="position" value={exp.position} onChange={(e) => handleExp(i, e)} placeholder="Software Engineer" />
              </FormGroup>
              <FormGroup label="Company">
                <input name="company" value={exp.company} onChange={(e) => handleExp(i, e)} placeholder="Acme Corp" />
              </FormGroup>
            </div>
            <div className="form-row">
              <FormGroup label="Start Date">
                <input name="startDate" value={exp.startDate} onChange={(e) => handleExp(i, e)} placeholder="Jan 2021" />
              </FormGroup>
              <FormGroup label="End Date">
                <input name="endDate" value={exp.endDate} onChange={(e) => handleExp(i, e)} placeholder="Present" />
              </FormGroup>
            </div>
            <FormGroup label="Description">
              <textarea
                name="description"
                value={exp.description}
                onChange={(e) => handleExp(i, e)}
                rows={3}
                placeholder="Describe your key responsibilities and achievements..."
              />
            </FormGroup>
          </div>
        ))}
        <button className="add-btn" onClick={addExp}>
          <span>{ICONS.add}</span> Add Experience
        </button>
      </div>

      {/* Education */}
      <div className="form-section">
        <div className="section-title">
          <span>{ICONS.education}</span> Education
        </div>
        {data.education.map((edu, i) => (
          <div className="entry-card" key={i}>
            <button className="remove-btn" onClick={() => removeEdu(i)}>✕ Remove</button>
            <div className="form-row">
              <FormGroup label="Degree / Program">
                <input name="degree" value={edu.degree} onChange={(e) => handleEdu(i, e)} placeholder="B.S. Computer Science" />
              </FormGroup>
              <FormGroup label="Institution">
                <input name="institution" value={edu.institution} onChange={(e) => handleEdu(i, e)} placeholder="MIT" />
              </FormGroup>
            </div>
            <div className="form-row">
              <FormGroup label="Start Date">
                <input name="startDate" value={edu.startDate} onChange={(e) => handleEdu(i, e)} placeholder="Aug 2017" />
              </FormGroup>
              <FormGroup label="End Date">
                <input name="endDate" value={edu.endDate} onChange={(e) => handleEdu(i, e)} placeholder="May 2021" />
              </FormGroup>
            </div>
          </div>
        ))}
        <button className="add-btn" onClick={addEdu}>
          <span>{ICONS.add}</span> Add Education
        </button>
      </div>

      {/* Skills */}
      <div className="form-section">
        <div className="section-title">
          <span>{ICONS.skills}</span> Skills
        </div>
        <div className="skills-wrapper">
          {data.skills.map((skill, i) => (
            <span className="skill-tag" key={i}>
              {skill}
              <button onClick={() => removeSkill(skill)}>×</button>
            </span>
          ))}
          {data.skills.length === 0 && (
            <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No skills added yet.</span>
          )}
        </div>
        <div className="skill-input-row">
          <input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleSkillKeyDown}
            placeholder="Type a skill and press Enter or Add..."
          />
          <button onClick={addSkill}>Add</button>
        </div>
      </div>

      {/* Action Bar */}
      <div className="action-bar">
        <button className="btn-primary" onClick={handleSave}>
          💾 Save Resume
        </button>
        <button className="btn-secondary" onClick={() => window.print()}>
          🖨️ Export PDF
        </button>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.type}`}>{toast.msg}</div>
      )}
    </>
  );
}
