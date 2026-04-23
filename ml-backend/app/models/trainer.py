"""
Central trainer module for all ML models
"""

from app.models.outcome_predictor import CaseOutcomePredictor
from app.models.section_recommender import SectionRecommender
from app.models.situation_classifier import SituationClassifier
import logging

logger = logging.getLogger(__name__)

class ModelTrainer:
    def __init__(self):
        self.models = {
            'outcome_predictor': CaseOutcomePredictor(),
            'section_recommender': SectionRecommender(),
            'situation_classifier': SituationClassifier()
        }

    def train_all(self):
        """Train all models"""
        logger.info("Starting training of all models...")

        results = {}
        for name, model in self.models.items():
            try:
                logger.info(f"Training {name}...")
                if name == 'outcome_predictor':
                    model.train("app/data/combined_cases.csv")
                elif name == 'section_recommender':
                    model.train("app/data/combined_cases.csv")
                elif name == 'situation_classifier':
                    model.train("app/data/situations_expanded.csv")

                results[name] = {'success': True, 'accuracy': model.get_accuracy()}
                logger.info(f"✅ {name} trained successfully with accuracy: {model.get_accuracy():.3f}")

            except Exception as e:
                logger.error(f"❌ {name} training failed: {e}")
                results[name] = {'success': False, 'error': str(e)}

        return results

    def train_model(self, model_name: str):
        """Train a specific model"""
        if model_name not in self.models:
            raise ValueError(f"Unknown model: {model_name}")

        model = self.models[model_name]
        try:
            if model_name == 'outcome_predictor':
                model.train("app/data/combined_cases.csv")
            elif model_name == 'section_recommender':
                model.train("app/data/combined_cases.csv")
            elif model_name == 'situation_classifier':
                model.train("app/data/situations_expanded.csv")

            return {'success': True, 'accuracy': model.get_accuracy()}

        except Exception as e:
            logger.error(f"Training failed for {model_name}: {e}")
            return {'success': False, 'error': str(e)}