<<<<<<< Updated upstream
import pandas as pd
import numpy as np
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import torch
from torch.optim import AdamW
import joblib
import os
from datetime import datetime
from typing import Dict, Any, List
from app.api.schemas import SituationClassificationResponse, SituationType

class SituationClassifier:
    def __init__(self, model_path: str = "models/situation_classifier"):
        self.model_path = model_path
        self.model = None
        self.tokenizer = None
        self.accuracy = 0.0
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
                "priority": "high",
                "applicable_laws": ["Article 22(1)", "Section 41A BNSS", "Article 20(3)"],
                "recommended_steps": [
                    "Stay calm and ask for reason of arrest",
                    "Contact lawyer immediately",
                    "Inform family member",
                    "Do not sign blank papers"
                ],
                "emergency_contacts": ["NALSA Legal Aid: 15100", "Police Control Room: 100"]
            },
            SituationType.domestic_violence: {
                "priority": "critical",
                "applicable_laws": ["DV Act 2005", "IPC 498A", "BNS-85"],
                "recommended_steps": [
                    "Call Women Helpline 1091",
                    "File complaint at nearest police station",
                    "Contact Protection Officer",
                    "Collect medical evidence"
                ],
                "emergency_contacts": ["Women Helpline: 1091", "Emergency: 112"]
            },
            SituationType.fraud_crime: {
                "priority": "medium",
                "applicable_laws": ["BNS-318", "IT Act 2000", "IPC 420"],
                "recommended_steps": [
                    "Report to cybercrime.gov.in within 24 hours",
                    "File FIR at local police station",
                    "Contact your bank immediately",
                    "Preserve all evidence"
                ],
                "emergency_contacts": ["Cyber Crime Helpline: 1930", "RBI Ombudsman: 14448"]
            },
            SituationType.privacy_breach: {
                "priority": "medium",
                "applicable_laws": ["Article 21", "DPDP Act 2023", "IT Act 2000"],
                "recommended_steps": [
                    "Document the breach",
                    "Report to Data Protection Board",
                    "File police complaint if criminal",
                    "Contact the platform/company"
                ],
                "emergency_contacts": ["Cyber Crime Helpline: 1930"]
            },
            SituationType.tenant_landlord: {
                "priority": "medium",
                "applicable_laws": ["State Rent Control Acts", "Transfer of Property Act"],
                "recommended_steps": [
                    "Review your rent agreement",
                    "Send written notice to landlord",
                    "Contact Rent Controller",
                    "Do not vacate without legal advice"
                ],
                "emergency_contacts": ["Local Rent Controller Office"]
            },
            SituationType.traffic_accident: {
                "priority": "high",
                "applicable_laws": ["Motor Vehicles Act 1988", "BNS-106"],
                "recommended_steps": [
                    "Call ambulance 108",
                    "File FIR immediately",
                    "Get medical treatment",
                    "File MACT claim within 6 months"
                ],
                "emergency_contacts": ["Ambulance: 108", "Emergency: 112"]
            },
            SituationType.employment_issue: {
                "priority": "medium",
                "applicable_laws": ["Industrial Disputes Act", "POSH Act 2013"],
                "recommended_steps": [
                    "Document all communications",
                    "File complaint with Labour Commissioner",
                    "Contact trade union if applicable",
                    "Seek legal consultation"
                ],
                "emergency_contacts": ["Labour Commissioner Office"]
            },
            SituationType.property_dispute: {
                "priority": "medium",
                "applicable_laws": ["Transfer of Property Act", "Specific Relief Act"],
                "recommended_steps": [
                    "Gather all property documents",
                    "Send legal notice",
                    "File civil suit in appropriate court",
                    "Consider mediation"
                ],
                "emergency_contacts": ["Local Civil Court"]
            },
            SituationType.consumer_complaint: {
                "priority": "medium",
                "applicable_laws": ["Consumer Protection Act 2019", "CPA-35"],
                "recommended_steps": [
                    "Keep all receipts and proof of purchase",
                    "Send written complaint to the company",
                    "File at District Consumer Commission (edaakhil.nic.in)",
                    "Call National Consumer Helpline: 1800-11-4000"
                ],
                "emergency_contacts": ["National Consumer Helpline: 1800-11-4000"]
            },
            SituationType.medical_negligence: {
                "priority": "high",
                "applicable_laws": ["Consumer Protection Act 2019", "NMC Act 2020"],
                "recommended_steps": [
                    "Collect all medical records immediately",
                    "Get a second opinion from another doctor",
                    "File complaint with District Consumer Commission",
                    "Also complain to State Medical Council"
                ],
                "emergency_contacts": ["National Consumer Helpline: 1800-11-4000", "Police: 100 (for death cases)"]
            },
            SituationType.caste_discrimination: {
                "priority": "critical",
                "applicable_laws": ["SC/ST PoA Act 1989", "Article 17", "PCR Act 1955"],
                "recommended_steps": [
                    "File FIR at police station (they cannot refuse under SC/ST Act)",
                    "Contact SC/ST Cell in your district",
                    "Apply for victim compensation from District Collector",
                    "Contact National SC/ST Commission"
                ],
                "emergency_contacts": ["Police: 100", "SC/ST Commission: 011-23354969", "NALSA: 15100"]
            },
            SituationType.child_abuse: {
                "priority": "critical",
                "applicable_laws": ["POCSO Act 2012", "JJ Act 2015", "Child Labour Act"],
                "recommended_steps": [
                    "File FIR immediately at nearest police station",
                    "Call Childline: 1098 (free, 24/7)",
                    "Case must be tried in Special POCSO Court",
                    "Apply for interim compensation from DLSA"
                ],
                "emergency_contacts": ["Childline: 1098", "Police: 100", "NCPCR: 1800-121-2830"]
            },
            SituationType.environmental_pollution: {
                "priority": "medium",
                "applicable_laws": ["EPA 1986", "NGT Act 2010", "Air Act 1981"],
                "recommended_steps": [
                    "Document pollution with photos and health impact evidence",
                    "File complaint with State Pollution Control Board",
                    "File petition at National Green Tribunal (NGT)",
                    "Contact local Municipal Corporation for noise/dumping"
                ],
                "emergency_contacts": ["CPCB Helpline: 1800-11-4455"]
            },
            SituationType.loan_harassment: {
                "priority": "medium",
                "applicable_laws": ["RBI Fair Practices Code", "NI Act Section 138"],
                "recommended_steps": [
                    "Document all harassing calls with dates/times",
                    "File complaint with bank Grievance Redressal Officer",
                    "File at RBI Banking Ombudsman: bankingombudsman.rbi.org.in",
                    "For threatening behavior: file FIR at police station"
                ],
                "emergency_contacts": ["RBI Ombudsman: bankingombudsman.rbi.org.in", "Cyber Crime: 1930"]
            },
            SituationType.rti_denial: {
                "priority": "medium",
                "applicable_laws": ["RTI Act 2005", "Prevention of Corruption Act 1988"],
                "recommended_steps": [
                    "File RTI online at rtionline.gov.in",
                    "If no response in 30 days: file First Appeal to First Appellate Authority",
                    "File Second Appeal to CIC/SIC within 90 days",
                    "For bribery: report to Anti-Corruption Bureau (ACB)"
                ],
                "emergency_contacts": ["CVC Hotline: 011-24600200"]
            },
            SituationType.cyberbullying: {
                "priority": "high",
                "applicable_laws": ["IT Act-66", "IT Act-67", "BNS-78"],
                "recommended_steps": [
                    "Screenshot and preserve ALL evidence before blocking",
                    "Report to cybercrime.gov.in",
                    "Call Cyber Crime Helpline: 1930 (24/7)",
                    "File FIR at local police station"
                ],
                "emergency_contacts": ["Cyber Crime Helpline: 1930", "Women Helpline: 1091"]
            },
        }

    def train(self, data_path: str = "app/data/situations.csv"):
        """Train the situation classification model using BERT"""
        print("Loading training data for situation classification...")

        try:
            df = pd.read_csv(data_path)
        except FileNotFoundError:
            print("Training data not found. Creating synthetic data for demonstration...")
            df = self._create_synthetic_data()

        self.dataset_size = len(df)

        # Map string labels to integers
        df['label'] = df['situation_type'].map(self.reverse_label_map)

        # Determine a safe test split for small datasets
        n_classes = len(self.label_map)
        n_samples = len(df)
        test_size = max(n_classes, int(n_samples * 0.2))
        if test_size >= n_samples:
            test_size = max(n_classes, n_samples - n_classes)
        if test_size < n_classes:
            test_size = n_classes

        stratify = df['label'] if n_samples >= 2 * n_classes else None
        if stratify is None:
            print("Warning: Small situation dataset detected. Using a simple split without stratification.")

        train_texts, test_texts, train_labels, test_labels = train_test_split(
            df['description'].tolist(),
            df['label'].tolist(),
            test_size=test_size,
            random_state=42,
            stratify=stratify
        )

        # Load tokenizer and model
        model_name = "xlm-roberta-base"  # Switch to xlm-roberta-base for Hinglish/multilingual support (as indic-bert is gated)
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSequenceClassification.from_pretrained(
            model_name,
            num_labels=len(self.label_map)
        )

        # Add padding token if not present
        if self.tokenizer.pad_token is None:
            self.tokenizer.add_special_tokens({'pad_token': self.tokenizer.eos_token})
            self.tokenizer.pad_token = self.tokenizer.eos_token
            self.tokenizer.pad_token_id = self.tokenizer.eos_token_id
            self.model.resize_token_embeddings(len(self.tokenizer))

        self.model.config.pad_token_id = self.tokenizer.pad_token_id

        # Tokenize data with fixed-length padding
        train_encodings = self.tokenizer(
            train_texts,
            truncation=True,
            padding='max_length',
            max_length=512,
            return_tensors='pt'
        )
        test_encodings = self.tokenizer(
            test_texts,
            truncation=True,
            padding='max_length',
            max_length=512,
            return_tensors='pt'
        )

        # Create datasets
        class SituationDataset(torch.utils.data.Dataset):
            def __init__(self, encodings, labels):
                self.encodings = encodings
                self.labels = labels

            def __getitem__(self, idx):
                item = {key: val[idx] for key, val in self.encodings.items()}
                item['labels'] = torch.tensor(self.labels[idx])
                return item

            def __len__(self):
                return len(self.labels)

        train_dataset = SituationDataset(train_encodings, train_labels)
        test_dataset = SituationDataset(test_encodings, test_labels)

        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        self.model.to(device)

        optimizer = AdamW(self.model.parameters(), lr=2e-5)
        loss_fn = torch.nn.CrossEntropyLoss()

        train_loader = torch.utils.data.DataLoader(train_dataset, batch_size=8, shuffle=True)
        eval_loader = torch.utils.data.DataLoader(test_dataset, batch_size=8)

        print("Training situation classifier...")
        self.model.train()

        for epoch in range(3):
            epoch_loss = 0.0
            for batch in train_loader:
                labels = batch.pop('labels').to(device)
                inputs = {key: val.to(device) for key, val in batch.items()}

                optimizer.zero_grad()
                outputs = self.model(**inputs)
                loss = loss_fn(outputs.logits, labels)
                loss.backward()
                optimizer.step()

                epoch_loss += loss.item()

            print(f"Epoch {epoch + 1}/3 - Loss: {epoch_loss / len(train_loader):.4f}")

        self.model.eval()
        predictions = []
        references = []

        with torch.no_grad():
            for batch in eval_loader:
                labels = batch.pop('labels').to(device)
                inputs = {key: val.to(device) for key, val in batch.items()}
                outputs = self.model(**inputs)
                preds = torch.argmax(outputs.logits, dim=1)
                predictions.extend(preds.cpu().tolist())
                references.extend(labels.cpu().tolist())

        self.accuracy = accuracy_score(references, predictions)
        print(f"Model Accuracy: {self.accuracy:.3f}")

        self.model.save_pretrained(self.model_path)
        self.tokenizer.save_pretrained(self.model_path)

        # Save metadata
        metadata = {
            'accuracy': self.accuracy,
            'last_trained': datetime.now().isoformat(),
            'dataset_size': self.dataset_size,
            'label_map': self.label_map
        }
        joblib.dump(metadata, f"{self.model_path}/metadata.pkl")

        self.last_trained = metadata['last_trained']
        print(f"Model saved to {self.model_path}")

    def _create_synthetic_data(self) -> pd.DataFrame:
        """Create synthetic training data for demonstration"""
        situations = [
            ("police_arrest", "Police came to my house and arrested me without telling me why. They took me to the police station."),
            ("police_arrest", "I was detained by police for questioning about a theft case. They haven't let me call my lawyer."),
            ("domestic_violence", "My husband beats me every day and threatens to throw me out of the house."),
            ("domestic_violence", "My in-laws are harassing me and demanding more dowry. They physically abuse me."),
            ("fraud_crime", "Someone cheated me online and took 50000 rupees from my bank account."),
            ("fraud_crime", "A fake investment company promised high returns and stole all my money."),
            ("privacy_breach", "My personal photos were leaked online without my permission."),
            ("privacy_breach", "A company is tracking my location and using my data without consent."),
            ("tenant_landlord", "My landlord is trying to evict me illegally without proper notice."),
            ("tenant_landlord", "Landlord increased rent illegally and is not returning my security deposit."),
            ("traffic_accident", "I was hit by a car while walking. The driver fled the scene."),
            ("traffic_accident", "My car was damaged in an accident. The other driver is not cooperating."),
            ("employment_issue", "My boss fired me wrongfully without any reason or notice."),
            ("employment_issue", "I haven't received my salary for 3 months. Company is not responding."),
            ("property_dispute", "My neighbor is encroaching on my property and built a wall."),
            ("property_dispute", "Someone forged documents and is claiming ownership of my land."),
        ]

        data = []
        for situation_type, description in situations:
            # Create multiple variations
            data.extend([
                {"description": description, "situation_type": situation_type},
                {"description": f"I need help with: {description.lower()}", "situation_type": situation_type},
                {"description": f"Legal advice for: {description}", "situation_type": situation_type},
            ])

        return pd.DataFrame(data)

    def load_model(self):
        """Load trained model from disk"""
        if os.path.exists(self.model_path):
            self.model = AutoModelForSequenceClassification.from_pretrained(self.model_path)
            self.tokenizer = AutoTokenizer.from_pretrained(self.model_path)

            # Load metadata
            metadata_path = f"{self.model_path}/metadata.pkl"
            if os.path.exists(metadata_path):
                metadata = joblib.load(metadata_path)
                self.accuracy = metadata['accuracy']
                self.last_trained = metadata['last_trained']
                self.dataset_size = metadata['dataset_size']
            else:
                self.accuracy = 0.0
                self.last_trained = None
                self.dataset_size = 0
        else:
            raise FileNotFoundError(f"Model not found at {self.model_path}")

    def classify(self, description: str, language: str = "en") -> SituationClassificationResponse:
        """Classify situation from description"""
        if self.model is None or self.tokenizer is None:
            raise ValueError("Model not loaded. Call load_model() first.")

        # Tokenize input
        inputs = self.tokenizer(
            description,
            return_tensors="pt",
            truncation=True,
            padding=True,
            max_length=512
        )

        # Get predictions
        with torch.no_grad():
            outputs = self.model(**inputs)
            probabilities = torch.nn.functional.softmax(outputs.logits, dim=1)
            predicted_class = torch.argmax(probabilities, dim=1).item()
            confidence = probabilities[0][predicted_class].item()

        # Get situation type
        situation_type = self.label_map[predicted_class]

        # Get situation-specific response
        response_data = self.situation_responses[situation_type]

        # Generate summary
        summary = f"This appears to be a {situation_type.value.replace('_', ' ')} situation requiring {response_data['priority']} priority legal attention."

        return SituationClassificationResponse(
            situation_type=situation_type,
            confidence=round(confidence * 100, 1),
            priority=response_data["priority"],
            summary=summary,
            applicable_laws=response_data["applicable_laws"],
            recommended_steps=response_data["recommended_steps"],
            emergency_contacts=response_data["emergency_contacts"]
        )

    def get_accuracy(self) -> float:
        return self.accuracy

    def get_last_trained(self) -> str:
        return self.last_trained

    def get_dataset_size(self) -> int:
        return self.dataset_size
