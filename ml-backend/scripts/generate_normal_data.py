import os
import random

normal_phrases = [
    "my friend said hi",
    "just ate a sandwich",
    "walking my dog in the park",
    "watching a movie with family",
    "I bought some groceries",
    "the weather is nice today",
    "I am going to sleep",
    "drinking coffee at a cafe",
    "listening to music",
    "reading a book on the couch",
    "driving to work",
    "my mom called me",
    "taking a nap",
    "just checking my emails",
    "learning to code",
    "cooking dinner for myself",
    "taking a shower",
    "playing video games",
    "watering my plants",
    "chatting with my neighbor",
    "nothing is wrong here",
    "everything is fine",
    "im just chilling",
    "mera dost ne mujhe hi bola",
    "main khana kha raha hu",
    "sab theek hai",
    "kuch nahi hua",
    "main movie dekh raha tha",
    "aaj mausam achha hai",
    "main so raha tha",
    "coffee pee raha hu",
    "gaane sun raha hu",
    "kitaab padh raha hu",
    "office ja raha hu",
    "mummy ka phone aaya tha",
    "email check kar raha tha",
    "khana bana raha hu",
    "game khel raha hu",
    "padosi se baat kar raha hu",
    "koi problem nahi hai",
    "koi issue nahi hai"
]

modifiers = [
    "",
    " today",
    " just now",
    " right now",
    " in the morning",
    " yesterday",
    " at night",
    ", that's all",
    ". no problem."
]

def generate_data(filepath, count):
    if not os.path.exists(filepath):
        print(f"File {filepath} not found.")
        return
    
    with open(filepath, "a") as f:
        for _ in range(count):
            phrase = random.choice(normal_phrases) + random.choice(modifiers)
            # Remove any newlines or commas
            phrase = phrase.replace(",", "").replace("\n", "")
            f.write(f"{phrase},normal_scenario\n")

if __name__ == "__main__":
    generate_data("app/data/situations.csv", 20)
    generate_data("app/data/situations_expanded.csv", 100)
    print("Successfully added normal scenarios to datasets.")
