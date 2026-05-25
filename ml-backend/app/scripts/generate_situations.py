import pandas as pd
import random
import os

# ── Categories ────────────────────────────────────────────────────────────────
# Expanded from 8 → 16 categories to cover all common Indian legal grievances.
# Each category corresponds to a rule in the frontend aiEngine.js situationRules.
CATEGORIES = [
    "police_arrest",
    "domestic_violence",
    "fraud_crime",
    "privacy_breach",
    "tenant_landlord",
    "traffic_accident",
    "employment_issue",
    "property_dispute",
    # New categories:
    "consumer_complaint",
    "medical_negligence",
    "caste_discrimination",
    "child_abuse",
    "environmental_pollution",
    "loan_harassment",
    "rti_denial",
    "cyberbullying",
]

TEMPLATES = {
    "police_arrest": [
        "Police came to my house and {action} me {reason}.",
        "I was {action} by police while {activity}.",
        "The cops took me to the station without {detail}.",
        "I need help, my {relative} has been {action} by the police {time}.",
        "Is it legal for police to {action} someone without {detail}?",
        "Help! Police are {action} my friend right now.",
        "My {relative} was arrested without any arrest warrant or explanation.",
        "Police locked up my son for {detail} without following proper procedure.",
        "They put me in lockup without telling me why. This is {reason}.",
        "Police detained me overnight without producing me before a magistrate.",
    ],
    "domestic_violence": [
        "My {relative} is {action} me and threatening to {threat}.",
        "I am facing physical {action} from my {relative}.",
        "My in-laws are harassing me for {detail}.",
        "I need a protection order against my {relative} who is {action} me.",
        "Domestic {action} case: my husband {detail}.",
        "My {relative} locks me in the room and {action} me.",
        "My husband beats me regularly and threatens to {threat} if I tell anyone.",
        "My in-laws demand {detail} and abuse me every day.",
        "I am scared to go home because my {relative} is violent.",
        "My wife/husband is subjecting me to both physical and mental {action}.",
    ],
    "fraud_crime": [
        "Someone cheated me online and took {amount} from my {detail}.",
        "I lost {amount} in a fake {activity} scam.",
        "A fake company promised {threat} and stole my money.",
        "My bank account was hacked and {amount} is missing.",
        "I received a call from someone claiming to be {detail} and they scammed me.",
        "Help! I've been a victim of a financial {action}.",
        "A fraudster used my UPI ID to transfer {amount} from my account.",
        "Someone created a fake website of a famous brand and scammed me.",
        "I invested {amount} in a Ponzi scheme that turned out to be fake.",
        "Someone sent me a fake lottery winning message and took my {detail}.",
    ],
    "privacy_breach": [
        "My {detail} photos were leaked online without my consent.",
        "Someone is tracking my location using {activity}.",
        "A company is selling my personal {detail} to third parties.",
        "My private data was stolen in a {activity} breach.",
        "Someone is impersonating me on {activity} and posting {detail}.",
        "Unauthorized access to my {detail} account.",
        "My Aadhaar data appears to have been compromised by a {activity}.",
        "A company refused to delete my personal data despite my request.",
        "My phone is tapped and someone is monitoring my calls.",
        "My private {detail} was shared without permission in a WhatsApp group.",
    ],
    "tenant_landlord": [
        "My landlord is trying to {action} me without {detail}.",
        "The owner is not returning my security deposit of {amount}.",
        "Rent dispute: landlord increased rent by {amount} illegally.",
        "My landlord cut off my {detail} connection.",
        "I received an illegal {action} notice from my landlord.",
        "Problems with my {relative} who is my tenant.",
        "The landlord threw my belongings out without any court order.",
        "My landlord harasses me daily to vacate the flat {reason}.",
        "The property owner has not returned {amount} deposit for 3 months.",
        "My rental agreement is being violated by the landlord.",
    ],
    "traffic_accident": [
        "I was hit by a {activity} while crossing the road.",
        "My car was badly damaged in an accident with a {activity}.",
        "The driver of the {activity} fled after hitting me.",
        "Need legal help for a {activity} accident claim.",
        "I am hospitalized after a major accident on {detail}.",
        "Police are not filing an FIR for my road accident case.",
        "A drunk driver hit my bike and drove away.",
        "My {relative} was killed in a hit-and-run accident on the highway.",
        "The hospital is refusing to treat me without payment after an accident.",
        "I want to claim compensation from MACT for my accident injuries.",
    ],
    "employment_issue": [
        "My boss fired me {reason} without any {detail}.",
        "I haven't received my salary for {detail}.",
        "Harassment at workplace by my {relative}.",
        "Wrongful termination from my job at {activity}.",
        "The company is not providing my {detail} benefits.",
        "Discrimination at work based on my {detail}.",
        "My employer deducted {amount} from my salary without explanation.",
        "I was sexually harassed at my workplace by a senior manager.",
        "My company has not paid PF for the last two years.",
        "I was fired via WhatsApp without any notice period.",
    ],
    "property_dispute": [
        "My neighbor is encroaching on my {detail}.",
        "Someone forged documents to claim ownership of my {activity}.",
        "Family dispute over ancestral {detail}.",
        "Illegal construction on my {activity} plot.",
        "Transfer of {detail} ownership issues.",
        "My brother is not giving me my share of the {activity}.",
        "Someone occupied my land using fake sale deed during my absence.",
        "My {relative} sold the family property without my knowledge.",
        "The builder has not registered my flat despite full payment.",
        "Encroachment on my agricultural land by a powerful neighbor.",
    ],
    "consumer_complaint": [
        "I bought a {detail} that stopped working within {time} of purchase.",
        "An online seller sent me a fake product instead of the real {detail}.",
        "The {activity} company is refusing to give me a refund for {amount}.",
        "I ordered {detail} online but never received it despite payment.",
        "A service provider charged me {amount} for a service never rendered.",
        "The company sold me an {action} product and now ignores my complaints.",
        "I was overcharged by {amount} at a {activity} store.",
        "My warranty claim for a defective {detail} was rejected unfairly.",
        "A restaurant served adulterated food that made my {relative} sick.",
        "The builder took full payment but is delaying possession by {time}.",
    ],
    "medical_negligence": [
        "A doctor gave my {relative} wrong medicine and their condition worsened.",
        "The hospital refused to treat my {relative} in an emergency.",
        "A surgical {action} went wrong due to the doctor's carelessness.",
        "The doctor operated on the wrong body part of my {relative}.",
        "The hospital is not providing my {relative}'s medical records.",
        "My {relative} died due to the negligence of the {detail} hospital.",
        "A doctor prescribed the wrong dosage of medicine causing serious harm.",
        "The hospital charged {amount} but provided substandard treatment.",
        "My {relative} got an infection at the hospital due to unsterile conditions.",
        "The doctor failed to diagnose a serious disease for {detail}.",
    ],
    "caste_discrimination": [
        "I was denied entry into a temple because of my {detail} caste.",
        "My {relative} was physically assaulted because of their caste.",
        "A government official refused to help me citing my {detail} background.",
        "I am being discriminated against at {activity} because of my caste.",
        "Untouchability is being practiced against my community in {detail}.",
        "My {relative} received death threats for inter-caste {action}.",
        "Upper-caste neighbors are preventing us from using the common {detail}.",
        "My {relative} was humiliated publicly and called derogatory caste names.",
        "A Dalit student was expelled from {activity} citing {reason}.",
        "The SC/ST atrocity FIR was refused by the {action} police officer.",
    ],
    "child_abuse": [
        "My child was sexually abused by a {relative} at {activity}.",
        "A teacher at my child's school physically abused my {relative}.",
        "My neighbor's child is being subjected to {action} child labor.",
        "I suspect the {relative} of my friend's child is abusing them.",
        "My child went missing {time} ago and police are not helping.",
        "A {detail} man tried to {action} my minor child near school.",
        "Someone is grooming my child online and sending inappropriate {detail}.",
        "The school is using child labor to {action} the students.",
        "My minor daughter was trafficked by {relative} {time}.",
        "Physical {action} of minor by guardian needs immediate intervention.",
    ],
    "environmental_pollution": [
        "A factory near my house is releasing {detail} into our river.",
        "The noise from a {activity} plant is unbearable and affecting my health.",
        "Illegal {action} is happening near my village causing air pollution.",
        "Industrial {detail} waste is dumped in our fields at night.",
        "My {detail} water supply is contaminated due to nearby factory waste.",
        "My children are getting sick due to chemical {action} from {activity}.",
        "A {activity} unit is operating without environmental clearance.",
        "Burning of {detail} is causing severe air pollution in my locality.",
        "The municipality is not treating sewage before releasing into the river.",
        "Construction debris is being dumped near my {detail} locality.",
    ],
    "loan_harassment": [
        "A recovery agent from {detail} is calling me at {time} for loan repayment.",
        "Loan app agents are threatening me and contacting my {relative} and colleagues.",
        "My bank is using {action} means to recover a small loan amount.",
        "An illegal loan app accessed my contacts and sent defamatory messages.",
        "The recovery agent used abusive language against my {relative}.",
        "My bank {detail} is not following RBI fair practices guidelines.",
        "I am being harassed for a loan I already repaid {time} ago.",
        "A cheque given to {detail} has bounced due to banking errors.",
        "I borrowed {amount} from an unlicensed lender who is now threatening me.",
        "Online loan apps are {action} my contacts and sending fake legal notices.",
    ],
    "rti_denial": [
        "I filed an RTI with {detail} department but got no reply for {time}.",
        "My RTI application was rejected {reason} by the {activity} officer.",
        "A government official demanded {amount} as bribe to process my {detail}.",
        "The PIO is not giving me the information I requested {time} ago.",
        "My {detail} application has been pending with the government for {time}.",
        "A public servant is {action} doing his job and not responding to complaints.",
        "I want to expose {detail} corruption but my complaint was ignored.",
        "The government office rejected my RTI citing {reason}.",
        "I was told to pay {amount} to get information that should be free.",
        "My Second Appeal to the Information Commissioner was {action} improperly.",
    ],
    "cyberbullying": [
        "Someone posted {detail} images of me online without consent.",
        "I am being {action} online by multiple accounts on {activity}.",
        "A fake profile using my photos is sending {detail} messages to my contacts.",
        "Someone is threatening to leak my {detail} content unless I pay {amount}.",
        "I received death/rape threats from {relative} on {activity}.",
        "My {relative} is being bullied at school via {activity} group chats.",
        "Morphed photos of me are being circulated on {activity}.",
        "Someone hacked my social media and posted {detail} content.",
        "I am being {action} harassed by an ex-partner using multiple fake accounts.",
        "Abusive messages targeting my {detail} identity are being shared online.",
    ],
}

