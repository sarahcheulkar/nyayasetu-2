from pydantic import BaseModel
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

class SituationType(str, Enum):
    police_arrest = "police_arrest"
    domestic_violence = "domestic_violence"
    fraud_crime = "fraud_crime"
    privacy_breach = "privacy_breach"
    tenant_landlord = "tenant_landlord"
    traffic_accident = "traffic_accident"
    employment_issue = "employment_issue"
    property_dispute = "property_dispute"
    # New categories (v2)
    consumer_complaint = "consumer_complaint"
    medical_negligence = "medical_negligence"
    caste_discrimination = "caste_discrimination"
    child_abuse = "child_abuse"
    environmental_pollution = "environmental_pollution"
    loan_harassment = "loan_harassment"
    rti_denial = "rti_denial"
    cyberbullying = "cyberbullying"
    normal_scenario = "normal_scenario"

class SituationClassificationResponse(BaseModel):
    situation_type: SituationType
    confidence: float
    priority: str
    summary: str
    applicable_laws: List[str]
    recommended_steps: List[str]
    emergency_contacts: List[str]

class TrainingStatus(BaseModel):
    model_name: str
    status: str
    accuracy: Optional[float] = None
    last_trained: Optional[str] = None
    dataset_size: Optional[int] = None