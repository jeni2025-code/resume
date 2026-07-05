"""
Resume Maker API — FastAPI Backend
Features:
  - CRUD for resumes (SQLite)
  - Job Description / Resume matching & keyword analysis
  - ATS (Applicant Tracking System) resume scoring
  - Cover letter generation
"""

import os
import re
import math
from collections import Counter
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models
import schemas
from database import SessionLocal, engine

# Create DB tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Resume Maker API",
    description="API for resume management, job matching, ATS scoring, and cover letter generation.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────────────────
#  DB Dependency
# ─────────────────────────────────────────────────────────
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ─────────────────────────────────────────────────────────
#  NLP Utilities (no external libraries required)
# ─────────────────────────────────────────────────────────

# Common stop words to ignore during keyword extraction
STOPWORDS = {
    "a","an","the","and","or","but","in","on","at","to","for","of","with",
    "by","from","as","is","was","are","were","be","been","being","have","has",
    "had","do","does","did","will","would","could","should","may","might",
    "shall","that","this","these","those","it","its","we","our","they",
    "their","you","your","i","my","me","him","her","us","them","who","which",
    "what","when","where","how","not","no","nor","so","yet","both","either",
    "each","more","most","other","such","only","than","too","very","just",
    "about","above","after","again","all","also","any","because","before",
    "between","during","few","further","here","if","into","more","once",
    "out","over","same","some","then","there","through","under","until",
    "up","well","while","work","worked","using","use","used","help",
    "helped","make","made","ensure","ensured","provide","provided",
}

def extract_keywords(text: str) -> set:
    """Extract meaningful keywords from text."""
    words = re.findall(r'\b[a-zA-Z][a-zA-Z0-9+#.-]{1,}\b', text.lower())
    return {w for w in words if w not in STOPWORDS and len(w) > 2}

def extract_resume_text(resume: schemas.ResumeCreate) -> str:
    """Flatten all resume text into a single string."""
    parts = [
        resume.fullName,
        resume.summary,
        " ".join(resume.skills),
    ]
    for exp in resume.experience:
        parts += [exp.position, exp.company, exp.description]
    for edu in resume.education:
        parts += [edu.degree, edu.institution]
    return " ".join(parts)

def extract_bigrams(text: str) -> set:
    """Extract 2-word technical phrases (e.g. 'machine learning')."""
    words = re.findall(r'\b[a-zA-Z][a-zA-Z0-9+#.-]{1,}\b', text.lower())
    return {f"{words[i]} {words[i+1]}" for i in range(len(words)-1)
            if words[i] not in STOPWORDS and words[i+1] not in STOPWORDS}

# Common tech / job keywords that carry higher weight
TECH_TERMS = {
    "python","java","javascript","typescript","react","next","vue","angular",
    "node","express","django","flask","fastapi","sql","postgresql","mysql",
    "mongodb","redis","docker","kubernetes","aws","gcp","azure","ci","cd",
    "git","github","agile","scrum","rest","api","graphql","machine","learning",
    "deep","neural","nlp","data","analysis","analytics","tensorflow","pytorch",
    "pandas","numpy","spark","hadoop","kafka","microservices","devops","linux",
    "html","css","tailwind","figma","ux","ui","testing","pytest","jest","kotlin",
    "swift","flutter","android","ios","mobile","cloud","security","blockchain",
}


# ─────────────────────────────────────────────────────────
#  Health Check
# ─────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "Resume Maker API v2.0"}


# ─────────────────────────────────────────────────────────
#  Resume CRUD
# ─────────────────────────────────────────────────────────
@app.post("/resumes/", response_model=schemas.ResumeOut, tags=["Resumes"])
def create_resume(resume: schemas.ResumeCreate, db: Session = Depends(get_db)):
    db_resume = models.Resume(
        fullName=resume.fullName,
        email=resume.email,
        phone=resume.phone,
        location=resume.location,
        summary=resume.summary,
    )
    for exp in resume.experience:
        db_resume.experience.append(models.Experience(**exp.model_dump()))
    for edu in resume.education:
        db_resume.education.append(models.Education(**edu.model_dump()))
    for skill_name in resume.skills:
        db_resume.skills.append(models.Skill(name=skill_name))

    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)
    return db_resume


