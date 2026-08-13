import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.multiclass import OneVsRestClassifier
from sklearn.preprocessing import MultiLabelBinarizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import AdaBoostClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.api.schemas import SectionRecommendationResponse, SectionRecommendation, CaseType

class SectionRecommender:
    def __init__(self, model_path: str = "models/section_recommender.pkl"):
        self.model_path = model_path
        self.model = None
        self.vectorizer = TfidfVectorizer(max_features=15000, ngram_range=(1, 3))
        self.binarizer = MultiLabelBinarizer()
        self.section_list = []
        self.accuracy = 0.0
        self.last_trained = None
        self.dataset_size = 0
        self.section_data = {}

        # Ensure models directory exists
        os.makedirs(os.path.dirname(model_path), exist_ok=True)

    def load_section_data(self):
        """Load IPC/BNS section information"""
        # This would typically load from a database or API
        # For now, we'll use a simplified version
        self.section_data = {
            'BNS-101': {'name': 'Murder', 'description': 'Whoever commits murder shall be punished with death or imprisonment for life'},
            'BNS-63': {'name': 'Rape', 'description': 'Punishment for rape with minimum 10 years imprisonment'},
            'BNS-318': {'name': 'Cheating', 'description': 'Cheating with dishonest inducement to deliver property'},
            'BNS-85': {'name': 'Cruelty by Husband', 'description': 'Cruelty by husband or relatives to wife'},
            'BNS-303': {'name': 'Theft', 'description': 'Dishonestly taking movable property'},
            'BNS-309': {'name': 'Robbery', 'description': 'Robbery with force or threat'},
            'BNS-316': {'name': 'Criminal Breach of Trust', 'description': 'Criminal breach of trust'},
            'IPC-302': {'name': 'Murder', 'description': 'Punishment for murder'},
            'IPC-376': {'name': 'Rape', 'description': 'Punishment for rape'},
            'IPC-420': {'name': 'Cheating', 'description': 'Cheating and dishonestly inducing delivery of property'},
            'IPC-498A': {'name': 'Cruelty', 'description': 'Husband or relative subjecting wife to cruelty'},
            'IPC-378': {'name': 'Theft', 'description': 'Theft'},
            'IPC-392': {'name': 'Robbery', 'description': 'Robbery'},
            'IPC-406': {'name': 'Criminal Breach of Trust', 'description': 'Punishment for criminal breach of trust'}
        }

    def train(self, data_path: str = "app/data/cases.csv"):
        """Train the section recommendation model"""
        print("Loading training data for section recommendation...")
        df = pd.read_csv(data_path)

        self.dataset_size = len(df)

        # Filter cases with section information
        df = df.dropna(subset=['sections']).copy()

        # Use all listed sections in each case, not only the first one
        df['section_list'] = df['sections'].str.split(',').apply(
            lambda items: [item.strip() for item in items if isinstance(item, str) and item.strip()]
        )

        # Prepare text features
        df['combined_text'] = df['incident_description'].fillna('') + ' ' + df['case_type'].fillna('')

        # Text vectorization
        X = self.vectorizer.fit_transform(df['combined_text'])
        y = self.binarizer.fit_transform(df['section_list'])
        self.section_list = self.binarizer.classes_.tolist()

        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        # Multi-label classifier using one-vs-rest with Balanced Logistic Regression
        base_estimator = LogisticRegression(random_state=42, max_iter=1000, penalty='l2', C=10.0, class_weight='balanced')
        self.model = OneVsRestClassifier(base_estimator)

        print("Training section recommender on full section labels...")
        self.model.fit(X_train, y_train)

        # Evaluate
        y_pred = self.model.predict(X_test)
        self.accuracy = accuracy_score(y_test, y_pred)

        print(f"Accuracy: {self.accuracy:.3f}")
        print(classification_report(y_test, y_pred, target_names=self.section_list, zero_division=0))

        # Save model
        model_data = {
            'model': self.model,
            'vectorizer': self.vectorizer,
            'binarizer': self.binarizer,
            'section_list': self.section_list,
            'accuracy': self.accuracy,
            'last_trained': datetime.now().isoformat(),
            'dataset_size': self.dataset_size
        }

        joblib.dump(model_data, self.model_path)
        self.last_trained = model_data['last_trained']

        print(f"Section recommender saved to {self.model_path}")

        # Load section data
        self.load_section_data()

    def load_model(self):
        """Load trained model from disk"""
        if os.path.exists(self.model_path):
            model_data = joblib.load(self.model_path)
            self.model = model_data['model']
            self.vectorizer = model_data['vectorizer']
            self.section_list = model_data.get('section_list', [])
            self.accuracy = model_data['accuracy']
            self.last_trained = model_data['last_trained']
            self.dataset_size = model_data['dataset_size']
            self.load_section_data()
        else:
            raise FileNotFoundError(f"Model not found at {self.model_path}")

    def recommend(self, incident_description: str, case_type: Optional[CaseType] = None) -> SectionRecommendationResponse:
        """Recommend applicable sections based on incident description"""
        if self.model is None:
            raise ValueError("Model not loaded. Call load_model() first.")

        # Combine text
        combined_text = incident_description
        if case_type:
            if isinstance(case_type, CaseType):
                combined_text += f" {case_type.value}"
            else:
                combined_text += f" {case_type}"

        # Vectorize
        X = self.vectorizer.transform([combined_text])

        # Get prediction probabilities for top recommendations
        probabilities = self.model.predict_proba(X)[0]
        top_indices = np.argsort(probabilities)[::-1][:5]  # Top 5
        top_sections = [self.section_list[i] for i in top_indices]
        top_probabilities = [probabilities[i] for i in top_indices]

        # Create recommendations
        recommendations = []
        for section, prob in zip(top_sections, top_probabilities):
            section_info = self.section_data.get(section, {'name': section, 'description': 'Section information not available'})
            recommendations.append(SectionRecommendation(
                section=section,
                name=section_info['name'],
                description=section_info['description'],
                confidence=round(float(prob) * 100, 1),
                relevance="exact_match" if prob > 0.7 else "partial_match" if prob > 0.4 else "possible_match"
            ))

        primary_section = recommendations[0].section if recommendations else "Unknown"

        return SectionRecommendationResponse(
            recommendations=recommendations,
            primary_section=primary_section
        )

    def get_accuracy(self) -> float:
        return self.accuracy

    def get_last_trained(self) -> str:
        return self.last_trained

    def get_dataset_size(self) -> int:
        return self.dataset_size