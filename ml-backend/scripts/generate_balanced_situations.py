import pandas as pd
import random
import os

# Define all 17 situation types
situation_types = [
    "police_arrest", "domestic_violence", "fraud_crime", "privacy_breach",
    "tenant_landlord", "traffic_accident", "employment_issue", "property_dispute",
    "consumer_complaint", "medical_negligence", "caste_discrimination", "child_abuse",
    "environmental_pollution", "loan_harassment", "rti_denial", "cyberbullying",
    "normal_scenario"
]

# Base templates for each situation
base_phrases = {
    "police_arrest": ["police arrested me", "taken into custody", "police detained me", "arrested without warrant", "cops took him away"],
    "domestic_violence": ["my husband beats me", "domestic violence", "in-laws are harassing", "physical abuse", "wife is abusive"],
    "fraud_crime": ["someone cheated me", "online fraud", "investment scam", "stolen money", "online scam"],
    "privacy_breach": ["personal data leaked", "privacy violation", "unauthorized use", "data breach", "personal photos leaked"],
    "tenant_landlord": ["landlord evicting me", "not returning deposit", "rent increase issue", "tenant rights violation", "landlord tang kar raha hai"],
    "traffic_accident": ["car accident", "hit by vehicle", "motor accident", "traffic collision", "insurance not paying"],
    "employment_issue": ["wrongful termination", "non-payment of salary", "workplace harassment", "unfair labor practices", "boss ne nikal diya"],
    "property_dispute": ["neighbor encroaching", "property ownership dispute", "boundary wall issue", "land grab", "illegal construction"],
    "consumer_complaint": ["defective product", "poor service quality", "misleading ad", "seller not refunding", "kharab product", "fake product received"],
    "medical_negligence": ["wrong surgery", "hospital overcharging", "doctor made a mistake", "medical malpractice", "wrong medication given"],
    "caste_discrimination": ["caste based abuse", "untouchability", "denied entry because of caste", "caste slurs used", "dalit bol ke mara"],
    "child_abuse": ["child labor", "child physical abuse", "school beating", "child neglect", "minor harassment"],
    "environmental_pollution": ["factory dumping waste", "water contamination", "noise pollution at night", "illegal tree cutting", "severe air pollution"],
    "loan_harassment": ["recovery agents harassing", "loan app blackmail", "illegal recovery", "bank threatening", "debt collector abuse"],
    "rti_denial": ["rti application rejected", "not getting rti reply", "rti ignored", "information denied", "public officer not responding"],
    "cyberbullying": ["online harassment", "social media abuse", "trolling and threats", "fake social media profile", "cyber bullying"],
    "normal_scenario": ["my friend said hi", "just ate a sandwich", "walking my dog", "watching a movie", "everything is fine", "sab theek hai", "nothing is wrong"]
}

# Modifiers to create variations
modifiers = [
    "", " yesterday.", " in the morning.", " urgently.", " please help.",
    " what should I do?", " I need advice.", " today.", " just now.",
    " immediately.", " yaar.", " bhai.", " is this legal?"
]
prefixes = ["", "Help: ", "Urgent: ", "Query: ", "Legal advice needed: ", "Hi ", "Hello "]

data = []
SAMPLES_PER_CLASS = 200

for stype in situation_types:
    phrases = base_phrases[stype]
    for _ in range(SAMPLES_PER_CLASS):
        phrase = random.choice(phrases)
        mod = random.choice(modifiers)
        pref = random.choice(prefixes)
        text = f"{pref}{phrase}{mod}".strip()
        data.append({"description": text, "situation_type": stype})

df = pd.DataFrame(data)
# Shuffle dataset
df = df.sample(frac=1, random_state=42).reset_index(drop=True)

os.makedirs("app/data", exist_ok=True)
df.to_csv("app/data/situations_expanded.csv", index=False)
print(f"Generated beautifully balanced dataset with {len(df)} rows ({SAMPLES_PER_CLASS} per class)!")
