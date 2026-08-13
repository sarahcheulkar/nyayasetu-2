#!/usr/bin/env python3
"""
Training script for NyayaSetu ML models
Trains all three models: Case Outcome Predictor, Section Recommender, and Situation Classifier
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.models.outcome_predictor import CaseOutcomePredictor
from app.models.section_recommender import SectionRecommender
from app.models.situation_classifier import SituationClassifier
import logging
import argparse

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def train_outcome_predictor(data_path: str = "app/data/combined_cases.csv"):
    """Train the case outcome prediction model"""
    logger.info("Training Case Outcome Predictor...")
    try:
        predictor = CaseOutcomePredictor()
        predictor.train(data_path)
        logger.info("✅ Case Outcome Predictor training completed successfully")
        return True
    except Exception as e:
        logger.error(f"❌ Case Outcome Predictor training failed: {e}")
        return False

def train_section_recommender(data_path: str = "app/data/combined_cases.csv"):
    """Train the section recommendation model"""
    logger.info("Training Section Recommender...")
    try:
        recommender = SectionRecommender()
        recommender.train(data_path)
        logger.info("✅ Section Recommender training completed successfully")
        return True
    except Exception as e:
        logger.error(f"❌ Section Recommender training failed: {e}")
        return False

def train_situation_classifier(data_path: str = "app/data/situations.csv"):
    """Train the situation classification model"""
    logger.info("Training Situation Classifier...")
    try:
        classifier = SituationClassifier()
        classifier.train(data_path)
        logger.info("✅ Situation Classifier training completed successfully")
        return True
    except Exception as e:
        logger.error(f"❌ Situation Classifier training failed: {e}")
        return False

def train_all_models():
    """Train all models sequentially"""
    logger.info("🚀 Starting training of all NyayaSetu ML models...")

    results = []

    # Train Case Outcome Predictor
    results.append(("Case Outcome Predictor", train_outcome_predictor()))

    # Train Section Recommender
    results.append(("Section Recommender", train_section_recommender()))

    # Train Situation Classifier
    situations_path = os.path.join(os.path.dirname(__file__), "..", "app", "data", "situations_expanded.csv")
    results.append(("Situation Classifier", train_situation_classifier(situations_path)))

    # Summary
    logger.info("\n" + "="*50)
    logger.info("TRAINING SUMMARY")
    logger.info("="*50)

    successful = 0
    for model_name, success in results:
        status = "✅ SUCCESS" if success else "❌ FAILED"
        logger.info(f"{model_name}: {status}")
        if success:
            successful += 1

    logger.info(f"\nTotal Models: {len(results)}")
    logger.info(f"Successful: {successful}")
    logger.info(f"Failed: {len(results) - successful}")

    if successful == len(results):
        logger.info("🎉 All models trained successfully!")
        return True
    else:
        logger.warning("⚠️  Some models failed to train. Check logs above.")
        return False

def main():
    parser = argparse.ArgumentParser(description="Train NyayaSetu ML Models")
    parser.add_argument(
        "--model",
        choices=["outcome", "sections", "situation", "all"],
        default="all",
        help="Which model to train (default: all)"
    )
    parser.add_argument(
        "--data-dir",
        default="app/data",
        help="Path to data directory"
    )

    args = parser.parse_args()

    # Ensure data directory exists
    os.makedirs(args.data_dir, exist_ok=True)

    # Check if training data exists
    cases_path = os.path.join(args.data_dir, "combined_cases.csv")
    situations_path = os.path.join(args.data_dir, "situations_expanded.csv")

    if not os.path.exists(cases_path):
        logger.warning(f"Combined training data not found at {cases_path}")
        logger.info("Checking for individual datasets...")
        
        supreme_path = os.path.join(args.data_dir, "supreme_court_cases_raw.csv")
        synthetic_path = os.path.join(args.data_dir, "cases.csv")
        
        if os.path.exists(supreme_path) and os.path.exists(synthetic_path):
            logger.info("Combining Supreme Court and synthetic data...")
            # Load and combine datasets
            import pandas as pd
            supreme_df = pd.read_csv(supreme_path)
            synthetic_df = pd.read_csv(synthetic_path)
            combined_df = pd.concat([synthetic_df, supreme_df], ignore_index=True)
            combined_df.to_csv(cases_path, index=False)
            logger.info(f"Combined dataset created with {len(combined_df)} cases")
        else:
            logger.info("Generating synthetic training data...")
            from scripts.collect_data import LegalDataCollector
            collector = LegalDataCollector()
            collector.create_training_data()

    success = False

    if args.model == "outcome":
        success = train_outcome_predictor(cases_path)
    elif args.model == "sections":
        success = train_section_recommender(cases_path)
    elif args.model == "situation":
        success = train_situation_classifier(situations_path)
    elif args.model == "all":
        success = train_all_models()

    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()