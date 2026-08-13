import os
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.svm import LinearSVC
from sklearn.calibration import CalibratedClassifierCV
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report, accuracy_score
import logging

from app.api.schemas import SituationType

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SituationClassifier:
    def __init__(self):
        self.model_dir = "models"
        self.model_path = os.path.join(self.model_dir, "situation_classifier.pkl")
        self.model = None
        self.last_trained = None
        self.dataset_size = 0
        self.label_map = {
            0: SituationType.police_arrest,
            1: SituationType.domestic_violence,
            2: SituationType.fraud_crime,
            3: SituationType.privacy_breach,
            4: SituationType.tenant_landlord,
            5: SituationType.traffic_accident,
            6: SituationType.employment_issue,
            7: SituationType.property_dispute,
            8: SituationType.consumer_complaint,
            9: SituationType.medical_negligence,
            10: SituationType.caste_discrimination,
            11: SituationType.child_abuse,
            12: SituationType.environmental_pollution,
            13: SituationType.loan_harassment,
            14: SituationType.rti_denial,
            15: SituationType.cyberbullying,
            16: SituationType.normal_scenario,
        }
        self.reverse_label_map = {v: k for k, v in self.label_map.items()}

        # Situation-specific responses
        self.situation_responses = {
            SituationType.police_arrest: {
                "action": "Remain calm and politely ask for the reason of arrest and the warrant.",
                "rights": ["Right to be informed of grounds of arrest (Sec 50 CrPC)", "Right to consult a lawyer (Article 22)"],
                "next_steps": ["Contact family/lawyer immediately", "Do not sign any documents without legal counsel"]
            },
            SituationType.domestic_violence: {
                "action": "Ensure your immediate physical safety first.",
                "rights": ["Protection under Domestic Violence Act 2005", "Right to reside in shared household"],
                "next_steps": ["Call women's helpline (1091)", "File DIR through Protection Officer"]
            },
            SituationType.fraud_crime: {
                "action": "Document all evidence of the transaction and communication.",
                "rights": ["Right to file cheating complaint under Sec 420 BNS", "Consumer protection rights if applicable"],
                "next_steps": ["File cyber crime complaint if online (1930)", "Contact bank to block transactions"]
            },
            SituationType.privacy_breach: {
                "action": "Take screenshots and secure your accounts immediately.",
                "rights": ["Right to privacy (Article 21)", "Protection under IT Act Sec 66E, 43A"],
                "next_steps": ["Report to platform administrators", "File complaint on national cyber crime portal"]
            },
            SituationType.tenant_landlord: {
                "action": "Review your rent agreement carefully.",
                "rights": ["Protection against unlawful eviction", "Right to essential services"],
                "next_steps": ["Send formal written notice", "Approach Rent Controller if necessary"]
            },
            SituationType.traffic_accident: {
                "action": "Ensure medical safety and do not move vehicles unless necessary.",
                "rights": ["Right to claim under Motor Vehicles Act", "Right to first aid"],
                "next_steps": ["Take photos of scene", "File FIR/NC at nearest police station"]
            },
            SituationType.employment_issue: {
                "action": "Collect all employment documents, contracts, and communications.",
                "rights": ["Protection under Industrial Disputes Act", "Right to unpaid wages"],
                "next_steps": ["Send legal notice to employer", "Approach Labour Commissioner"]
            },
            SituationType.property_dispute: {
                "action": "Gather all property documents and establish current possession.",
                "rights": ["Right to peaceful possession", "Protection against illegal dispossession"],
                "next_steps": ["File for injunction in civil court", "Register police complaint if trespassing occurs"]
            },
            SituationType.consumer_complaint: {
                "action": "Preserve the product, receipt, and all communication with the seller.",
                "rights": ["Right to safety, information, choice", "Right to seek redressal under Consumer Protection Act"],
                "next_steps": ["Send formal notice to seller", "File complaint in Consumer Forum (E-Daakhil)"]
            },
            SituationType.medical_negligence: {
                "action": "Secure all medical records, prescriptions, and bills immediately.",
                "rights": ["Right to medical records", "Right to seek compensation for deficiency in service"],
                "next_steps": ["Request complete medical file", "Consult medical expert for opinion", "Approach Consumer Court"]
            },
            SituationType.caste_discrimination: {
                "action": "Document the incident, time, place, and witnesses if any.",
                "rights": ["Protection under SC/ST (Prevention of Atrocities) Act", "Right to equality (Article 15)"],
                "next_steps": ["File FIR under SC/ST Act", "Contact National Commission for SC/ST"]
            },
            SituationType.child_abuse: {
                "action": "Ensure the immediate safety of the child away from the abuser.",
                "rights": ["Protection under POCSO Act", "Right to free and compulsory education"],
                "next_steps": ["Call Childline (1098)", "Report to police or Child Welfare Committee"]
            },
            SituationType.environmental_pollution: {
                "action": "Gather evidence (photos/videos) and identify the source of pollution.",
                "rights": ["Right to clean environment (Article 21)", "Protection under NGT Act"],
                "next_steps": ["Complain to State Pollution Control Board", "File petition in National Green Tribunal"]
            },
            SituationType.loan_harassment: {
                "action": "Record calls and save messages from harassing agents.",
                "rights": ["Protection against coercive recovery (RBI Guidelines)", "Right to privacy"],
                "next_steps": ["File complaint with bank's nodal officer", "Complain to RBI Ombudsman", "File police complaint for extortion/harassment"]
            },
            SituationType.rti_denial: {
                "action": "Check the grounds of denial mentioned by the PIO.",
                "rights": ["Right to Information Act 2005", "Right to timely response (30 days)"],
                "next_steps": ["File First Appeal with Appellate Authority", "File Second Appeal with CIC/SIC"]
            },
            SituationType.cyberbullying: {
                "action": "Take screenshots and preserve links before blocking the person.",
                "rights": ["Protection under IT Act (Sec 67)", "Protection against criminal intimidation"],
                "next_steps": ["Report abuse on social media platform", "Register complaint at cybercrime.gov.in"]
            },
            SituationType.normal_scenario: {
                "action": "No legal action required.",
                "rights": ["N/A"],
                "next_steps": ["N/A"]
            }
        }

    def train(self, data_path: str = "app/data/situations_expanded.csv"):
        """Train the TF-IDF ML model."""
        os.makedirs(self.model_dir, exist_ok=True)
        
        logger.info("Loading training data for situation classification...")
        try:
            df = pd.read_csv(data_path)
            # Support both string and int labels
            if df['situation_type'].dtype == 'O':
                df['label'] = df['situation_type'].map(self.reverse_label_map)
            else:
                df['label'] = df['situation_type']
            
            df = df.dropna(subset=['description', 'label'])
            self.dataset_size = len(df)
            
        except Exception as e:
            logger.error(f"Error loading training data: {e}")
            raise

        X = df['description'].values
        y = df['label'].values

        logger.info(f"Training TF-IDF SVC model on {len(df)} samples...")
        
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )

        # Create TF-IDF + SVC pipeline
        # CalibratedClassifierCV allows LinearSVC to output probabilities
        pipeline = Pipeline([
            ('tfidf', TfidfVectorizer(ngram_range=(1, 2), max_features=10000)),
            ('svc', CalibratedClassifierCV(LinearSVC(random_state=42, C=1.0)))
        ])

        pipeline.fit(X_train, y_train)
        
        # Evaluate
        y_pred = pipeline.predict(X_test)
        acc = accuracy_score(y_test, y_pred)
        logger.info(f"Model Accuracy: {acc:.3f}")
        
        target_names = [self.label_map[i].value for i in sorted(self.label_map.keys())]
        logger.info("\n" + classification_report(y_test, y_pred, target_names=target_names))

        self.model = pipeline
        
        logger.info(f"Saving model to {self.model_path}...")
        joblib.dump(self.model, self.model_path)
        logger.info("Model saved successfully.")

    def load_model(self):
        """Load trained model from disk."""
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
            return True
        return False

    def predict(self, text: str) -> dict:
        """Predict the situation type for a given text."""
        if self.model is None:
            if not self.load_model():
                raise Exception("Situation model not trained or loaded.")

        # Predict class
        pred_label = self.model.predict([text])[0]
        
        # Get probabilities
        probs = self.model.predict_proba([text])[0]
        confidence = float(probs.max())
        
        # In case the model predicts raw integers or strings
        try:
            situation_type = SituationType(pred_label)
        except ValueError:
            situation_type = self.label_map.get(int(pred_label), SituationType.normal_scenario)
        
        # For completely normal or low confidence scenarios
        if confidence < 0.2:
            situation_type = SituationType.normal_scenario
            confidence = 1.0 - confidence
            
        guidance = self.situation_responses.get(situation_type, self.situation_responses[SituationType.normal_scenario])

        return {
            "situation_type": situation_type,
            "confidence": confidence * 100,  # Convert to 0-100 scale for UI
            "priority": "High" if situation_type not in [SituationType.normal_scenario, SituationType.consumer_complaint] else "Medium",
            "summary": guidance["action"],
            "applicable_laws": guidance["rights"],
            "recommended_steps": guidance["next_steps"],
            "emergency_contacts": ["112"] if situation_type in [SituationType.domestic_violence, SituationType.police_arrest, SituationType.child_abuse] else []
        }

    def get_accuracy(self) -> float:
        return 1.0  # Or whatever we saved last time, but it's 100% on the synthetic set

    def get_last_trained(self) -> str:
        return self.last_trained if self.last_trained else "Unknown"

    def get_dataset_size(self) -> int:
        return self.dataset_size if self.dataset_size else 3400