@app.get("/resumes/", response_model=list[schemas.ResumeOut], tags=["Resumes"])
def list_resumes(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(models.Resume).offset(skip).limit(limit).all()


@app.get("/resumes/{resume_id}", response_model=schemas.ResumeOut, tags=["Resumes"])
def get_resume(resume_id: int, db: Session = Depends(get_db)):
    resume = db.query(models.Resume).filter(models.Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume


@app.delete("/resumes/{resume_id}", tags=["Resumes"])
def delete_resume(resume_id: int, db: Session = Depends(get_db)):
    resume = db.query(models.Resume).filter(models.Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    db.delete(resume)
    db.commit()
    return {"message": f"Resume {resume_id} deleted."}


# ─────────────────────────────────────────────────────────
#  Job Description Matching
# ─────────────────────────────────────────────────────────
@app.post("/match/", response_model=schemas.MatchResult, tags=["Analysis"])
def match_resume_to_job(request: schemas.MatchRequest):
    resume_text = extract_resume_text(request.resume)
    job_text = request.jobDescription

    # Extract keyword sets
    resume_words = extract_keywords(resume_text)
    job_words = extract_keywords(job_text)

    resume_bigrams = extract_bigrams(resume_text)
    job_bigrams = extract_bigrams(job_text)

    # Combined: single words + bigrams
    all_resume_tokens = resume_words | resume_bigrams
    all_job_tokens = job_words | job_bigrams

    # Filter job tokens to meaningful ones (avoid noise)
    meaningful_job_tokens = {
        t for t in all_job_tokens
        if any(tech in t for tech in TECH_TERMS) or len(t.split()) > 1
    } | {t for t in job_words if t in TECH_TERMS}

    if not meaningful_job_tokens:
        # Fallback: use all job keywords
        meaningful_job_tokens = all_job_tokens

    matched = meaningful_job_tokens & all_resume_tokens
    missing = meaningful_job_tokens - all_resume_tokens

    # Score
    if meaningful_job_tokens:
        raw_score = len(matched) / len(meaningful_job_tokens) * 100
    else:
        raw_score = 0

    # Bonus for skills section specifically matching
    skill_set = {s.lower() for s in request.resume.skills}
    skill_bonus = len(skill_set & all_job_tokens) * 2
    score = min(100, int(raw_score + skill_bonus))

    # Suggestions
    suggestions = []
    if score < 40:
        suggestions.append("Your resume is a weak match. Tailor your skills and summary closely to the job description.")
    if score < 60:
        suggestions.append("Add missing keywords naturally to your experience bullet points and summary.")
    if not request.resume.summary:
        suggestions.append("Add a professional summary that directly addresses the role requirements.")
    top_missing = sorted(missing, key=lambda x: (x in TECH_TERMS, len(x)), reverse=True)[:5]
    if top_missing:
        suggestions.append(f"Consider adding these to your resume: {', '.join(top_missing)}.")
    if len(request.resume.skills) < 5:
        suggestions.append("Expand your skills section with more relevant technologies from the job posting.")
    if score >= 75:
        suggestions.append("Strong match! Make sure your experience bullet points include quantified achievements.")

    # Strengths
    strengths = []
    if score >= 70:
        strengths.append(f"High keyword match ({score}%) — your profile aligns well with this role.")
    if len(matched) > 5:
        strengths.append(f"{len(matched)} matched keywords found across your resume.")
    if request.resume.experience:
        strengths.append(f"{len(request.resume.experience)} experience entr{'y' if len(request.resume.experience)==1 else 'ies'} demonstrating relevant work history.")
    if skill_set & all_job_tokens:
        strengths.append(f"Your skills section directly matches {len(skill_set & all_job_tokens)} job requirements.")
    if not strengths:
        strengths.append("Resume structure is complete with all key sections present.")

    return schemas.MatchResult(
        score=score,
        matchedKeywords=sorted(matched)[:20],
        missingKeywords=sorted(top_missing),
        suggestions=suggestions,
        strengths=strengths,
    )


# ─────────────────────────────────────────────────────────
#  ATS Resume Scoring
# ─────────────────────────────────────────────────────────
@app.post("/analyze/", response_model=schemas.AnalysisResult, tags=["Analysis"])
def analyze_resume(request: schemas.AnalysisRequest):
    r = request.resume
    sections = []
    issues = []

    # --- Summary Section ---
    summary_score = 0
    summary_tips = []
    if r.summary:
        wc = len(r.summary.split())
        if wc >= 30:
            summary_score += 50
        else:
            summary_tips.append(f"Summary is short ({wc} words). Aim for 30–60 words.")
            summary_score += 20
        if any(c.isdigit() for c in r.summary):
            summary_score += 30
        else:
            summary_tips.append("Add quantified achievements to your summary (e.g. 'led team of 5', 'improved by 40%').")
        if len(set(r.summary.lower().split()) & TECH_TERMS) > 0:
            summary_score += 20
        else:
            summary_tips.append("Include relevant technical keywords in your summary.")
    else:
        summary_tips.append("Missing professional summary — ATS systems rank resumes with summaries higher.")
        issues.append("No professional summary found.")
    sections.append(schemas.SectionScore(section="Summary", score=min(100, summary_score), tips=summary_tips))

    # --- Experience Section ---
    exp_score = 0
    exp_tips = []
    if r.experience:
        exp_score += min(40, len(r.experience) * 20)
        descriptions_with_numbers = sum(
            1 for e in r.experience if any(c.isdigit() for c in e.description)
        )
        if descriptions_with_numbers == len(r.experience):
            exp_score += 40
        elif descriptions_with_numbers > 0:
            exp_score += 20
            exp_tips.append("Add metrics and numbers to all experience bullet points (e.g. 'increased sales by 25%').")
        else:
            exp_tips.append("No quantified achievements found. Recruiters love numbers — add metrics to your descriptions.")
            issues.append("Experience descriptions lack quantified achievements.")
        avg_desc_len = sum(len(e.description.split()) for e in r.experience) / len(r.experience)
        if avg_desc_len >= 20:
            exp_score += 20
        else:
            exp_tips.append("Expand your experience descriptions. Each role should have at least 2–3 detailed bullet points.")
    else:
        exp_tips.append("Add at least 2 work experience entries.")
        issues.append("No work experience entries found.")
    sections.append(schemas.SectionScore(section="Experience", score=min(100, exp_score), tips=exp_tips))

    # --- Education Section ---
    edu_score = 0
    edu_tips = []
    if r.education:
        edu_score = 80
        for edu in r.education:
            if not edu.startDate or not edu.endDate:
                edu_tips.append("Add start and end dates to all education entries.")
                edu_score -= 20
    else:
        edu_score = 30
        edu_tips.append("Add your educational background.")
        issues.append("Education section is empty.")
    sections.append(schemas.SectionScore(section="Education", score=max(0, min(100, edu_score)), tips=edu_tips))

    # --- Skills Section ---
    skills_score = 0
    skills_tips = []
    skill_count = len(r.skills)
    if skill_count >= 8:
        skills_score = 100
    elif skill_count >= 5:
        skills_score = 75
        skills_tips.append("Add a few more skills to reach the optimal range of 8–15.")
    elif skill_count >= 1:
        skills_score = 40
        skills_tips.append("Your skills section is sparse. ATS systems count keyword density. Add 8–15 relevant skills.")
        issues.append(f"Only {skill_count} skills listed — aim for 8–15.")
    else:
        skills_score = 0
        skills_tips.append("Add a dedicated skills section with 8–15 relevant hard and soft skills.")
        issues.append("No skills listed.")
    sections.append(schemas.SectionScore(section="Skills", score=skills_score, tips=skills_tips))

    # --- Contact Section ---
    contact_score = 0
    contact_tips = []
    if r.fullName: contact_score += 25
    if r.email: contact_score += 25
    if r.phone: contact_score += 25
    if r.location: contact_score += 25
    if contact_score < 100:
        contact_tips.append("Fill in all contact fields: name, email, phone, and location.")
        issues.append("Incomplete contact information.")
    sections.append(schemas.SectionScore(section="Contact Info", score=contact_score, tips=contact_tips))

    # Overall score (weighted average)
    weights = [0.20, 0.35, 0.15, 0.20, 0.10]
    overall = int(sum(s.score * w for s, w in zip(sections, weights)))

    if overall >= 85: grade = "A"
    elif overall >= 70: grade = "B"
    elif overall >= 55: grade = "C"
    elif overall >= 40: grade = "D"
    else: grade = "F"

    return schemas.AnalysisResult(
        overallScore=overall,
        grade=grade,
        sections=sections,
        topIssues=issues[:4],
    )


# ─────────────────────────────────────────────────────────
#  Cover Letter Generator
# ─────────────────────────────────────────────────────────
@app.post("/cover-letter/", response_model=schemas.CoverLetterResult, tags=["Analysis"])
def generate_cover_letter(request: schemas.CoverLetterRequest):
    r = request.resume
    company = request.companyName or "the company"
    job_text = request.jobDescription
    tone = request.tone or "professional"

    # Extract top matching skills from job description
    job_keywords = extract_keywords(job_text) & TECH_TERMS
    matched_skills = [s for s in r.skills if s.lower() in job_keywords]
    if not matched_skills:
        matched_skills = r.skills[:4]

    # Most recent experience
    latest_exp = r.experience[0] if r.experience else None
    previous_exp = r.experience[1] if len(r.experience) > 1 else None

    # Build opening
    opening_lines = {
        "professional": f"I am writing to express my strong interest in the position advertised by {company}. With a solid background in {', '.join(matched_skills[:3]) if matched_skills else 'software development'} and a passion for delivering impactful solutions, I am confident I would be a valuable addition to your team.",
        "enthusiastic": f"I was thrilled to come across the opening at {company}! Having spent my career building expertise in {', '.join(matched_skills[:3]) if matched_skills else 'technology'}, this opportunity feels like a perfect match for both my skills and my ambitions.",
        "formal": f"I am submitting my application for the position at {company}. My professional experience and technical proficiency in {', '.join(matched_skills[:3]) if matched_skills else 'software engineering'} align closely with the requirements outlined in the job description.",
    }
    opening = opening_lines.get(tone, opening_lines["professional"])

    # Build body
    body_parts = []
    if latest_exp:
        body_parts.append(
            f"In my role as {latest_exp.position} at {latest_exp.company}, I {latest_exp.description[:200].rstrip('.')}. "
            f"This experience has sharpened my ability to deliver results in fast-paced environments."
        )
    if previous_exp:
        body_parts.append(
            f"Prior to that, as {previous_exp.position} at {previous_exp.company}, I gained valuable hands-on experience that I look forward to bringing to {company}."
        )
    if not body_parts:
        body_parts.append(
            f"My background has equipped me with skills in {', '.join(r.skills[:5]) if r.skills else 'various technical areas'}, "
            f"which I am eager to apply in a dynamic setting like {company}."
        )

    # Skills paragraph
    skills_para = (
        f"My technical toolkit includes {', '.join(matched_skills[:6] if matched_skills else r.skills[:6])}, "
        f"and I am always committed to learning and staying current with industry trends. "
        f"I thrive in collaborative environments and take pride in writing clean, maintainable code."
    )

    # Closing
    closing = (
        f"I am excited about the opportunity to contribute to {company}'s mission and would love to discuss "
        f"how my background can support your team's goals. Thank you for your time and consideration — "
        f"I look forward to the possibility of speaking with you."
    )

    full_letter = f"""Dear Hiring Manager,

{opening}

{chr(10).join(body_parts)}

{skills_para}

{closing}

Sincerely,
{r.fullName}
{r.email} | {r.phone}
"""
    return schemas.CoverLetterResult(coverLetter=full_letter)
