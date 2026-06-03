# 🚀 NyayaSetu: Final Push Task Allocation

This document outlines the detailed, technical breakdown of what each sub-team needs to implement to make the project robust for the final viva and government funding pitches.

---

## 🛡️ Team 1: Cyber Security & Digital Forensics
**Members:** Shetty & Shruti  
**Primary Goal:** Transform the "Evidence Locker" into a secure, tamper-proof, court-admissible digital forensics vault.

### 1. End-to-End Encryption (E2EE) Module
Currently, files uploaded to Firebase Storage are stored as raw files. We need to encrypt them locally before they leave the browser.
*   **Files to Edit:** `src/pages/EvidenceLocker.jsx` and create a new `src/utils/cryptoUtils.js`
*   **Implementation:** 
    *   Use the browser's native `window.crypto.subtle` API (AES-GCM encryption).
    *   Prompt the user for a 4-digit "Vault PIN" before uploading. 
    *   Convert the file to an ArrayBuffer, encrypt it using the PIN, and upload the encrypted blob to Firebase.
    *   When the user wants to download/view the file, prompt for the PIN, download the blob, and decrypt it locally.

### 2. Evidence Integrity & Tamper-Proofing (Hashing)
In digital forensics, you must mathematically prove evidence hasn't been altered (like photoshopped images).
*   **Files to Edit:** `src/pages/EvidenceLocker.jsx`
*   **Implementation:**
    *   Calculate the **SHA-256 Hash** of the file buffer the moment the user selects it for upload.
    *   Save this hash string in Firestore alongside the file's name and upload date.
    *   When the file is decrypted and downloaded later, recalculate the hash. If the hashes match, display a green `✅ Integrity: VERIFIED` badge in the UI.

### 3. Chain of Custody (Audit Logs)
A system must track who accessed the evidence and when to maintain a legal chain of custody.
*   **Files to Edit:** `src/firebase/collections.js` & `src/pages/EvidenceLocker.jsx`
*   **Implementation:**
    *   Create a new Firestore collection called `audit_logs`.
    *   Write a helper function to log an event every time a user triggers an action: `{ timestamp: Date.now(), action: 'UPLOADED' | 'DELETED' | 'VIEWED', fileId: '...', userAgent: navigator.userAgent }`.
    *   Add an "Audit History" button on each file in the locker that opens a modal showing the timeline of interactions.

### 4. Zero-Trust Access Control (Firebase Security Rules)
Ensure that even if someone hacks the frontend, the database rejects unauthorized access.
*   **Files to Edit:** Firebase Console -> Firestore Rules & Storage Rules
*   **Implementation:**
    *   Write strict rules ensuring `request.auth.uid == resource.metadata.ownerId`. This guarantees that an evidence file can *only* be read or downloaded by the exact user account that uploaded it.

---

## 🧠 Team 2: AI & Core Tech
**Members:** Chir & Sarah  
**Primary Goal:** Overhaul the chatbot to be highly intelligent, expand BNS integration, and refine the ML predictive models.

### 1. Smart Legal Chatbot Overhaul
The current chatbot is weak, loses context, and provides basic answers.
*   **Files to Edit:** `src/components/ui/Chatbot.jsx` & `src/utils/aiEngine.js`
*   **Implementation:**
    *   **Contextual Memory:** Restructure the chatbot state to hold an array of message history (e.g., `[{role: 'user', content: '...'}, {role: 'assistant', content: '...'}]`) so it remembers what was said 3 messages ago.
    *   **Prompt Engineering:** Update the system prompt to explicitly restrict the AI to Indian Law. Tell it to respond *only* with applicable BNS/BNSS/IPC sections, and completely refuse to answer non-legal questions (e.g., "I only assist with Indian legal matters").

### 2. Expand Situation Analyzer (BNS RAG)
We built a highly detailed rule for "Theft", but we need comprehensive coverage for other major issues so the app feels complete.
*   **Files to Edit:** `src/utils/aiEngine.js` (and the Python ML backend if applicable).
*   **Implementation:**
    *   Create detailed rule profiles for **Domestic Violence, Online Fraud, Cyberbullying, and Employment Disputes**.
    *   For each of these 4 situations, you must write out the exact BNS sections, the AI Reasoning ("Why am I seeing this?"), and draft a fill-in-the-blank **FIR Application Template** tailored to that specific crime.

### 3. ML Backend Tuning & Integration
The AI needs to understand how real Indian citizens type their problems (Hinglish, slang, typos).
*   **Files to Edit:** `ml-backend/app/models/situation_classifier.py` and `app/data/situations.csv`
*   **Implementation:**
    *   Expand the training dataset CSV with colloquial phrases (e.g., "mera paisa chori ho gaya", "landlord is harassing me"). 
    *   Retrain the DialoGPT/classification model locally.
    *   Ensure the frontend `SituationAnalyzer.jsx` correctly receives and displays the Confidence Score and Severity Priority from the python backend.

### 4. Decision Support System Analytics
Make the AI Decision Support System visually impressive for the examiners.
*   **Files to Edit:** `src/pages/OutcomePredictor.jsx` & `src/pages/JudgeAnalyzer.jsx`
*   **Implementation:**
    *   Integrate a charting library (like Chart.js or Recharts).
    *   Instead of just showing text, render beautiful pie charts for "Win Probability" and bar charts for "Average Case Duration" based on the statistical data.

### 5. PWA Offline Mode & Caching (Critical for Rural Access)
To get government funding, the app must work in low-connectivity areas.
*   **Files to Edit:** `vite.config.js` & Service Worker config
*   **Implementation:**
    *   Configure the PWA to cache the BNS/IPC dictionaries, translation files, and static legal resources.
    *   Ensure that if a user loses internet, they can still open the app, read their rights, and draft offline FIRs.

### 6. RTI PDF Generator Engine
The RTI module needs to output official, print-ready documents.
*   **Files to Edit:** `src/pages/RTIGenerator.jsx`
*   **Implementation:**
    *   Integrate a library like `jspdf` or `html2pdf.js`.
    *   Take the user's inputs and format them perfectly into the standard Indian RTI Application format.
    *   Add a "Download as PDF" button that generates the file instantly on the client side.

### 7. Legal Calculators Update (BNSS Compliance)
Ensure our utility tools are mathematically and legally accurate.
*   **Files to Edit:** `src/pages/CourtFeeCalc.jsx` & `src/pages/LegalDeadlineCalc.jsx`
*   **Implementation:**
    *   Research and update the formulas to reflect current 2024-2025 state-wise court fee percentages.
    *   Update the limitation period calculator to explicitly align with the new BNSS timelines instead of the old CrPC.

### 8. Accessibility (a11y) & UI Polish
Government projects require strict accessibility compliance (WCAG).
*   **Files to Edit:** All core UI components.
*   **Implementation:**
    *   Run Chrome Lighthouse audits. Fix all contrast issues, missing `aria-labels`, and ensure full keyboard navigability (for visually impaired users).
    *   Add smooth micro-animations to make the application feel premium during the final presentation.
