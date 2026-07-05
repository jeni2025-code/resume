export default function ResumePreview({ data }) {
  const formatDate = (d) => {
    if (!d) return "";
    if (d.toLowerCase() === "present") return "Present";
    // Try to parse ISO-like format: 2021-01 → Jan 2021
    const parts = d.split("-");
    if (parts.length >= 2) {
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const m = parseInt(parts[1], 10) - 1;
      return `${months[m] || ""} ${parts[0]}`;
    }
    return d;
  };

  return (
    <div
      id="resume-preview"
      style={{
        width: "100%",
        maxWidth: "780px",
        backgroundColor: "white",
        color: "#1e293b",
        padding: "2.5rem 3rem",
        boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
        borderRadius: "8px",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        lineHeight: "1.6",
      }}
    >
      {/* ---- Header ---- */}
      <header style={{ borderBottom: "3px solid #6366f1", paddingBottom: "1.5rem", marginBottom: "1.75rem" }}>
        <h1
          style={{
            fontSize: "2.25rem",
            fontWeight: "800",
            color: "#0f172a",
            letterSpacing: "-0.5px",
            lineHeight: 1.2,
            marginBottom: "0.5rem",
          }}
        >
          {data.fullName || (
            <span style={{ color: "#94a3b8" }}>Your Name</span>
          )}
        </h1>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.35rem 1rem",
            color: "#64748b",
            fontSize: "0.875rem",
            fontWeight: "500",
          }}
        >
          {data.email && (
            <span>
              <span style={{ marginRight: "0.35rem" }}>📧</span>{data.email}
            </span>
          )}
          {data.phone && (
            <span>
              <span style={{ marginRight: "0.35rem" }}>📞</span>{data.phone}
            </span>
          )}
          {data.location && (
            <span>
              <span style={{ marginRight: "0.35rem" }}>📍</span>{data.location}
            </span>
          )}
        </div>
      </header>

      {/* ---- Summary ---- */}
      {data.summary && (
        <Section title="Summary">
          <p style={{ color: "#475569", fontSize: "0.925rem" }}>{data.summary}</p>
        </Section>
      )}

      {/* ---- Experience ---- */}
      {data.experience.length > 0 && (
        <Section title="Experience">
          {data.experience.map((exp, i) => (
            <div key={i} style={{ marginBottom: i < data.experience.length - 1 ? "1.5rem" : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h3 style={{ fontWeight: "700", fontSize: "1rem", color: "#0f172a" }}>
                    {exp.position || <em style={{ color: "#94a3b8" }}>Position</em>}
                  </h3>
                  <div style={{ fontWeight: "500", color: "#6366f1", fontSize: "0.9rem" }}>
                    {exp.company || <em style={{ color: "#94a3b8" }}>Company</em>}
                  </div>
                </div>
                {(exp.startDate || exp.endDate) && (
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "#64748b",
                      fontWeight: "500",
                      whiteSpace: "nowrap",
                      marginTop: "0.1rem",
                      paddingLeft: "1rem",
                    }}
                  >
                    {formatDate(exp.startDate)} {exp.startDate && exp.endDate ? "—" : ""} {formatDate(exp.endDate)}
                  </div>
                )}
              </div>
              {exp.description && (
                <p
                  style={{
                    marginTop: "0.5rem",
                    color: "#475569",
                    fontSize: "0.875rem",
                    lineHeight: "1.65",
                  }}
                >
                  {exp.description}
                </p>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* ---- Education ---- */}
      {data.education.length > 0 && (
        <Section title="Education">
          {data.education.map((edu, i) => (
            <div key={i} style={{ marginBottom: i < data.education.length - 1 ? "1rem" : 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h3 style={{ fontWeight: "700", fontSize: "1rem", color: "#0f172a" }}>
                    {edu.degree || <em style={{ color: "#94a3b8" }}>Degree</em>}
                  </h3>
                  <div style={{ color: "#475569", fontSize: "0.9rem" }}>
                    {edu.institution || <em style={{ color: "#94a3b8" }}>Institution</em>}
                  </div>
                </div>
                {(edu.startDate || edu.endDate) && (
                  <div style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: "500", whiteSpace: "nowrap", paddingLeft: "1rem" }}>
                    {formatDate(edu.startDate)} {edu.startDate && edu.endDate ? "—" : ""} {formatDate(edu.endDate)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </Section>
      )}

      {/* ---- Skills ---- */}
      {data.skills.length > 0 && (
        <Section title="Skills">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {data.skills.map((skill, i) => (
              <span
                key={i}
                style={{
                  background: "#f0f4ff",
                  color: "#4f46e5",
                  border: "1px solid #c7d2fe",
                  borderRadius: "999px",
                  padding: "0.25rem 0.85rem",
                  fontSize: "0.8rem",
                  fontWeight: "600",
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: "1.75rem" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.6rem",
          marginBottom: "0.9rem",
        }}
      >
        <h2
          style={{
            fontSize: "0.75rem",
            fontWeight: "800",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "#6366f1",
          }}
        >
          {title}
        </h2>
        <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
      </div>
      {children}
    </div>
  );
}
