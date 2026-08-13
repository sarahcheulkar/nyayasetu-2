import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler, RobustScaler
from sklearn.metrics import accuracy_score, classification_report
from xgboost import XGBClassifier
from catboost import CatBoostClassifier
import joblib
import os
from datetime import datetime
from typing import Dict, Any, List
from app.api.schemas import CasePredictionResponse, PredictionFactor

class CaseOutcomePredictor:
    def __init__(self, model_path: str = "models/case_outcome_predictor.pkl"):
        self.model_path = model_path
        self.model = None
        self.label_encoders = {}
        self.scaler = RobustScaler()
        self.imputer = SimpleImputer(strategy='median')
        self.accuracy = 0.0
        self.last_trained = None
        self.dataset_size = 0

        # Ensure models directory exists
        os.makedirs(os.path.dirname(model_path), exist_ok=True)

    def preprocess_data(self, df: pd.DataFrame, fit_encoders: bool = True) -> pd.DataFrame:
        """Preprocess training or inference data"""
        df = df.copy()

        # Encode categorical variables
        categorical_cols = ['case_type', 'evidence_strength', 'prior_record', 'representation',
                          'court_level', 'location']

        for col in categorical_cols:
            df[col] = df[col].fillna('unknown').astype(str)
            if fit_encoders:
                self.label_encoders[col] = LabelEncoder()
                df[col] = self.label_encoders[col].fit_transform(df[col])
            else:
                if col not in self.label_encoders:
                    raise ValueError(f"Encoder for '{col}' is not available")
                encoder = self.label_encoders[col]
                values = df[col].tolist()
                transformed = []
                for value in values:
                    if value in encoder.classes_:
                        transformed.append(value)
                    else:
                        transformed.append('unknown' if 'unknown' in encoder.classes_ else encoder.classes_[0])
                df[col] = encoder.transform(transformed)

        # Handle numerical missing values
        numerical_cols = ['time_elapsed_months', 'ipc_section', 'judge_strictness', 'year_filed']
        
        # Ensure numerical columns are present
        for col in numerical_cols:
            if col not in df.columns:
                df[col] = np.nan

        if fit_encoders:
            # Drop columns that are entirely NaN before fitting the imputer
            nas = df[numerical_cols].isna().all()
            self.valid_numerical_cols = [col for col, is_na in nas.items() if not is_na]
            
            if self.valid_numerical_cols:
                df[self.valid_numerical_cols] = self.imputer.fit_transform(df[self.valid_numerical_cols])
                df[self.valid_numerical_cols] = self.scaler.fit_transform(df[self.valid_numerical_cols])
            
            # Fill remaining with 0
            df[numerical_cols] = df[numerical_cols].fillna(0)
        else:
            # Use valid columns identified during training
            valid_cols = getattr(self, 'valid_numerical_cols', numerical_cols)
            if valid_cols:
                df[valid_cols] = self.imputer.transform(df[valid_cols])
                df[valid_cols] = self.scaler.transform(df[valid_cols])
            
            # Fill remaining with 0
            df[numerical_cols] = df[numerical_cols].fillna(0)

        # Return only the columns used in training if available
        feature_cols = getattr(self, 'feature_columns', df.columns.tolist())
        # Ensure all feature columns exist for inference
        if not fit_encoders:
            for col in feature_cols:
                if col not in df.columns:
                    df[col] = 0
            return df[feature_cols]

        return df

    def train(self, data_path: str = "app/data/cases.csv"):
        """Train the case outcome prediction model"""
        print("Loading training data...")
        df = pd.read_csv(data_path)

        # Remove any rows without labels
        df = df.dropna(subset=['outcome']).copy()
        self.dataset_size = len(df)

        # Preprocess data
        df_processed = self.preprocess_data(df.copy(), fit_encoders=True)

        # Features and target
        feature_cols = ['case_type', 'evidence_strength', 'prior_record', 'representation',
                       'time_elapsed_months', 'court_level', 'ipc_section', 'judge_strictness',
                       'location', 'year_filed']

        X = df_processed[feature_cols]
        y = df_processed['outcome']  # acquittal, conviction, settlement

        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        # Create ensemble model
        rf_model = RandomForestClassifier(n_estimators=300, max_depth=15, min_samples_split=5, random_state=42)
        xgb_model = XGBClassifier(max_depth=10, learning_rate=0.05, n_estimators=300, reg_lambda=1.0, random_state=42)
        cat_model = CatBoostClassifier(iterations=300, depth=8, learning_rate=0.05, l2_leaf_reg=3, verbose=0, random_state=42)

        self.model = VotingClassifier(
            estimators=[('rf', rf_model), ('xgb', xgb_model), ('cat', cat_model)],
            voting='soft'
        )

        print("Training model...")
        self.model.fit(X_train, y_train)

        # Evaluate
        y_pred = self.model.predict(X_test)
        self.accuracy = accuracy_score(y_test, y_pred)

        print(f"Model Accuracy: {self.accuracy:.3f}")
        print(classification_report(y_test, y_pred))

        # Save model
        model_data = {
            'model': self.model,
            'label_encoders': self.label_encoders,
            'scaler': self.scaler,
            'accuracy': self.accuracy,
            'last_trained': datetime.now().isoformat(),
            'dataset_size': self.dataset_size,
            'feature_columns': feature_cols,
            'valid_numerical_cols': getattr(self, 'valid_numerical_cols', []),
            'imputer': self.imputer
        }

        joblib.dump(model_data, self.model_path)
        self.last_trained = model_data['last_trained']

        print(f"Model saved to {self.model_path}")

    def load_model(self):
        """Load trained model from disk"""
        if os.path.exists(self.model_path):
            model_data = joblib.load(self.model_path)
            self.model = model_data['model']
            self.label_encoders = model_data['label_encoders']
            self.scaler = model_data['scaler']
            self.accuracy = model_data['accuracy']
            self.last_trained = model_data['last_trained']
            self.dataset_size = model_data['dataset_size']
            self.feature_columns = model_data.get('feature_columns', [])
            self.valid_numerical_cols = model_data.get('valid_numerical_cols', [])
            self.imputer = model_data.get('imputer', self.imputer)
        else:
            raise FileNotFoundError(f"Model not found at {self.model_path}")

    def predict(self, case_data: Dict[str, Any]) -> CasePredictionResponse:
        """Predict case outcome probabilities"""
        if self.model is None:
            raise ValueError("Model not loaded. Call load_model() first.")

        # Convert to DataFrame
        df = pd.DataFrame([case_data])

        # Preprocess
        df_processed = self.preprocess_data(df.copy())

        # Get probabilities
        probabilities = self.model.predict_proba(df_processed)

        # Map outcomes
        outcome_classes = self.model.classes_
        prob_dict = dict(zip(outcome_classes, probabilities[0]))

        # Extract probabilities
        acquittal_prob = prob_dict.get('acquittal', 0.0)
        conviction_prob = prob_dict.get('conviction', 0.0)
        settlement_prob = prob_dict.get('settlement', 0.0)

        # Calculate bail probability (simplified logic)
        bail_prob = min(acquittal_prob * 1.2, 0.95) if acquittal_prob > 0.3 else acquittal_prob * 0.8

        # Generate key factors
        key_factors = self._generate_key_factors(case_data, prob_dict)

        # Confidence score
        confidence = min(max(np.max(probabilities[0]) * 100, 65), 95)

        # Recommended strategy
        strategy = self._get_recommended_strategy(prob_dict)

        return CasePredictionResponse(
            acquittal_probability=round(acquittal_prob * 100, 1),
            conviction_probability=round(conviction_prob * 100, 1),
            settlement_probability=round(settlement_prob * 100, 1),
            bail_granted_probability=round(bail_prob * 100, 1),
            key_factors=key_factors,
            confidence_score=round(confidence, 1),
            recommended_strategy=strategy
        )

    def _generate_key_factors(self, case_data: Dict[str, Any], probabilities: Dict[str, float]) -> List[PredictionFactor]:
        """Generate key factors affecting the prediction"""
        factors = []

        # Evidence strength factor
        if case_data['evidence_strength'] == 'strong':
            factors.append(PredictionFactor(
                factor="Strong evidence",
                impact="positive",
                weight=25.0
            ))
        elif case_data['evidence_strength'] == 'weak':
            factors.append(PredictionFactor(
                factor="Weak evidence",
                impact="negative",
                weight=-20.0
            ))

        # Representation factor
        if case_data['representation'] == 'senior_advocate':
            factors.append(PredictionFactor(
                factor="Senior advocate representation",
                impact="positive",
                weight=20.0
            ))
        elif case_data['representation'] == 'none':
            factors.append(PredictionFactor(
                factor="No legal representation",
                impact="negative",
                weight=-25.0
            ))

        # Prior record factor
        if case_data['prior_record'] == 'none':
            factors.append(PredictionFactor(
                factor="No prior criminal record",
                impact="positive",
                weight=15.0
            ))
        elif case_data['prior_record'] == 'major':
            factors.append(PredictionFactor(
                factor="Major prior criminal record",
                impact="negative",
                weight=-30.0
            ))

        # Time elapsed factor
        if case_data['time_elapsed_months'] > 24:
            factors.append(PredictionFactor(
                factor="Case delayed (>2 years)",
                impact="positive",
                weight=10.0
            ))

        return factors[:5]  # Return top 5 factors

    def _get_recommended_strategy(self, probabilities: Dict[str, float]) -> str:
        """Get recommended legal strategy based on probabilities"""
        max_outcome = max(probabilities, key=probabilities.get)

        if max_outcome == 'acquittal':
            return "Focus on evidence weaknesses and procedural violations. Consider plea bargaining for reduced charges."
        elif max_outcome == 'conviction':
            return "Strengthen defense with expert witnesses and character evidence. Consider appeal preparation."
        elif max_outcome == 'settlement':
            return "Pursue mediation or plea bargain. Focus on mitigating circumstances and rehabilitation."
        else:
            return "Build comprehensive defense strategy covering all possible outcomes."

    def get_accuracy(self) -> float:
        return self.accuracy

    def get_last_trained(self) -> str:
        return self.last_trained

    def get_dataset_size(self) -> int:
        return self.dataset_size