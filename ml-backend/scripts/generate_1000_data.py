import os
import random
import csv

# Base scenarios for various classes
base_scenarios = {
    "police_arrest": ["police ne pakad liya", "police arrested me", "arrested without warrant", "police harassing me"],
    "domestic_violence": ["husband beats me", "pati marta hai", "wife is abusive", "domestic abuse", "in-laws dowry harassment"],
    "fraud_crime": ["paisa chori ho gaya", "online scam", "fraud alert", "bank account hacked", "stolen money"],
    "privacy_breach": ["data leak", "photo viral kar di", "identity theft", "personal photos leaked"],
    "tenant_landlord": ["landlord tang kar raha hai", "landlord evicting me", "not returning deposit", "rent dispute"],
    "traffic_accident": ["car accident", "gaadi thok di", "hit and run", "insurance not paying"],
    "employment_issue": ["boss ne nikal diya", "salary nahi di", "wrongful termination", "workplace harassment"],
    "property_dispute": ["zameen pe kabza", "illegal construction", "property share denied", "land grab"],
    "consumer_complaint": ["kharab product", "fake product received", "seller not refunding", "defective item"],
    "medical_negligence": ["doctor ne galat dawa di", "wrong surgery", "medical malpractice", "hospital overcharging"],
    "caste_discrimination": ["caste slur", "dalit bol ke mara", "untouchability", "caste based abuse"],
    "child_abuse": ["bachhe ke sath chhed chhad", "child labor", "child abuse", "minor harassment"],
    "environmental_pollution": ["factory dhua", "toxic waste dumping", "noise pollution", "water contamination"],
    "loan_harassment": ["recovery agent dhamka raha hai", "harassment by bank", "loan app abuse", "illegal recovery"],
    "rti_denial": ["rti reject ho gayi", "not getting rti reply", "rti denial", "information officer not responding"],
    "cyberbullying": ["cyber bullying", "online harassment", "trolling and threats", "fake social media profile"],
    "normal_scenario": ["my friend said hi", "eating lunch", "walking dog", "going to sleep", "sab theek hai", "koi issue nahi hai", "just watching a movie", "everything is fine", "the weather is nice", "I bought groceries"]
}

modifiers = [
    "", " please help", " what should I do?", " is this legal?", 
    " I need advice", " today.", " yesterday.", " immediately.", 
    " just now.", " in the morning.", " bhai.", " yaar.", 
    " urgently", ". Please advise."
]

prefixes = [
    "", "Help: ", "Urgent: ", "Query: ", "Legal advice needed: ", "Hi, ", "Hello, "
]

def generate_large_dataset(filepath, target_count=1000):
    all_data = []
    
    # Read existing
    if os.path.exists(filepath):
        with open(filepath, 'r') as f:
            reader = csv.reader(f)
            for row in reader:
                if len(row) == 2:
                    all_data.append((row[0], row[1]))
    else:
        all_data.append(("description", "situation_type"))
        
    print(f"Starting with {len(all_data)} rows.")
    
    # Generate new
    count = 0
    classes = list(base_scenarios.keys())
    
    while len(all_data) < target_count:
        cls = random.choice(classes)
        base = random.choice(base_scenarios[cls])
        mod = random.choice(modifiers)
        pref = random.choice(prefixes)
        
        sentence = f"{pref}{base}{mod}"
        sentence = sentence.replace(",", "").replace("\n", "")
        
        all_data.append((sentence, cls))
        count += 1
        
    # Write back
    with open(filepath, 'w', newline='') as f:
        writer = csv.writer(f)
        for row in all_data:
            writer.writerow(row)
            
    print(f"Generated {count} new rows. Total now: {len(all_data)}.")

if __name__ == "__main__":
    generate_large_dataset("app/data/situations_expanded.csv", 1000)
