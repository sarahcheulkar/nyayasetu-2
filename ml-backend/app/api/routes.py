from fastapi import APIRouter, HTTPException
from typing import List
from app.api.schemas import (
    CasePredictionRequest, CasePredictionResponse,
    SectionRecommendationRequest, SectionRecommendationResponse,
    SituationClassificationRequest, SituationClassificationResponse,
    TrainingStatus, ExplorerSearchRequest, IPCBNSMappingResponse
)
from app.models.outcome_predictor import CaseOutcomePredictor
from app.models.section_recommender import SectionRecommender
from app.models.situation_classifier import SituationClassifier
from app.models.ipc_bns_explorer import IPCBNSExplorer
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

# Initialize models (lazy loading)
outcome_predictor = None
section_recommender = None
situation_classifier = None
ipc_bns_explorer = None

def get_outcome_predictor():
    global outcome_predictor
    if outcome_predictor is None:
        try:
            outcome_predictor = CaseOutcomePredictor()
            outcome_predictor.load_model()
        except Exception as e:
            logger.error(f"Failed to load outcome predictor: {e}")
            raise HTTPException(status_code=503, detail="Model not available")
    return outcome_predictor

def get_section_recommender():
    global section_recommender
    if section_recommender is None:
        try:
            section_recommender = SectionRecommender()
            section_recommender.load_model()
        except Exception as e:
            logger.error(f"Failed to load section recommender: {e}")
            raise HTTPException(status_code=503, detail="Model not available")
    return section_recommender

def get_situation_classifier():
    global situation_classifier
    if situation_classifier is None:
        try:
            situation_classifier = SituationClassifier()
            situation_classifier.load_model()
        except Exception as e:
            logger.error(f"Failed to load situation classifier: {e}")
            raise HTTPException(status_code=503, detail="Model not available")
    return situation_classifier

def get_ipc_bns_explorer():
    global ipc_bns_explorer
    if ipc_bns_explorer is None:
        try:
            ipc_bns_explorer = IPCBNSExplorer()
            ipc_bns_explorer.load_data()
        except Exception as e:
            logger.error(f"Failed to load IPC-BNS explorer: {e}")
            raise HTTPException(status_code=503, detail="Explorer not available")
    return ipc_bns_explorer

@router.post("/predict-outcome", response_model=CasePredictionResponse)
async def predict_case_outcome(request: CasePredictionRequest):
    """Predict case outcome probabilities based on case factors"""
    try:
        predictor = get_outcome_predictor()
        result = predictor.predict(request.dict())
        return result
    except Exception as e:
        logger.error(f"Prediction failed: {e}")
        raise HTTPException(status_code=500, detail="Prediction failed")

@router.post("/recommend-sections", response_model=SectionRecommendationResponse)
async def recommend_sections(request: SectionRecommendationRequest):
    """Recommend applicable IPC/BNS sections based on incident description"""
    try:
        recommender = get_section_recommender()
        result = recommender.recommend(request.incident_description, request.case_type)
        return result
    except Exception as e:
        logger.error(f"Section recommendation failed: {e}")
        raise HTTPException(status_code=500, detail="Recommendation failed")

@router.post("/classify-situation", response_model=SituationClassificationResponse)
async def classify_situation(request: SituationClassificationRequest):
    """Classify legal situation from natural language description"""
    try:
        classifier = get_situation_classifier()
        result = classifier.classify(request.description, request.language)
        return result
    except Exception as e:
        logger.error(f"Situation classification failed: {e}")
        raise HTTPException(status_code=500, detail="Classification failed")

@router.post("/explorer/search", response_model=List[IPCBNSMappingResponse])
async def search_explorer(request: ExplorerSearchRequest):
    """Search IPC and BNS mappings using TF-IDF keywords or sections"""
    try:
        explorer = get_ipc_bns_explorer()
        result = explorer.search(request.query, request.top_k)
        return result
    except Exception as e:
        logger.error(f"Explorer search failed: {e}")
        raise HTTPException(status_code=500, detail="Explorer search failed")

@router.get("/model-status", response_model=List[TrainingStatus])
async def get_model_status():
    """Get training status and metrics for all models"""
    try:
        status = []

        # Check outcome predictor
        try:
            predictor = get_outcome_predictor()
            status.append(TrainingStatus(
                model_name="case_outcome_predictor",
                status="loaded",
                accuracy=predictor.get_accuracy(),
                last_trained=predictor.get_last_trained(),
                dataset_size=predictor.get_dataset_size()
            ))
        except:
            status.append(TrainingStatus(
                model_name="case_outcome_predictor",
                status="not_available"
            ))

        # Check section recommender
        try:
            recommender = get_section_recommender()
            status.append(TrainingStatus(
                model_name="section_recommender",
                status="loaded",
                accuracy=recommender.get_accuracy(),
                last_trained=recommender.get_last_trained(),
                dataset_size=recommender.get_dataset_size()
            ))
        except:
            status.append(TrainingStatus(
                model_name="section_recommender",
                status="not_available"
            ))

        # Check situation classifier
        try:
            classifier = get_situation_classifier()
            status.append(TrainingStatus(
                model_name="situation_classifier",
                status="loaded",
                accuracy=None,
                last_trained="Local HF (GSMS-B)",
                dataset_size=None
            ))
        except:
            status.append(TrainingStatus(
                model_name="situation_classifier",
                status="not_available"
            ))

        return status
    except Exception as e:
        logger.error(f"Status check failed: {e}")
        raise HTTPException(status_code=500, detail="Status check failed")