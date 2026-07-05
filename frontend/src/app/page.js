"use client";
import { useState } from "react";
import ResumeForm from "../components/ResumeForm";
import ResumePreview from "../components/ResumePreview";

const DEFAULT_DATA = {
  fullName: "Alex Johnson",
  email: "alex@example.com",
  phone: "(555) 123-4567",
  location: "San Francisco, CA",
  summary:
    "Passionate Full-Stack Developer with 5+ years of experience building scalable web applications. Strong expertise in React, Next.js, and Python backend systems. Proven track record of delivering high-quality software on time.",
  experience: [
    {
      company: "Tech Innovators Inc.",
      position: "Senior Software Engineer",
      startDate: "2022-01",
      endDate: "Present",
      description:
        "Led a team of 5 engineers to rebuild the core platform into microservices using FastAPI and React. Reduced API response times by 40% and improved deployment frequency from monthly to weekly.",
    },
    {
      company: "StartupXYZ",
      position: "Full-Stack Developer",
      startDate: "2019-06",
      endDate: "2021-12",
      description:
        "Built and maintained customer-facing React applications and REST APIs in Node.js. Collaborated with product and design to ship 3 major features serving 50k+ daily active users.",
    },
  ],
  education: [
    {
      institution: "University of Technology",
      degree: "B.S. Computer Science",
      startDate: "2015-08",
      endDate: "2019-05",
    },
  ],
  skills: [
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Python",
    "FastAPI",
    "PostgreSQL",
    "Docker",
    "Git",
  ],
};

export default function Home() {
  const [resumeData, setResumeData] = useState(DEFAULT_DATA);

  return (
    <div className="app-container">
      {/* Left: Form */}
      <aside className="app-sidebar">
        <div className="sidebar-header">
          <h1>Resume Maker</h1>
          <p>Build your professional portfolio in minutes.</p>
        </div>
        <div className="sidebar-content">
          <ResumeForm
            data={resumeData}
            onUpdate={setResumeData}
          />
        </div>
      </aside>

      {/* Right: Preview */}
      <main className="app-preview">
        <div className="preview-toolbar">
          <button className="preview-toolbar-btn print" onClick={() => window.print()}>
            🖨️ Export as PDF
          </button>
        </div>
        <ResumePreview data={resumeData} />
      </main>
    </div>
  );
}
