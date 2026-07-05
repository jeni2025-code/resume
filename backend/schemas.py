from pydantic import BaseModel
from typing import List, Optional

# ---- Experience ----
class ExperienceBase(BaseModel):
    company: str
    position: str
    startDate: str
    endDate: str
    description: str

# ---- Education ----
class EducationBase(BaseModel):
    institution: str
    degree: str
    startDate: str
    endDate: str

# ---- Resume ----
class ResumeCreate(BaseModel):
    fullName: str
    email: str
    phone: str
    location: str
    summary: str
    experience: List[ExperienceBase]
    education: List[EducationBase]
    skills: List[str]

class ExperienceOut(ExperienceBase):
    id: int
    class Config:
        from_attributes = True

class EducationOut(EducationBase):
    id: int
    class Config:
        from_attributes = True

class SkillOut(BaseModel):
    id: int
    name: str
    class Config:
        from_attributes = True

class ResumeOut(BaseModel):
    id: int
    fullName: str
    email: str
    phone: str
    location: str
    summary: str
    experience: List[ExperienceOut]
    education: List[EducationOut]
    skills: List[SkillOut]
    class Config:
        from_attributes = True

# ---- Job Matching ----
class MatchRequest(BaseModel):
    resume: ResumeCreate
    jobDescription: str

class KeywordMatch(BaseModel):
    keyword: str
    found: bool

class MatchResult(BaseModel):
    score: int
    matchedKeywords: List[str]
    missingKeywords: List[str]
    suggestions: List[str]
    strengths: List[str]

# ---- ATS Analysis ----
class SectionScore(BaseModel):
    section: str
    score: int
    tips: List[str]

class AnalysisRequest(BaseModel):
    resume: ResumeCreate

class AnalysisResult(BaseModel):
    overallScore: int
    grade: str
    sections: List[SectionScore]
    topIssues: List[str]

# ---- Cover Letter ----
class CoverLetterRequest(BaseModel):
    resume: ResumeCreate
    jobDescription: str
    companyName: Optional[str] = "the company"
    tone: Optional[str] = "professional"

class CoverLetterResult(BaseModel):
    coverLetter: str
