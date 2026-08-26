from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
from enum import Enum

class CaseType(str, Enum):
    criminal_bailable = "criminal_bailable"
    criminal_non_bailable = "criminal_non_bailable"
    serious_criminal = "serious_criminal"
    civil = "civil"
    family = "family"
    property = "property"
    labor = "labor"
    consumer = "consumer"

class EvidenceStrength(str, Enum):
    weak = "weak"
    moderate = "moderate"
    strong = "strong"

class PriorRecord(str, Enum):
    none = "none"
    minor = "minor"
    major = "major"

class Representation(str, Enum):
    senior_advocate = "senior_advocate"
    experienced = "experienced"
    junior = "junior"
    none = "none"

class CourtLevel(str, Enum):
    magistrate = "magistrate"
    sessions = "sessions"
    high_court = "high_court"

# Request Models
class CasePredictionRequest(BaseModel):
    case_type: CaseType
    evidence_strength: EvidenceStrength
    prior_record: PriorRecord
    representation: Representation
    time_elapsed_months: int
    court_level: CourtLevel
    ipc_section: Optional[int] = None
    judge_strictness: Optional[int] = None
    location: str
    year_filed: int

class SectionRecommendationRequest(BaseModel):
    incident_description: str
    case_type: Optional[CaseType] = None

class SituationClassificationRequest(BaseModel):
    description: str
    language: Optional[str] = "en"  # en, hi, mr, etc.

# Response Models
class PredictionFactor(BaseModel):
    factor: str
    impact: str
    weight: float

class CasePredictionResponse(BaseModel):
    acquittal_probability: float
    conviction_probability: float
    settlement_probability: float
    bail_granted_probability: float
    key_factors: List[PredictionFactor]
    confidence_score: float
    recommended_strategy: str

class SectionRecommendation(BaseModel):
    section: str
    name: str
    confidence: float
    relevance: str
    description: str

class SectionRecommendationResponse(BaseModel):
    recommendations: List[SectionRecommendation]
    primary_section: str


class SituationClassificationResponse(BaseModel):
    analysis_of_people: str = Field(..., description="Analysis of the people involved, their relationships, and their legal standing.")
    bns_sections: List[str] = Field(..., description="List of specifically mapped Bharatiya Nyaya Sanhita (BNS) sections.")
    situation_type: str = Field(..., description="The category of the legal situation in snake_case.")
    confidence: float = Field(..., description="Confidence score between 0.0 and 100.0.", ge=0.0, le=100.0)
    priority: str = Field(..., description="The urgency of the situation.", pattern="^(High|Medium|Low)$")
    summary: str = Field(..., description="A short 1-2 sentence summary of the immediate action the user should take.")
    applicable_laws: List[str] = Field(..., description="List of relevant Indian laws or constitutional rights.")
    recommended_steps: List[str] = Field(..., description="List of actionable next steps.")
    emergency_contacts: List[str] = Field(default=[], description="List of relevant emergency numbers in India (if any).")

class TrainingStatus(BaseModel):
    model_name: str
    status: str
    accuracy: Optional[float] = None
    last_trained: Optional[str] = None
    dataset_size: Optional[int] = None

class ExplorerSearchRequest(BaseModel):
    query: str
    top_k: Optional[int] = 10

class IPCBNSMappingResponse(BaseModel):
    bns_section: str
    bns_title: str
    bns_description: str
    ipc_section: str
    ipc_title: str
    ipc_description: str
    status: str
    similarity_score: Optional[float] = None