FILLERS = {
    "action": [
        "arrested", "detained", "beating", "hitting", "harassing", "scamming",
        "evicting", "firing", "threatening", "blackmailing", "cheating",
        "exploiting", "abusing", "refusing",
    ],
    "reason": [
        "without a warrant", "for no reason", "wrongfully", "suddenly",
        "violently", "illegally", "without notice", "unfairly", "unjustly",
    ],
    "activity": [
        "walking", "investing", "on Facebook", "driving a truck", "at the office",
        "at my shop", "online", "on Instagram", "at school", "at the workplace",
        "at the market", "near the factory", "on WhatsApp",
    ],
    "detail": [
        "mobile", "bank", "private", "eviction", "salary", "land", "house",
        "water", "electricity", "PAN card", "Aadhaar", "passport", "personal",
        "chemical", "medical", "caste", "lower", "sensitive",
    ],
    "amount": [
        "50,000 rupees", "1 lakh", "a huge amount", "my life savings",
        "my monthly bonus", "2 lakhs", "10,000 rupees", "5 lakhs",
    ],
    "relative": [
        "husband", "wife", "father", "landlord", "boss", "neighbor", "brother",
        "friend", "mother", "son", "daughter", "employer", "teacher",
    ],
    "threat": [
        "throw me out", "high returns", "kill me", "destroy my reputation",
        "harm my family", "ruin my career", "expose private photos",
    ],
    "time": [
        "at midnight", "this morning", "two days ago", "just now",
        "for 3 months", "for 6 months", "last week", "yesterday",
        "for years", "repeatedly",
    ],
}


