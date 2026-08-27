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

    def classify(self, text: str, language: str = 'en') -> dict:
        """Classify the situation type using Local RAG and the Groq API."""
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
            "6. \"summary\": A simple, jargon-free explanation (about 3-4 sentences) that explains the legal situation in plain English (like explaining to a 10-year-old) and summarizes the immediate actions the user should take. Avoid complex technical terms.\n"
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
            "  \"summary\": \"Your landlord cannot legally force you out or lock you out without permission from a court, even if you are behind on rent. This is called an illegal eviction and it is against the law. You should call the police right away to help you get back into your home, and you can file a formal complaint if the landlord refuses to let you in.\",\n"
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
