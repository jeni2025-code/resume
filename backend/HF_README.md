---
title: Resume Maker API
emoji: 📄
colorFrom: indigo
colorTo: purple
sdk: docker
pinned: false
license: mit
app_port: 7860
short_description: FastAPI backend for Resume Maker — job matching, ATS scoring, cover letter generation
---

# Resume Maker API 🚀

A FastAPI backend powering the **Resume Maker** portfolio application.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/resumes/` | Save a resume |
| `GET` | `/resumes/` | List all resumes |
| `GET` | `/resumes/{id}` | Get a resume by ID |
| `DELETE` | `/resumes/{id}` | Delete a resume |
| `POST` | `/match/` | Match resume vs job description |
| `POST` | `/analyze/` | ATS resume scoring |
| `POST` | `/cover-letter/` | Generate a cover letter |

## Interactive Docs

Visit `/docs` for the full Swagger UI.
