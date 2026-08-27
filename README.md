# NyayaSetu — न्यायसेतु | Quick Start Guide

## 🚀 How to Run the App

The application consists of a React frontend and a FastAPI (Python) backend. You will need to run both simultaneously in separate terminals.

### 1. Environment Variables
Create a `.env` file at the root of the project and ensure you have the following keys:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
```

### 2. Start the FastAPI Backend (Terminal 1)
```bash
cd ml-backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

### 3. Start the React Frontend (Terminal 2)
```bash
# Go to project root (if not already there)
npm install
npm run dev
```

The app will open at **http://localhost:3000** automatically!

---

### 🧠 Advanced ML Architecture
- **Situation Analyzer**: Rebuilt with a modern RAG (Retrieval-Augmented Generation) pipeline using local ChromaDB and the **Groq API** for lightning-fast legal law retrieval and analysis.
- **Smart FIR Generator**: Uses the **Gemini API** to convert natural language citizen complaints into structured, BNS-compliant FIR drafts.

---

## 📋 What's Been Built

### 22 Full Pages
| # | Page | URL | Feature |
|---|------|-----|---------|
| 1 | Landing | `/` | Hero, Features, Stats, Testimonials |
| 2 | Auth | `/auth` | Multi-role login (Citizen/Lawyer/Court), Google OAuth stub |
| 3 | Dashboard | `/dashboard` | Role-based dashboard, cases, quick actions |
| 4 | Situation Analyzer | `/situation` | 🎤 Voice input, AI rights analysis, ELI5 mode |
| 5 | Law Search | `/law-search` | Full-text IPC+BNS search engine |
| 6 | IPC/BNS Explorer | `/ipc-bns` | Side-by-side IPC↔BNS comparison |
| 7 | Case Tracker | `/cases` | Case timeline, hearing dates |
| 8 | Court Updates | `/court-updates` | 🔴 LIVE SC/HC judgment feed |
| 9 | Judge Analyzer | `/judge-analyzer` | Charts: verdict rates, bail stats |
| 10 | Outcome Predictor | `/outcome-predictor` | ML case outcome prediction |
| 11 | Smart FIR | `/smart-fir` | 5-step FIR wizard, print-ready |
| 12 | Evidence Locker | `/evidence-locker` | Local encrypted file storage |
| 13 | Lawyer Connect | `/lawyer-connect` | 12 verified lawyers, WhatsApp/call |
| 14 | Legal Feed | `/legal-feed` | AI-personalized legal news |
| 15 | Scenarios | `/scenarios` | Interactive legal learning game |
| 16 | Gov Procedures | `/gov-procedures` | Aadhaar, PAN, Passport, etc. |
| 17 | Case Reference | `/case-reference` | 8 landmark SC judgments |
| 18 | ELI5 Mode | `/eli5` | Laws explained for kids |
| 19 | Location Law | `/location-law` | State-specific law awareness |
| 20 | Contract Analyzer | `/contract-analyzer` | 🆕 AI contract risk detection |
| 21 | RTI Generator | `/rti-generator` | 🆕 Auto RTI application |
| 22 | Cyber Crime | `/cyber-crime` | 🆕 6-type cyber crime guide |

### Extra Out-of-the-Box Features Added
- **Contract Analyzer** — NLP-based risky clause detection under Indian law
- **RTI Generator** — Auto-generate Right to Information applications
- **Cyber Crime Assistant** — Step-by-step for UPI fraud, cyberbullying, phishing
- **BNS vs IPC Compare Mode** — Side-by-side July 2024 law reform comparison
- **Floating AI Chatbot** — Available on ALL pages, voice-enabled
- **Emergency Mode** — One-click full-screen rights overlay with 8 hotlines
- **Location Awareness** — State-specific laws + crime index for 6 states
- **Legal Scenario Simulator** — Game with scoring system

### Demo Login
- **Email:** `citizen@nyayasetu.in` | **Password:** anything
- **Lawyer login:** `lawyer@nyayasetu.in`
- **Court Officer:** `court@nyayasetu.in`

---

## 🎨 Design Features
- **Teal (#0d9488) + Cream (#FEFCE8)** premium palette
- **Dark mode toggle** (saved to localStorage)
- **Glassmorphism** cards with backdrop blur
- **Micro-animations** on all interactions
- **Inter + Noto Sans Devanagari** fonts
- **Fully responsive** (mobile sidebar toggle)

## 🌐 Language Support
Switch between **English / हिंदी / मराठी** from the navbar globe icon.
