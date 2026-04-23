import pandas as pd
import random
import os

# Categories from SituationClassifier
CATEGORIES = [
    "police_arrest",
    "domestic_violence",
    "fraud_crime",
    "privacy_breach",
    "tenant_landlord",
    "traffic_accident",
    "employment_issue",
    "property_dispute"
]

TEMPLATES = {
    "police_arrest": [
        "Police came to my house and {action} me {reason}.",
        "I was {action} by police while {activity}.",
        "The cops took me to the station without {detail}.",
        "I need help, my {relative} has been {action} by the police {time}.",
        "Is it legal for police to {action} someone without {detail}?",
        "Help! Police are {action} my friend right now."
    ],
    "domestic_violence": [
        "My {relative} is {action} me and threatening to {threat}.",
        "I am facing physical {action} from my {relative}.",
        "My in-laws are harrassing me for {detail}.",
        "I need a protection order against my {relative} who is {action} me.",
        "Domestic {action} case: my husband {detail}.",
        "My {relative} locks me in the room and {action} me."
    ],
    "fraud_crime": [
        "Someone cheated me online and took {amount} from my {detail}.",
        "I lost {amount} in a fake {activity} scam.",
        "A fake company promised {threat} and stole my money.",
        "My bank account was hacked and {amount} is missing.",
        "I received a call from someone claiming to be {detail} and they scammed me.",
        "Help! I've been a victim of a financial {action}."
    ],
    "privacy_breach": [
        "My {detail} photos were leaked online without my consent.",
        "Someone is tracking my location using {activity}.",
        "A company is selling my personal {detail} to third parties.",
        "My private data was stolen in a {activity} breach.",
        "Someone is impersonating me on {activity} and posting {detail}.",
        "Unauthorized access to my {detail} account."
    ],
    "tenant_landlord": [
        "My landlord is trying to {action} me without {detail}.",
        "The owner is not returning my security deposit of {amount}.",
        "Rent dispute: landlord increased rent by {amount} illegally.",
        "My landlord cut off my {detail} connection.",
        "I received an illegal {action} notice from my landlord.",
        "Problems with my {relative} who is my tenant."
    ],
    "traffic_accident": [
        "I was hit by a {activity} while crossing the road.",
        "My car was badly damaged in an accident with a {activity}.",
        "The driver of the {activity} fled after hitting me.",
        "Need legal help for a {activity} accident claim.",
        "I am hospitalized after a major accident on {detail}.",
        "Police are not filing an FIR for my road accident case."
    ],
    "employment_issue": [
        "My boss fired me {reason} without any {detail}.",
        "I haven't received my salary for {detail}.",
        "Harassment at workplace by my {relative}.",
        "Wrongful termination from my job at {activity}.",
        "The company is not providing my {detail} benefits.",
        "Discrimination at work based on my {detail}."
    ],
    "property_dispute": [
        "My neighbor is encroaching on my {detail}.",
        "Someone forged documents to claim ownership of my {activity}.",
        "Family dispute over ancestral {detail}.",
        "Illegal construction on my {activity} plot.",
        "Transfer of {detail} ownership issues.",
        "My brother is not giving me my share of the {activity}."
    ]
}

FILLERS = {
    "action": ["arrested", "detained", "beating", "hitting", "harassing", "scamming", "evicting", "firing", "threatening"],
    "reason": ["without a warrant", "for no reason", "wrongfully", "suddenly", "violently", "illegally"],
    "activity": ["walking", "investing", "on Facebook", "driving a truck", "at the office", "at my shop", "online"],
    "detail": ["mobile", "bank", "private", "eviction", "salary", "land", "house", "water", "electricity", "PAN card", "Aadhar"],
    "amount": ["50,000 rupees", "1 lakh", "a huge amount", "my life savings", "my monthly bonus"],
    "relative": ["husband", "wife", "father", "landlord", "boss", "neighbor", "brother", "friend"],
    "threat": ["throw me out", "high returns", "kill me", "destroy my reputation"],
    "time": ["at midnight", "this morning", "two days ago", "just now"]
}

def generate_sample(category):
    template = random.choice(TEMPLATES[category])
    
    # Simple replacement loop
    sample = template
    for key, values in FILLERS.items():
        placeholder = "{" + key + "}"
        if placeholder in sample:
            sample = sample.replace(placeholder, random.choice(values))
            
    return sample

def main():
    data = []
    samples_per_category = 20  # Total 160 samples (fast enough for CPU training)
    
    for category in CATEGORIES:
        for _ in range(samples_per_category):
            description = generate_sample(category)
            data.append({
                "description": description,
                "situation_type": category
            })
            
    df = pd.DataFrame(data)
    
    # Ensure directory exists
    os.makedirs("app/data", exist_ok=True)
    
    output_path = "app/data/situations_expanded.csv"
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} samples in {output_path}")

if __name__ == "__main__":
    main()