=======
import os
import json
import logging
import requests
from app.models.legal_retriever import LegalRetriever

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SituationClassifier:
    def __init__(self):
        self.model_name = "Groq LLaMA 3 (Cloud)"
        self.is_loaded = False
        self.retriever = LegalRetriever()
        
    def load_model(self):
        """Initialize the API connection."""
        self.api_key = os.environ.get("GROQ_API_KEY")
        if not self.api_key:
            logger.error("GROQ_API_KEY is not set in the environment.")
            return False
            
        self.is_loaded = True
        logger.info(f"Model loaded successfully using {self.model_name}")
        return True

    def predict(self, text: str) -> dict:
        """Predict the situation type using Local RAG and the Groq API."""
        if not self.is_loaded:
            if not self.load_model():
                raise Exception("Model failed to load.")

        # 1. Retrieve the exact BNS laws based on the user's situation
        logger.info(f"Retrieving legal context for: {text}")
        legal_context = self.retriever.search(text, top_k=3)

        # 2. Inject context into the System Prompt
        system_prompt = (
            "You are an expert legal AI assistant for India. Your ONLY job is to analyze the user's situation and output a strict JSON object.\n"
            "Do NOT include any pleasantries, markdown, or text outside the JSON. "
            "To ensure accuracy, you MUST formulate your response strictly based on the provided CONTEXT LAWS.\n\n"
            f"CONTEXT LAWS:\n{legal_context}\n\n"
            "You MUST structure your thought process and output EXACTLY these keys in this order:\n"
            "1. \"analysis_of_people\": A string detailing exactly who is involved, their relationships, and their legal standing in this context.\n"
            "2. \"bns_sections\": A list of strings mapping the context to the corresponding Bharatiya Nyaya Sanhita (BNS) sections found in the CONTEXT LAWS.\n"
            "3. \"situation_type\": A short snake_case category (e.g., 'police_arrest', 'fraud_crime', 'domestic_violence', 'property_dispute').\n"
            "4. \"confidence\": A float between 0.0 and 100.0.\n"
            "5. \"priority\": A string, strictly one of: 'High', 'Medium', 'Low'.\n"
            "6. \"summary\": A 1-2 sentence summary of the immediate action the user should take.\n"
            "7. \"applicable_laws\": A list of strings detailing relevant Indian laws or constitutional rights, based strictly on the BNS sections.\n"
            "8. \"recommended_steps\": A list of actionable, highly specific strings for the user's next steps.\n"
            "9. \"emergency_contacts\": A list of relevant emergency numbers in India (e.g., ['112', '1091', '1098'] or []).\n\n"
            "EXAMPLE INPUT:\n"
            "My landlord threw my belongings out and changed the locks without any notice.\n"
            "EXAMPLE OUTPUT:\n"
            "{\n"
            "  \"analysis_of_people\": \"The tenant (victim) has lawful possession through a tenancy. The landlord (perpetrator) is attempting an illegal eviction without due process of law.\",\n"
            "  \"bns_sections\": [\"BNS 329 (Criminal trespass)\", \"BNS 330 (House-trespass)\", \"BNS 324 (Mischief)\"],\n"
            "  \"situation_type\": \"tenant_landlord_dispute\",\n"
            "  \"confidence\": 95.0,\n"
            "  \"priority\": \"High\",\n"
            "  \"summary\": \"You have been illegally evicted. You need to file a police complaint immediately to regain possession.\",\n"
            "  \"applicable_laws\": [\"Protection against unlawful eviction under state Rent Control Acts\", \"Right to peaceful possession\", \"BNS 329 (Criminal trespass)\"],\n"
            "  \"recommended_steps\": [\"Call 112 immediately to report illegal dispossession\", \"Gather rent receipts and tenancy agreement as proof of possession\", \"File an FIR for criminal trespass and mischief under BNS 329 and BNS 324\", \"File a suit for injunction in civil court to restore possession\"],\n"
            "  \"emergency_contacts\": [\"112\"]\n"
            "}"
        )

        try:
            response = requests.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "qwen/qwen3.8-27b",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": text}
                    ],
                    "response_format": {"type": "json_object"},
                    "temperature": 0.1
                }
            )
            response.raise_for_status()
            response_text = response.json()["choices"][0]["message"]["content"]
            
            # Try to parse JSON from the raw text
            try:
                result_json = json.loads(response_text.strip())
                # Ensure confidence is a float
                if isinstance(result_json.get("confidence"), str):
                    result_json["confidence"] = float(result_json["confidence"])
                return result_json
                
            except json.JSONDecodeError:
                logger.error(f"Failed to parse JSON from model output. Raw output: {response_text}")
                raise
            
        except Exception as e:
            logger.error(f"Groq API classification failed: {e}")
            return {
                "analysis_of_people": "Error analyzing the people involved.",
                "bns_sections": [],
                "situation_type": "unknown_scenario",
                "confidence": 0.0,
                "priority": "Medium",
                "summary": "Error analyzing the situation locally.",
                "applicable_laws": [],
                "recommended_steps": ["Consult a legal professional or try again."],
                "emergency_contacts": []
            }
>>>>>>> Stashed changes
