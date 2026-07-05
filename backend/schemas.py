from pydantic import BaseModel
from typing import List, Optional

class ExperienceBase(BaseModel):
    company: str
    position: str
    startDate: str
    endDate: str
    description: str

class EducationBase(BaseModel):
    institution: str
    degree: str
    startDate: str
    endDate: str

class SkillBase(BaseModel):
    name: str

class ResumeBase(BaseModel):
    fullName: str
    email: str
    phone: str
    location: str
    summary: str
    experience: List[ExperienceBase]
    education: List[EducationBase]
    skills: List[str]

class ResumeCreate(ResumeBase):
    pass

class Experience(ExperienceBase):
    id: int
    class Config:
        from_attributes = True

class Education(EducationBase):
    id: int
    class Config:
        from_attributes = True

class Skill(SkillBase):
    id: int
    class Config:
        from_attributes = True

class Resume(BaseModel):
    id: int
    fullName: str
    email: str
    phone: str
    location: str
    summary: str
    experience: List[Experience]
    education: List[Education]
    skills: List[Skill]

    class Config:
        from_attributes = True