def generate_sample(category: str) -> str:
    """Generate a random text sample for the given category."""
    template = random.choice(TEMPLATES[category])
    sample = template
    for key, values in FILLERS.items():
        placeholder = "{" + key + "}"
        if placeholder in sample:
            sample = sample.replace(placeholder, random.choice(values))
    return sample


def main(samples_per_category: int = 50):
    """
    Generate synthetic training data for all 16 grievance categories.
    Default: 50 samples × 16 categories = 800 training examples.
    Increase samples_per_category for higher accuracy (recommend 100 for production).
    """
    print(f"Generating {samples_per_category} samples × {len(CATEGORIES)} categories = {samples_per_category * len(CATEGORIES)} total...")
    data = []

    for category in CATEGORIES:
        for _ in range(samples_per_category):
            description = generate_sample(category)
            data.append({
                "description": description,
                "situation_type": category,
            })

    df = pd.DataFrame(data)
    df = df.sample(frac=1).reset_index(drop=True)  # Shuffle

    os.makedirs("app/data", exist_ok=True)
    output_path = "app/data/situations_expanded.csv"
    df.to_csv(output_path, index=False)
    print(f"✅ Generated {len(df)} samples in {output_path}")
    print(f"Category distribution:\n{df['situation_type'].value_counts()}")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Generate NyayaSetu training data")
    parser.add_argument("--samples", type=int, default=50, help="Samples per category (default: 50)")
    args = parser.parse_args()
    main(args.samples)
