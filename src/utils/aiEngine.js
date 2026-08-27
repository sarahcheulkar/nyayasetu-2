// AI Engine for NyayaSetu — Simulated NLP, Situation Analysis, and Chatbot responses
// Supports English, Hindi (हिंदी), and Marathi (मराठी) keyword matching

import { tokenMatches, tokenize } from './textMatch.js';
import { retrieveSections, formatSectionAnswer, RETRIEVAL_MIN_SCORE, RETRIEVAL_HIGH_SCORE, lookupSection } from './legalRetrieval.js';
import { alignedMappings } from '../data/aligned_mappings.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini API (Uses mock key if env var is not set - for demo purposes)
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || 'MOCK_KEY_DEMO_MODE');

/**
 * Generate structured FIR data from natural language complaint.
 */
export async function generateSmartFIR(incidentText) {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MOCK_KEY_DEMO_MODE' || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      // Demo fallback if no real key provided yet
      console.warn("Using Mock Gemini AI Mode (No API Key). Returning simulated response.");
      return new Promise(resolve => setTimeout(() => resolve({
        incidentType: 'theft',
        incidentLabel: 'Theft / Robbery',
        sections: ['BNS-303 (Theft)'],
        accusedInfo: 'Two men on a motorcycle',
        extractedFacts: incidentText,
        missingInfo: ['Time of incident', 'Exact location', 'Your name and contact']
      }), 1500));
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    const prompt = `You are an expert Indian criminal lawyer. Parse the following citizen complaint and extract the structured information to draft an FIR under the new Bharatiya Nyaya Sanhita (BNS) 2023.
      
Complaint: "${incidentText}"

Output your response ONLY as a valid JSON object with the following schema:
{
  "incidentType": "id of the type (e.g. theft, assault, fraud, domestic, cyber, accident, harassment, missingperson, property)",
  "incidentLabel": "Human readable label (e.g. Theft / Robbery)",
  "sections": ["Array of applicable BNS/BNSS/Other sections"],
  "accusedInfo": "Extracted accused details (or 'Unknown')",
  "extractedFacts": "Cleaned up professional legal wording of the incident facts",
  "missingInfo": ["Array of critical information missing from the complaint that the police will need (e.g., date, time, location)"]
}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`[${response.status}] ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    const text = data.candidates[0].content.parts[0].text;
    
    // Clean up potential markdown code blocks from JSON response
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);
  } catch (err) {
    console.error("Gemini FIR Generation Error:", err);
    throw err;
  }
}


// ── Multilingual keyword helper ──────────────────────────────────────────────
// Each rule has both English and Indic-script keywords so voice dictation in
// Hindi / Marathi triggers the correct rule even before the ML backend responds.
// ────────────────────────────────────────────────────────────────────────────

const situationRules = [
  // ── 0. THEFT / STOLEN PROPERTY (BNS-Centric) ──────────────────────────────
  {
    keywords: [
      'stolen', 'theft', 'motorcycle', 'bike stolen', 'robbery', 'snatched', 'phone stolen', 'car stolen',
      'चोरी', 'चुरा लिया', 'बाइक', 'फोन चोरी',
      'चोरी', 'बाईक', 'फोन चोरी'
    ],
    rights: [
      { title: 'Right to Register FIR', article: 'Section 173 BNSS', desc: 'Police must register an FIR for cognizable offences like theft.' }
    ],
    sections: ['BNS Section 303 (Theft)', 'BNS Section 305 (Theft in dwelling house)'],
    reason: 'The incident described involves the taking of movable property out of your possession without your consent, which constitutes Theft under BNS Section 303.',
    firTemplate: 'To The Officer-in-Charge, [Police Station Name]. \n\nSubject: FIR regarding theft of [Item/Motorcycle] \n\nRespected Sir/Madam,\nI, [Your Name], residing at [Your Address], wish to report the theft of my [Item Details, e.g., Motorcycle, Make, Model, Registration No]. The incident occurred on [Date] at approximately [Time] near [Location]. I parked the vehicle securely but upon returning, it was missing. I request you to register an FIR under BNS Section 303 and initiate an investigation. \n\nYours faithfully,\n[Your Signature]',
    eli5: 'Someone taking your property without permission is theft. You need to report this to the police immediately so they can start searching.',
    steps: [
      'Call 112 to report the incident immediately.',
      'Go to the jurisdiction police station and file an FIR.',
      'Provide vehicle registration, chassis number, or IMEI (if phone).',
      'Inform your insurance company within 24 hours.'
    ],
    emergencyAction: 'Police Control Room: 112',
    severity: 'medium',
  },
  // ── 1. ARREST / POLICE DETENTION ──────────────────────────────────────────
  {
    keywords: [
      // English
      'arrested', 'police', 'taken into custody', 'detained', 'handcuffed',
      'lockup', 'custody', 'arrested me', 'police came', 'false case',
      // Hindi
      'गिरफ्तार', 'पुलिस', 'हिरासत', 'पुलिस ने पकड़', 'झूठा केस',
      'कस्टडी', 'हथकड़ी', 'लॉकअप',
      // Marathi
      'अटक', 'पोलीस', 'ताब्यात', 'पोलिसांनी पकडले', 'खोटा गुन्हा',
    ],
    rights: [
      { title: 'Right to Know Reason for Arrest', article: 'Article 22(1)', desc: 'You must be told the grounds of arrest immediately. Ask: "Mujhe kyun pakda gaya?" Police must answer.' },
      { title: 'Right to Consult a Lawyer', article: 'Article 22(1)', desc: 'You have the right to choose and consult your lawyer immediately. Police cannot deny this.' },
      { title: 'Right to Produce Before Magistrate in 24 Hours', article: 'Article 22(2)', desc: 'You must be produced before a Magistrate within 24 hours. This is absolute. Any delay is illegal.' },
      { title: 'Right Against Self-Incrimination', article: 'Article 20(3)', desc: 'You cannot be compelled to be a witness against yourself. You can remain silent.' },
      { title: 'Right to Bail', article: 'Sections 436-450 BNSS', desc: 'For bailable offences, bail is a right. For non-bailable offences, apply to Magistrate/Sessions Court.' },
    ],
    sections: ['Article 22', 'BNS-Section 35', 'BNSS-436', 'DK Basu Guidelines'],
    eli5: 'If police takes you, they must tell you WHY. You can call a lawyer immediately. They must take you to a judge in 24 hours. You don\'t have to answer their questions. These are YOUR rights by law!',
    steps: [
      'Stay calm. Do not resist arrest.',
      'Ask police the reason for arrest — it is your constitutional right',
      'Ask to inform a family member or lawyer immediately',
      'Do not sign any blank papers or confessions',
      'Silence is YOUR right — do not confess without a lawyer present',
      'If bail-eligible, apply for bail at the police station itself',
    ],
    emergencyAction: 'NALSA Legal Aid: 15100 | Police Complaint: 100',
    severity: 'high',
  },

  // ── 2. DOMESTIC VIOLENCE ───────────────────────────────────────────────────
  {
    keywords: [
      // English
      'domestic violence', 'husband beating', 'wife beating', 'physical abuse',
      'husband hitting', 'beating me', 'beat me', 'beats me', 'hit me', 'abuse at home', 'marital abuse',
      'husband torturing', 'in-laws harassment', 'dowry harassment',
      // Hindi
      'घरेलू हिंसा', 'पति मार रहा है', 'मारपीट', 'घर में मार', 'पति ने मारा',
      'दहेज उत्पीड़न', 'ससुराल वाले परेशान', 'प्रताड़ना',
      // Marathi
      'घरगुती हिंसा', 'नवरा मारतो', 'घरात मार', 'हुंडा छळ', 'सासरचे त्रास',
    ],
    rights: [
      { title: 'Right Under Protection of Women from DV Act 2005', article: 'DV Act 2005', desc: 'File complaint before Protection Officer, Magistrate or Police. DV includes physical, sexual, emotional, verbal and economic abuse.' },
      { title: 'Right to Residence', article: 'Section 17, DV Act', desc: 'You cannot be evicted from the shared household. You have right to stay even in in-laws\' house.' },
      { title: 'Right to Protection Order', article: 'Section 18, DV Act', desc: 'Magistrate can issue Protection Order stopping abuser from committing further violence.' },
      { title: 'Right to Maintenance', article: 'Section 20, DV Act', desc: 'You are entitled to monetary relief for medical expenses, loss of earnings, damage, maintenance.' },
      { title: 'Zero FIR Right', article: 'Criminal Law Amendment', desc: 'You can file FIR at ANY police station regardless of jurisdiction.' },
    ],
    sections: ['BNS Section 85 (Cruelty by Husband or Relatives)', 'BNS Section 86 (Cruelty — Definition)', 'BNS Section 80 (Dowry Death)', 'Protection of Women from Domestic Violence Act, 2005', 'BNS Section 74 (Assault to Outrage Modesty)'],
    reason: 'You described being subjected to physical, mental, or economic harm by your husband or his relatives. Under BNS Section 85 (which replaced IPC 498A) such cruelty is a cognizable offence, and BNS Section 86 defines cruelty to include both physical harm and harassment connected to dowry demands. You are also independently protected by the civil remedies — protection order, right to residence, and maintenance — under the Protection of Women from Domestic Violence Act, 2005. That combination of criminal and civil protection is why these provisions apply to your situation.',
    firTemplate: 'To The Officer-in-Charge,\n[Police Station Name]\n\nSubject: Complaint / FIR regarding domestic violence and cruelty\n\nRespected Sir/Madam,\n\nI, [Your Name], aged [Age], wife / daughter-in-law of [Name of Husband], residing at [Your Address], wish to lodge a complaint against [Name(s) of Accused — husband / in-laws] for subjecting me to cruelty and domestic violence.\n\nSince [Date / approximate period], I have been subjected to [describe: physical assault / mental harassment / dowry demand of Rs. ____ / denial of food or money / threats]. The most recent incident occurred on [Date] at approximately [Time] at [Address of Incident], when [briefly describe what happened]. [Mention any injuries, medical treatment, or witnesses, if any.]\n\nI request you to register an FIR under BNS Sections 85 and 86 and take immediate action for my safety and protection. I also wish to seek relief under the Protection of Women from Domestic Violence Act, 2005.\n\nYours faithfully,\n[Your Signature]\n[Your Name]\n[Contact Number]\n[Date]',
    eli5: 'If someone at home hurts you — that\'s WRONG and ILLEGAL. Go to police or a Protection Officer. The law will protect you and make sure you stay safe at home!',
    steps: [
      'Call Women Helpline: 1091 (immediate, free, 24/7)',
      'Go to nearest police station — file a Zero FIR',
      'Contact Protection Officer (appointed in every district)',
      'Collect evidence: photographs, medical records, witnesses',
      'Apply for Protection Order from local Magistrate',
      'Contact NALSA for free legal aid: 15100',
    ],
    emergencyAction: 'Women Helpline: 1091 | Emergency: 112 | NCW: 7827-170-170',
    severity: 'critical',
  },

  // ── 3. FRAUD / FINANCIAL CHEATING ─────────────────────────────────────────
  {
    keywords: [
      // English
      'cheated', 'fraud', 'scam', 'money stolen', 'online fraud', 'upi fraud',
      'cyber fraud', 'fake', 'deceived', 'stolen money', 'investment fraud',
      'ponzi', 'chit fund fraud',
      // Hindi
      'धोखाधड़ी', 'ठगी', 'पैसे गए', 'यूपीआई फ्रॉड', 'ऑनलाइन ठगी',
      'चीटिंग', 'नकली', 'निवेश घोटाला',
      // Marathi
      'फसवणूक', 'पैसे गेले', 'यूपीआय फसवणूक', 'ऑनलाइन फसवणूक',
      'घोटाळा', 'बनावट',
    ],
    rights: [
      { title: 'Right to File Police Complaint', article: 'Section 173 BNSS', desc: 'File FIR for cognizable offences like fraud. Police MUST register your complaint.' },
      { title: 'Right to File Cyber Complaint', article: 'IT Act 2000', desc: 'Online fraud: File at cybercrime.gov.in. For UPI/banking fraud, report to your bank and RBI Banking Ombudsman immediately.' },
      { title: 'Right to Compensation', article: 'Section 357 BNSS', desc: 'Court can award compensation from convict. Also apply for victim compensation scheme.' },
      { title: 'Right Against Cheating', article: 'Section 318 BNS / 420 IPC', desc: 'Cheating with dishonest inducement to deliver property is punishable up to 7 years + fine.' },
    ],
    sections: ['BNS Section 318 (Cheating)', 'BNS Section 319 (Cheating by Personation)', 'IT Act Section 66D (Cheating by Personation using Computer Resource)', 'IT Act Section 66C (Identity Theft)'],
    reason: 'You described being deceived into parting with money or property — for example money debited through a UPI or online transfer, or being induced by a false promise. Dishonestly inducing a person to deliver property is Cheating under BNS Section 318 (formerly IPC 420). Where the fraud was committed online through impersonation — a fake identity, a spoofed bank or UPI handle, or a phishing link — IT Act Sections 66C and 66D additionally apply. Because online fraud is time-sensitive (early reporting can freeze the money), the cyber-crime route is also shown.',
    firTemplate: 'To The Officer-in-Charge,\n[Cyber Crime Cell / Police Station Name]\n\nSubject: Complaint / FIR regarding online financial fraud\n\nRespected Sir/Madam,\n\nI, [Your Name], residing at [Your Address], wish to report that I have been defrauded of Rs. [Amount] through an online / UPI transaction.\n\nOn [Date] at approximately [Time], [describe how it happened — e.g., I received a call / message from [Number or Sender] claiming to be from [Bank / Company], and I was asked to [share an OTP / scan a QR code / click a link / make a payment]]. As a result, Rs. [Amount] was debited from my account [Bank Name, A/C ending ____] via [UPI ID / Transaction ID / Reference No.: __________] to [Beneficiary details, if known].\n\nI did not authorise this transaction. I request you to register an FIR under BNS Section 318 and IT Act Sections 66C and 66D, freeze the beneficiary account, and initiate recovery of my money.\n\nEnclosed: screenshots, transaction SMS, and bank statement.\n\nYours faithfully,\n[Your Signature]\n[Your Name]\n[Contact Number]\n[Date]',
    eli5: 'Someone tricked you and took your money? That\'s FRAUD — a crime! Call 1930 (cyber helpline) and your bank immediately. The faster you report, the higher chance of getting money back!',
    steps: [
      'For UPI/banking fraud: Call your bank IMMEDIATELY to freeze/reverse',
      'Call Cyber Crime Helpline: 1930 (24/7)',
      'Report at cybercrime.gov.in within 24 hours',
      'File FIR at local police station',
      'Keep all evidence: screenshots, messages, receipts, transaction IDs',
      'File complaint at RBI Ombudsman for banking-related fraud',
    ],
    emergencyAction: 'Cyber Crime Helpline: 1930 | RBI Ombudsman: 14448',
    severity: 'medium',
  },

  // ── 4. DATA PRIVACY / SURVEILLANCE ───────────────────────────────────────
  {
    keywords: [
      'data privacy', 'my data leaked', 'privacy violation', 'phone tapped',
      'surveillance', 'personal information misused', 'data breach',
      'डेटा लीक', 'प्राइवेसी', 'डेटा चोरी',
      'डेटा लीक', 'गोपनीयता उल्लंघन',
    ],
    rights: [
      { title: 'Fundamental Right to Privacy', article: 'Article 21 (Puttaswamy 2017)', desc: 'Privacy is a fundamental right. Unauthorized surveillance or data breach violates your core rights.' },
      { title: 'DPDP Act 2023 Rights', article: 'Digital Personal Data Protection Act, 2023', desc: 'Right to access, correct, erase your data and know what is collected. Complain to Data Protection Board.' },
      { title: 'IT Act — Section 43A', article: 'Section 43A, IT Act 2000', desc: 'Companies holding sensitive data must maintain reasonable security. Breach = civil liability.' },
    ],
    sections: ['IT Act-43A', 'DPDP Act 2023', 'Article 21'],
    eli5: 'Your personal info belongs to YOU. No one can share it without permission. If they do, it\'s illegal and you can complain to cybercrime and get compensation!',
    steps: [
      'Document what data was breached and when',
      'Report to the company demanding immediate deletion',
      'File complaint at cybercrime.gov.in',
      'Report to Data Protection Board of India',
      'If banking data — inform RBI and file police complaint',
    ],
    emergencyAction: 'Cyber Crime Helpline: 1930',
    severity: 'medium',
  },

  // ── 5. TENANT / ILLEGAL EVICTION ──────────────────────────────────────────
  {
    keywords: [
      'evicted', 'landlord', 'throwing out', 'vacate notice', 'tenant rights',
      'illegal eviction', 'rent not returned', 'security deposit',
      // Hindi
      'मकान मालिक', 'किरायेदार', 'बेदखल', 'किराया', 'जमा वापस नहीं',
      'खाली करने को कह रहा', 'अवैध बेदखली',
      // Marathi
      'मालक', 'भाडेकरू', 'बेदखल', 'घर खाली', 'डिपॉझिट परत नाही',
    ],
    rights: [
      { title: 'Right Against Illegal Eviction', article: 'State Rent Control Acts', desc: 'Landlord cannot forcibly evict you without a Court order. Forced eviction is illegal even if rent is unpaid.' },
      { title: 'Notice Period Rights', article: 'Rent Agreement + State Law', desc: 'Landlord must give minimum 1 month notice. For residential: 15-30 days typically.' },
      { title: 'Security Deposit Protection', article: 'State law + Consumer Law', desc: 'Security deposit must be returned within reasonable time after vacating. Non-return = consumer complaint.' },
      { title: 'Right to Court Process', article: 'CPC / Rent Control Act', desc: 'Any eviction must go through proper court eviction proceedings. Courts protect bonafide tenants.' },
    ],
    sections: ['State Rent Control Act', 'CPC Order 39', 'Transfer of Property Act'],
    eli5: 'If you live in a rented house, your landlord cannot just throw you out. They must give proper notice and go through court. Your deposit money must come back to you!',
    steps: [
      'Do NOT vacate immediately — know your rights first',
      'Review your rent agreement carefully',
      'Send written reply disputing illegal eviction via registered post',
      'Approach Rent Controller/Civil Court for protection order',
      'File police complaint if forcible eviction attempted',
      'Contact NALSA for free legal aid: 15100',
    ],
    emergencyAction: 'Contact Rent Control Officer of your city/district',
    severity: 'medium',
  },

  // ── 6. ROAD ACCIDENT ──────────────────────────────────────────────────────
  {
    keywords: [
      'accident', 'road accident', 'car accident', 'bike accident',
      'hit by vehicle', 'motor accident', 'MACT claim', 'hit and run',
      // Hindi
      'दुर्घटना', 'सड़क हादसा', 'गाड़ी ने मारा', 'एक्सीडेंट',
      // Marathi
      'अपघात', 'रस्ता अपघात', 'गाडी लागली',
    ],
    rights: [
      { title: 'Right to Compensation (MACT)', article: 'Motor Vehicles Act 1988/2019', desc: 'Victim can claim compensation from Motor Accident Claims Tribunal (MACT) within 6 months.' },
      { title: 'Right to Emergency Medical Treatment', article: 'MV Act 2019', desc: 'Any hospital MUST give emergency treatment. Cannot be denied on payment grounds.' },
      { title: 'Hit & Run Compensation', article: 'Section 161, MV Act 2019', desc: '₹50,000 for serious injuries, ₹2 lakh for death from government Solatium Fund even if driver unknown.' },
      { title: 'Right to FIR & Insurance Claim', article: 'Section 154 BNSS / Insurance Act', desc: 'File FIR immediately. Notify insurance company within 24 hours.' },
    ],
    sections: ['IPC-279', 'MV Act-161', 'MV Act-166'],
    eli5: 'If a car or bike hits you, the hospital MUST treat you first — they cannot ask for money! You can also get compensation money from the court or government even if the driver ran away!',
    steps: [
      'Call ambulance: 108 immediately',
      'File FIR at nearest police station',
      'Get complete medical treatment — hospital cannot deny emergency care',
      'Photograph the scene, vehicle number, injuries',
      'File MACT claim within 6 months',
      'For hit-and-run: Apply to MACT for Solatium Fund',
    ],
    emergencyAction: 'Ambulance: 108 | Emergency: 112',
    severity: 'high',
  },

  // ── 7. WORKPLACE / LABOUR RIGHTS ──────────────────────────────────────────
  {
    keywords: [
      'job lost', 'wrongfully terminated', 'fired illegally', 'workplace harassment',
      'harassment at work', 'sexual harassment at workplace', 'posh act',
      'employer not paying', 'salary not paid', 'no salary',
      // Hindi
      'नौकरी गई', 'वेतन नहीं मिला', 'काम से निकाला', 'कार्यस्थल उत्पीड़न',
      'यौन उत्पीड़न', 'पीएफ नहीं मिला',
      // Marathi
      'नोकरी गेली', 'पगार नाही', 'कामावरून काढले', 'कामाच्या ठिकाणी छळ',
    ],
    rights: [
      { title: 'Right Against Wrongful Termination', article: 'Industrial Disputes Act 1947', desc: 'Illegal termination: file complaint with Labour Commissioner. Entitled to reinstatement and back wages.' },
      { title: 'POSH Act Protection (Sexual Harassment)', article: 'POSH Act 2013', desc: 'Every company with 10+ employees must have ICC. File complaint within 3 months.' },
      { title: 'Right to PF and Gratuity', article: 'EPF Act 1952 / Gratuity Act 1972', desc: 'Employer MUST pay PF and Gratuity (after 5 years). Non-payment = criminal offence.' },
      { title: 'Right to Salary Payment', article: 'Payment of Wages Act 1936', desc: 'Employer must pay salary by 7th/10th of next month. Non-payment: Labour Court complaint.' },
    ],
    sections: ['BNS Section 316 (Criminal Breach of Trust — withheld PF / deductions)', 'BNS Section 318 (Cheating — false job or pay promise)', 'BNS Section 75 (Sexual Harassment)', 'POSH Act, 2013', 'Payment of Wages Act, 1936', 'Industrial Disputes Act, 1947'],
    reason: 'You described a workplace grievance — unpaid wages, wrongful termination, withheld dues, or harassment at work. Most pay and termination disputes are resolved through the Labour Commissioner or Labour Court under the Payment of Wages Act and the Industrial Disputes Act, not through a police FIR. However, where the conduct is criminal — an employer who deducted PF or ESI but did not deposit it (Criminal Breach of Trust under BNS Section 316), who induced you to join with a false offer (Cheating under BNS Section 318), or who subjected you to sexual harassment (BNS Section 75 read with the POSH Act, 2013) — an FIR is the correct route. That dual civil and criminal nature is why these provisions are shown.',
    firTemplate: 'To The Officer-in-Charge,\n[Police Station Name]\n\nSubject: Complaint / FIR regarding [criminal breach of trust / cheating / sexual harassment] at workplace\n\nRespected Sir/Madam,\n\nI, [Your Name], aged [Age], residing at [Your Address], was employed as [Designation] at [Company Name and Address] from [Joining Date] to [Date / present].\n\nI wish to report the following: [describe — e.g., the employer deducted Rs. ____ as PF / ESI from my salary but failed to deposit it; OR I was induced to join by a false promise of Rs. ____ salary or a role that was never honoured; OR I was subjected to sexual harassment by [Name / Designation] on [Date] at [Place], when [briefly describe]].\n\nDespite written requests dated [Date(s)], the matter remains unresolved. I request you to register an FIR under the applicable BNS provisions and take action.\n\nNote: For unpaid salary or wrongful termination alone, I also intend to approach the Labour Commissioner under the Payment of Wages Act and the Industrial Disputes Act.\n\nEnclosed: appointment letter, salary slips, written communications, and supporting evidence.\n\nYours faithfully,\n[Your Signature]\n[Your Name]\n[Contact Number]\n[Date]',
    eli5: 'If your boss fires you unfairly or doesn\'t pay salary — the law protects you! You can complain to the Labour Office and they will help you get your money and job back.',
    steps: [
      'Document everything: letters, messages, salary slips, appointment letter',
      'File complaint with Labour Commissioner of your district',
      'For POSH: File with ICC or Magistrate if no ICC exists',
      'For PF issues: File complaint at EPFO regional office: 1800-118-005',
      'Contact Labour Court for wrongful termination',
      'NALSA provides free legal aid for labour disputes: 15100',
    ],
    emergencyAction: 'Labour Department Helpline: 1800-419-5090',
    severity: 'medium',
  },

  // ── 8. CONSUMER COMPLAINTS ────────────────────────────────────────────────
  {
    keywords: [
      'defective product', 'consumer complaint', 'bad service', 'refund not given',
      'product damaged', 'cheated by company', 'fake goods', 'adulterated',
      'consumer court', 'consumer forum',
      // Hindi
      'उपभोक्ता शिकायत', 'खराब सामान', 'वापसी नहीं मिली', 'मिलावट',
      'कंपनी ने ठगा', 'नकली माल',
      // Marathi
      'ग्राहक तक्रार', 'खराब माल', 'परतावा नाही', 'भेसळ',
      'कंपनीने फसवले',
    ],
    rights: [
      { title: 'Right Under Consumer Protection Act 2019', article: 'Consumer Protection Act 2019', desc: 'You can file complaint in District Consumer Commission for claims up to ₹50 lakh. State Commission up to ₹2 crore. NCDRC above ₹2 crore.' },
      { title: 'Right to Refund & Replacement', article: 'Section 35, Consumer Protection Act', desc: 'You are entitled to replacement, repair, or full refund for defective goods or deficient services.' },
      { title: 'Right Against Unfair Trade Practices', article: 'Section 2(47), CPA 2019', desc: 'False advertisement, misleading claims, restrictive practices are unfair trade practices actionable under law.' },
      { title: 'Right to Product Liability Compensation', article: 'Chapter VI, CPA 2019', desc: 'Manufacturer and seller are jointly liable for harm caused by defective product. You can claim compensation.' },
    ],
    sections: ['Consumer Protection Act 2019', 'CPA-35', 'CPA-89'],
    eli5: 'If a company sold you something broken or didn\'t give a service they promised — you can complain to the Consumer Court! They will make the company give you back your money or replace the product.',
    steps: [
      'Keep all receipts, bills, warranty cards, and communication',
      'Send written complaint to company demanding resolution',
      'If no response in 30 days, file at District Consumer Commission',
      'You can file online at edaakhil.nic.in',
      'No lawyer needed for claims up to ₹5 lakh',
      'National Consumer Helpline: 1800-11-4000',
    ],
    emergencyAction: 'National Consumer Helpline: 1800-11-4000 | Online: edaakhil.nic.in',
    severity: 'medium',
  },

  // ── 9. MEDICAL NEGLIGENCE ─────────────────────────────────────────────────
  {
    keywords: [
      'doctor negligence', 'hospital negligence', 'wrong treatment', 'medical error',
      'operation went wrong', 'doctor mistake', 'wrong medicine', 'hospital refused',
      'medical negligence',
      // Hindi
      'डॉक्टर की गलती', 'अस्पताल की लापरवाही', 'गलत इलाज', 'मेडिकल नेग्लिजेंस',
      'ऑपरेशन में गड़बड़ी',
      // Marathi
      'डॉक्टरांची चूक', 'रुग्णालयाची निष्काळजीपणा', 'चुकीचे उपचार',
    ],
    rights: [
      { title: 'Right to File Consumer Complaint', article: 'Consumer Protection Act 2019', desc: 'Medical services fall under CPA. File complaint against doctor/hospital in Consumer Commission.' },
      { title: 'Right to MCI/NMC Complaint', article: 'National Medical Commission Act', desc: 'File complaint against doctor with State Medical Council or NMC for ethical violations.' },
      { title: 'Right to Hospital Records', article: 'MCI Regulations / RTI', desc: 'You have the right to access all medical records, discharge summaries, and test reports immediately.' },
      { title: 'Right to Compensation', article: 'Law of Torts / CPA 2019', desc: 'Compensation for death, injury or aggravation due to doctor negligence can be claimed in Consumer Commission or Civil Court.' },
    ],
    sections: ['Consumer Protection Act 2019', 'NMC Act 2020', 'Indian Medical Council'],
    eli5: 'If a doctor or hospital made a mistake that hurt you — you don\'t have to accept it! You can file a complaint and get compensation. The consumer court handles medical negligence cases!',
    steps: [
      'Collect all medical records, prescriptions, bills, test reports',
      'Get a second opinion from another qualified doctor',
      'File complaint with District Consumer Commission (edaakhil.nic.in)',
      'Also file complaint with State Medical Council',
      'For death cases: file FIR for culpable homicide',
      'NALSA provides free legal aid: 15100',
    ],
    emergencyAction: 'National Consumer Helpline: 1800-11-4000 | Police: 100 (for death cases)',
    severity: 'high',
  },

  // ── 10. PROPERTY DISPUTE ──────────────────────────────────────────────────
  {
    keywords: [
      'property dispute', 'land grabbed', 'encroachment', 'illegal construction',
      'property fraud', 'fake sale deed', 'benami property', 'inheritance dispute',
      'zameen', 'land dispute',
      // Hindi
      'ज़मीन विवाद', 'संपत्ति विवाद', 'जमीन पर कब्जा', 'अवैध निर्माण',
      'विरासत विवाद', 'बेनामी संपत्ति', 'नकली रजिस्ट्री',
      // Marathi
      'जमीन वाद', 'मालमत्ता वाद', 'अतिक्रमण', 'बनावट दस्तऐवज',
      'वारसा वाद',
    ],
    rights: [
      { title: 'Right to Approach Civil Court', article: 'Code of Civil Procedure', desc: 'File civil suit for declaration of title, possession, injunction against encroachment.' },
      { title: 'Right Against Benami Transactions', article: 'Benami Transactions Prohibition Act 1988', desc: 'Benami property transactions are prohibited and punishable with up to 7 years imprisonment.' },
      { title: 'Right to Revenue Records', article: 'State Revenue Laws / RTI', desc: 'Right to access land records (7/12 extract, mutation records) from Tehsildar or online portals.' },
      { title: 'Right to Injunction', article: 'Specific Relief Act / CPC Order 39', desc: 'Approach court for temporary injunction to stop illegal construction or encroachment immediately.' },
    ],
    sections: ['Specific Relief Act', 'Transfer of Property Act', 'CPC', 'Registration Act 1908'],
    eli5: 'If someone is taking your land or property without permission — you can go to court and get it back! The court can also stop them immediately with an injunction order.',
    steps: [
      'Collect all property documents: sale deed, mutation, property tax receipts',
      'Get land records (7/12) from Tehsildar or state land portal',
      'Send legal notice to encroacher via registered post',
      'File civil suit for declaration, possession, and injunction',
      'File police complaint if criminal trespass (IPC 441/BNS)',
      'For revenue matters: approach Sub-Divisional Magistrate (SDM)',
    ],
    emergencyAction: 'Police: 100 (for criminal trespass) | Civil Court (for possession)',
    severity: 'medium',
  },

  // ── 11. CASTE DISCRIMINATION / SC-ST ATROCITY ─────────────────────────────
  {
    keywords: [
      'caste discrimination', 'untouchability', 'caste abuse', 'dalit harassment',
      'sc st atrocity', 'caste violence', 'atrocity act', 'caste slur',
      // Hindi
      'जाति उत्पीड़न', 'छुआछूत', 'दलित', 'अत्याचार अधिनियम', 'जातिगत हिंसा',
      'जाति गाली', 'एससी एसटी',
      // Marathi
      'जातीय भेदभाव', 'अस्पृश्यता', 'दलित', 'अत्याचार कायदा',
      'जातीय हिंसा',
    ],
    rights: [
      { title: 'Protection Under SC/ST (PoA) Act 1989', article: 'SC/ST Prevention of Atrocities Act 1989', desc: 'Comprehensive protection against atrocities. Special courts, special public prosecutors, and mandatory registration of FIR.' },
      { title: 'Right Against Untouchability', article: 'Article 17 + Protection of Civil Rights Act', desc: 'Untouchability is abolished and its practice is an offence punishable under law.' },
      { title: 'Right to Victim Compensation', article: 'SC/ST PoA Act — Rule 12(4)', desc: 'State government must provide relief and compensation to atrocity victims. Interim relief to be paid within 7 days.' },
      { title: 'Mandatory FIR Registration', article: 'SC/ST PoA Act', desc: 'Police cannot refuse to register FIR under SC/ST Act. Refusal is itself an offence.' },
    ],
    sections: ['SC/ST PoA Act 1989', 'Article 17', 'Protection of Civil Rights Act 1955'],
    eli5: 'Treating someone badly because of their caste is ILLEGAL in India. If it happens to you, the police MUST register a case. The government also provides compensation to you as a victim.',
    steps: [
      'File FIR at the police station — they CANNOT refuse under SC/ST Act',
      'Contact SC/ST Cell in your district (special police unit)',
      'Apply for immediate victim relief/compensation from District Collector',
      'Contact State SC/ST Commission for independent oversight',
      'For non-registration: approach SP or Magistrate',
      'National SC Commission Helpline: 011-23354969',
    ],
    emergencyAction: 'Police: 100 | SC/ST Commission: 011-23354969 | NALSA: 15100',
    severity: 'critical',
  },

  // ── 12. CHILD RIGHTS / CHILD ABUSE ────────────────────────────────────────
  {
    keywords: [
      'child abuse', 'child sexual abuse', 'pocso', 'child labour', 'minor abuse',
      'child trafficking', 'missing child', 'child harassment',
      // Hindi
      'बाल शोषण', 'बच्चे के साथ दुर्व्यवहार', 'बाल मजदूरी', 'लापता बच्चा',
      'नाबालिग', 'पोक्सो',
      // Marathi
      'बाल अत्याचार', 'मुलाचे शोषण', 'बालमजुरी', 'हरवलेले मूल',
    ],
    rights: [
      { title: 'POCSO Act Protection', article: 'POCSO Act 2012', desc: 'Any sexual act with or against a child (under 18) is a serious offence. Mandatory reporting by anyone who knows.' },
      { title: 'Right to Special POCSO Court', article: 'POCSO Act 2012 — Section 28', desc: 'Cases must be tried in designated special courts, with child-friendly procedures and trial in 1 year.' },
      { title: 'Right Against Child Labour', article: 'Child Labour (Prohibition) Act 1986', desc: 'Employment of children under 14 in hazardous occupations is prohibited. Report to Labour Commissioner.' },
      { title: 'Right to Compensation', article: 'POCSO Act / NALSA Scheme', desc: 'Child victims are entitled to compensation from the state under Section 33(8) POCSO and NALSA schemes.' },
    ],
    sections: ['POCSO Act 2012', 'Child Labour Act', 'JJ Act 2015'],
    eli5: 'No one is allowed to hurt a child. If someone does, it\'s a very serious crime. ANY adult who knows about child abuse must report it to the police. The child will be protected and the abuser will be punished.',
    steps: [
      'File FIR immediately at nearest police station',
      'Call Childline: 1098 (24/7 free, multilingual)',
      'Child Crime must be tried in Special POCSO Court',
      'Apply for interim compensation from District Legal Services Authority',
      'Child\'s identity must be kept confidential — notify media if they report',
      'Contact NCPCR: 1800-121-2830',
    ],
    emergencyAction: 'Childline: 1098 | Police: 100 | NCPCR: 1800-121-2830',
    severity: 'critical',
  },

  // ── 13. ENVIRONMENTAL POLLUTION / NUISANCE ─────────────────────────────────
  {
    keywords: [
      'pollution', 'factory pollution', 'noise pollution', 'air pollution',
      'water contamination', 'environmental damage', 'illegal dumping',
      'chemical waste', 'industrial waste',
      // Hindi
      'प्रदूषण', 'फैक्टरी प्रदूषण', 'शोर प्रदूषण', 'गंदा पानी',
      'पर्यावरण नुकसान', 'रासायनिक कचरा',
      // Marathi
      'प्रदूषण', 'कारखाना प्रदूषण', 'आवाज प्रदूषण', 'दूषित पाणी',
    ],
    rights: [
      { title: 'Right to Clean Environment', article: 'Article 21 (Subhash Kumar 1991)', desc: 'Right to life includes right to a clean environment. Environmental damage can be challenged in court.' },
      { title: 'Right to Complain to CPCB/SPCB', article: 'Environment Protection Act 1986', desc: 'Complain to Central/State Pollution Control Board. They have power to shut down polluting industries.' },
      { title: 'Right to NGT Petition', article: 'National Green Tribunal Act 2010', desc: 'File petition in National Green Tribunal for any environmental grievance. No court fee for affected individuals.' },
      { title: 'Right to Compensation', article: 'Environment Protection Act / NGT', desc: 'NGT can award compensation to individuals and communities harmed by environmental damage.' },
    ],
    sections: ['EPA 1986', 'Air Act 1981', 'Water Act 1974', 'NGT Act 2010'],
    eli5: 'Clean air and clean water are your rights! If a factory or anyone is polluting your area, you can complain to the Pollution Board. You can also go to the National Green Tribunal and get compensation!',
    steps: [
      'Document pollution with photos, videos, and health impact evidence',
      'File complaint with State Pollution Control Board (SPCB)',
      'Approach local Municipal Corporation for noise/dumping complaints',
      'File petition at National Green Tribunal (NGT): ngtnational.nic.in',
      'For water contamination: contact local Jal Board and Health Department',
      'File PIL in High Court if large scale environmental damage',
    ],
    emergencyAction: 'CPCB Helpline: 1800-11-4455 | NGT: ngtnational.nic.in',
    severity: 'medium',
  },

  // ── 14. LOAN HARASSMENT / BANKING ISSUES ──────────────────────────────────
  {
    keywords: [
      'loan harassment', 'recovery agent', 'bank harassing', 'debt collector',
      'threatening for loan', 'illegal recovery', 'bank fraud', 'cheque bounce',
      'emi issue', 'loan app fraud',
      // Hindi
      'लोन उत्पीड़न', 'रिकवरी एजेंट', 'बैंक परेशान', 'धमकी दे रहा है',
      'चेक बाउंस', 'ऑनलाइन लोन ऐप',
      // Marathi
      'कर्ज छळ', 'रिकव्हरी एजंट', 'बँक त्रास', 'चेक बाऊंस',
    ],
    rights: [
      { title: 'RBI Fair Practices Code', article: 'RBI Guidelines', desc: 'Recovery agents cannot call before 8 AM or after 7 PM. Cannot threaten, abuse or harass. Violations = complaint to RBI.' },
      { title: 'Right to Complain to RBI Ombudsman', article: 'RBI Integrated Ombudsman', desc: 'For all bank-related complaints: file at bankingombudsman.rbi.org.in. Free, time-bound resolution.' },
      { title: 'Right Against Illegal Loan App', article: 'IT Act / RBI Circular', desc: 'Loan apps not registered with RBI are illegal. Threatening messages and data theft by loan apps is criminal.' },
      { title: 'Section 138 NI Act — Cheque Bounce', article: 'Negotiable Instruments Act', desc: 'Cheque dishonour is criminal offence punishable up to 2 years. Complainant must send demand notice within 30 days.' },
    ],
    sections: ['RBI Fair Practices Code', 'NI Act Section 138', 'IT Act'],
    eli5: 'If a bank or recovery agent is threatening you — that\'s illegal! They cannot call you at odd hours or abuse you. You can file a complaint with RBI Ombudsman and the police!',
    steps: [
      'Document all harassing calls, messages, and visits with dates/times',
      'Send written complaint to the bank\'s Grievance Redressal Officer',
      'File complaint at RBI Banking Ombudsman: bankingombudsman.rbi.org.in',
      'For threatening behavior: file FIR at police station',
      'For illegal loan apps: report to cybercrime.gov.in and call 1930',
      'For cheque bounce: send legal demand notice within 30 days of dishonour',
    ],
    emergencyAction: 'RBI Ombudsman: bankingombudsman.rbi.org.in | Cyber Crime: 1930',
    severity: 'medium',
  },

  // ── 15. RTI DENIAL / GOVERNMENT INACTION ──────────────────────────────────
  {
    keywords: [
      'rti denied', 'government not responding', 'rti rejected', 'government corruption',
      'bribe demanded', 'official not working', 'public servant', 'rti appeal',
      // Hindi
      'आरटीआई अस्वीकृत', 'सरकारी भ्रष्टाचार', 'रिश्वत मांगी', 'सरकार जवाब नहीं दे रही',
      'सरकारी अधिकारी', 'आरटीआई अपील',
      // Marathi
      'आरटीआय नाकारले', 'सरकारी भ्रष्टाचार', 'लाच मागितली',
      'सरकारी अधिकारी काम करत नाही',
    ],
    rights: [
      { title: 'Right to Information (RTI)', article: 'RTI Act 2005', desc: 'Every citizen can seek information from any public authority. Response must come within 30 days (48 hours for life/liberty matters).' },
      { title: 'Right to First and Second Appeal', article: 'RTI Act — Section 19', desc: 'If PIO doesn\'t respond: First Appeal to senior officer within 30 days. Second Appeal to CIC/SIC within 90 days.' },
      { title: 'Right Against Demanding Bribe', article: 'Prevention of Corruption Act 1988', desc: 'Demanding a bribe is a criminal offence. Report to Anti-Corruption Bureau (ACB). You can conduct sting operation.' },
      { title: 'Whistleblower Protection', article: 'Whistle Blowers Protection Act 2014', desc: 'Persons exposing corruption are protected. File disclosure with CVC, Lokpal, or CBI.' },
    ],
    sections: ['RTI Act 2005', 'Prevention of Corruption Act 1988', 'Lokpal Act 2013'],
    eli5: 'You have the right to ask the government anything! If they don\'t answer your RTI in 30 days, you can appeal. If someone in government asks for a bribe — that\'s a crime and you can get them arrested!',
    steps: [
      'File RTI online at rtionline.gov.in',
      'If no response in 30 days: file First Appeal to First Appellate Authority',
      'If First Appeal fails: file Second Appeal to CIC/SIC within 90 days',
      'For bribery: report to Anti-Corruption Bureau (ACB) of your state',
      'File complaint with Lokpal (central): lokpal.nic.in',
      'CVC Complaint: cvc.gov.in',
    ],
    emergencyAction: 'CVC Hotline: 011-24600200 | ACB (Anti-Corruption): varies by state',
    severity: 'medium',
  },

  // ── 16. CYBERBULLYING / ONLINE HARASSMENT ─────────────────────────────────
  {
    keywords: [
      'cyberbullying', 'online harassment', 'trolling', 'morphed photo',
      'threatening online', 'fake profile', 'identity theft online', 'revenge porn',
      'sextortion', 'blackmail online', 'deepfake',
      // Hindi
      'साइबर बुलिंग', 'ऑनलाइन उत्पीड़न', 'नकली प्रोफाइल', 'मॉर्फ्ड फोटो',
      'ब्लैकमेल', 'सेक्सटॉर्शन',
      // Marathi
      'सायबर बुलिंग', 'ऑनलाइन छळ', 'बनावट प्रोफाइल', 'ब्लॅकमेल',
    ],
    rights: [
      { title: 'Right Under IT Act Section 66A/67', article: 'IT Act 2000 + 2008', desc: 'Sending threatening/offensive messages online is punishable. Sharing obscene material is punishable up to 5 years.' },
      { title: 'Right Against Stalking/Harassment (Women)', article: 'BNS Section 78 / IPC 354D', desc: 'Cyberstalking by following/monitoring a woman online is a criminal offence punishable with imprisonment.' },
      { title: 'Right to Report Morphed Images', article: 'IT Act Section 66E/67A', desc: 'Publishing private photos without consent is punishable up to 3 years. Report to cybercrime immediately.' },
      { title: 'Right to Have Content Removed', article: 'IT Act Section 79 + Intermediary Guidelines', desc: 'Social media platforms must remove reported content within 24-36 hours. File complaint directly with platform and police.' },
    ],
    sections: ['BNS Section 78 (Stalking, including Cyberstalking)', 'BNS Section 351 (Criminal Intimidation)', 'BNS Section 79 (Word or Act to Insult Modesty of a Woman)', 'BNS Section 356 (Defamation)', 'IT Act Section 66E (Violation of Privacy)', 'IT Act Section 67 / 67A (Publishing Obscene or Sexually Explicit Material)'],
    reason: 'You described being targeted online — repeated unwanted contact, threats, a fake or impersonating profile, morphed images, or sexually explicit content shared without your consent. Repeatedly following, contacting, or monitoring a person, including online, is Stalking under BNS Section 78; online threats amount to Criminal Intimidation under BNS Section 351; capturing or publishing private images violates IT Act Section 66E; and obscene or sexually explicit material is punishable under IT Act Sections 67 and 67A. Those are the provisions that map to what you described.',
    firTemplate: 'To The Officer-in-Charge,\n[Cyber Crime Cell / Police Station Name]\n\nSubject: Complaint / FIR regarding online harassment and cyberbullying\n\nRespected Sir/Madam,\n\nI, [Your Name], aged [Age], residing at [Your Address], wish to report that I am being harassed online by [Name / Username / Phone Number of accused, or "an unknown person"].\n\nSince [Date], the accused has [describe — sent threatening or abusive messages / created a fake profile in my name / shared morphed or private photographs / repeatedly contacted me despite refusal / demanded money or favours]. This is taking place on [Platform — WhatsApp / Instagram / Facebook / etc.] from the account or number [Handle / URL / Number]. The most recent incident was on [Date] at approximately [Time].\n\nI have preserved the evidence (screenshots, links, and message history), which I enclose. I request you to register an FIR under BNS Sections 78 and 351 and the applicable IT Act provisions, and to direct the platform to remove the content and preserve the data.\n\nYours faithfully,\n[Your Signature]\n[Your Name]\n[Contact Number]\n[Date]',
    eli5: 'If someone is being mean to you online, sending fake pictures of you, or threatening you — that\'s a crime! You can report it to the cyber police. They have special teams just for online crimes!',
    steps: [
      'Screenshot and preserve ALL evidence before blocking/reporting',
      'Report to cybercrime.gov.in — choose "Women/Children Related Crime"',
      'Call Cyber Crime Helpline: 1930 (24/7)',
      'Report the account/content on the platform directly',
      'File FIR at local police station',
      'For women: contact Cyber Crime Cell for Women in your state',
    ],
    emergencyAction: 'Cyber Crime Helpline: 1930 | Women Helpline: 1091',
    severity: 'high',
  },
];

const API_BASE_URL = import.meta.env.VITE_ML_API_URL || 'http://localhost:8000/api/v1';

// Turn RAG retrieval hits into explained section cards: the section label, a
// plain-language meaning (description + punishment), and the IPC↔BNS mapping.
function explainHits(hits) {
  return hits
    .filter(h => h.score >= RETRIEVAL_MIN_SCORE)
    .map(({ doc }) => {
      let mappingText = '';
      if (doc.act === 'BNS') {
        const mapping = alignedMappings.find(m => String(m.bns_section) === String(doc.number));
        mappingText = (mapping && mapping.ipc_section) ? `was IPC ${mapping.ipc_section}` : 'new in BNS 2023';
      } else if (doc.act === 'IPC') {
        const mapping = alignedMappings.find(m => String(m.ipc_section) === String(doc.number));
        mappingText = (mapping && mapping.bns_section) ? `now BNS ${mapping.bns_section}` : '';
      }
      return {
        label: `${doc.act} Section ${doc.number} — ${doc.title}`,
        act: doc.act,
        number: doc.number,
        title: doc.title,
        description: doc.description || 'Description not available',
        punishment: doc.punishment || 'Refer to description',
        mapping: mappingText,
      };
    });
}

export async function analyzeSituation(text, lang = 'en') {
  try {
    const response = await fetch(`${API_BASE_URL}/classify-situation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: text, language: lang })
    }).catch(err => null);

    if (response && response.ok) {
      const data = await response.json();
      
      const sectionDetails = [];
      const sectionsList = data.bns_sections || data.applicable_laws || [];
      
      sectionsList.forEach(lawStr => {
        const match = lawStr.match(/(?:BNS|Section)\s*(\d+[a-zA-Z]?)/i);
        if (match && match[1]) {
          const sectionNum = match[1];
          const mapping = alignedMappings.find(m => String(m.bns_section) === sectionNum);
          if (mapping) {
            sectionDetails.push({
              label: `BNS Section ${mapping.bns_section} — ${mapping.bns_title}`,
              act: 'BNS',
              number: mapping.bns_section,
              title: mapping.bns_title,
              description: mapping.bns_description || 'Description not available',
              punishment: mapping.bns_punishment || 'Refer to description',
              mapping: mapping.ipc_section ? `was IPC ${mapping.ipc_section}` : 'new in BNS 2023'
            });
          }
        }
      });

      return {
        rights: (data.applicable_laws || []).map(law => ({ title: law, article: '', desc: 'Legal provision applicable to your situation.' })),
        eli5: data.summary,
        steps: data.recommended_steps,
        emergencyAction: data.emergency_contacts && data.emergency_contacts.length > 0 ? data.emergency_contacts[0] : null,
        severity: (data.priority || '').toLowerCase(),
        confidence: Math.floor(data.confidence || 80),
        sections: sectionsList,
        sectionDetails: sectionDetails.length > 0 ? sectionDetails : undefined,
        predictedBy: 'Groq RAG'
      };
    }
  } catch (error) {
    console.error("Backend unavailable, using simulated logic:", error);
  }

  // ── Offline analysis (RAG + rules) ─────────────────────────────────────────
  const lower = text.toLowerCase();
  const situation = matchSituation(lower);
  const hits = retrieveSections(text, 4);
  const sectionDetails = explainHits(hits);
  const strong = hits.length && hits[0].score >= RETRIEVAL_HIGH_SCORE;

  // 1. A curated rule matched
  if (situation) {
    return {
      ...situation,
      sectionDetails: sectionDetails.length ? sectionDetails : undefined,
      confidence: strong ? 92 : sectionDetails.length ? 84 : 76,
      predictedBy: 'API / Fallback'
    };
  }

  // 2. No curated rule, but retrieval confidently identifies the section(s)
  if (hits.length && hits[0].score >= RETRIEVAL_MIN_SCORE) {
    const top = hits[0].doc;
    const mapped = top.ipcEquivalent ? `, formerly ${top.ipcEquivalent.replace('-', ' ')}`
      : top.newProvision ? ' (a new provision introduced by the BNS, 2023)' : '';
    return {
      rights: sectionDetails.map(d => ({
        title: `${d.act} Section ${d.number} — ${d.title}`,
        article: d.mapping ? `${d.act} ${d.number} (${d.mapping})` : `${d.act} ${d.number}`,
        desc: `${d.description} Punishment: ${d.punishment}.`,
      })),
      sections: hits.map(h => `${h.act}-${h.section}`),
      sectionDetails,
      predictedBy: 'API / Fallback',
      eli5: `Your situation appears to involve ${top.title.toLowerCase()}. In simple terms: ${top.description}`,
      reason: `Based on your description, the most relevant law is ${top.act} Section ${top.number} (${top.title})${mapped}. ${top.description} The related sections listed below may also apply depending on the exact facts — describe more detail for a sharper match.`,
      steps: [
        'Note down the key facts: what happened, when, where, and who was involved.',
        'Preserve any evidence (messages, photos, documents, receipts, witness details).',
        'File a complaint / FIR at the nearest police station — for a cognizable offence the police must register it (Section 173 BNSS); a Zero FIR can be filed at any station.',
        'For free legal help, call NALSA: 15100 or visit your District Legal Services Authority (DLSA).',
      ],
      emergencyAction: 'Police: 112 | NALSA Legal Aid: 15100',
      severity: 'medium',
      // Any hit above the noise floor is a plausible match; map retrieval score
      // to a moderate-confidence band rather than the raw (low) cosine value.
      confidence: Math.min(88, 55 + Math.round(hits[0].score * 70)),
    };
  }

  // 3. Neither matched — generic legal-counsel guidance.
  if (lower.length > 10) {
    return {
      rights: [
        { title: 'Right to Legal Counsel', article: 'Article 22', desc: 'Every person has the right to consult and be represented by a legal practitioner of their choice.' },
        { title: 'Right to Approach Courts', article: 'Article 32 / 226', desc: 'You can approach the High Court or Supreme Court for enforcement of your fundamental rights.' },
        { title: 'Right to Free Legal Aid', article: 'Article 39A', desc: 'If you cannot afford a lawyer, apply to the State or District Legal Services Authority (DLSA) for free legal assistance.' },
      ],
      eli5: 'Everyone has the right to get help from a lawyer in India. If you can\'t afford one, the government provides free lawyers! You can also go to court if your rights are being violated.',
      steps: ['Describe your situation clearly to a lawyer', 'Apply for free legal aid at DLSA (District Legal Services Authority)', 'Call NALSA: 15100 for immediate free legal guidance', 'Approach local police or Magistrate depending on complaint type'],
      emergencyAction: 'NALSA Helpline: 15100',
      sections: [],
      severity: 'low',
      confidence: 35,
    };
  }

  return null;
}

// Chatbot response engine
const chatbotKnowledge = [
  { patterns: ['ipc 302', 'murder', 'section 302'], response: '**IPC Section 302 / BNS Section 101 — Murder**\n\nPunishment: **Death or Life Imprisonment + Fine**\n\nTo prove murder, prosecution must show: (1) Death occurred, (2) It was caused by the accused, (3) Intent to kill or cause such injury likely to cause death.\n\n*Note: BNS 2023 (Section 101) has now replaced IPC 302 as the operative law.*' },
  { patterns: ['bail', 'how to get bail', 'bail process', 'bail application'], response: '**How to Get Bail in India 🏛️**\n\n**Bailable Offences (Section 436 BNSS):** Bail is a *right*. Cannot be denied. Apply at the police station itself.\n\n**Non-Bailable Offences (Section 437-439 BNSS):**\n1. File bail application before Sessions Court/HC\n2. Arguments on: nature of offence, criminal history, flight risk, evidence tampering risk\n3. Sureties (guarantors) required\n\n**Anticipatory Bail (Section 438 BNSS):** When you fear arrest — apply to Sessions/HC before arrest.\n\nNeed a lawyer? I can help connect you!' },
  { patterns: ['fir', 'file fir', 'how to file', 'police complaint', 'complain to police'], response: '**How to File an FIR 📋**\n\n1. **Go to the nearest police station** (Zero FIR — can be at ANY station)\n2. **Give your complaint verbally or in writing**\n3. **Police MUST register** a cognizable offence — cannot refuse (Section 173 BNSS)\n4. **Get a free copy** of the FIR — this is your right\n5. **If police refuse:** Approach SP/SSP, then Magistrate under Section 175 BNSS, then High Court\n\n💡 *Use our Smart FIR Generator to draft your complaint!*' },
  { patterns: ['right to silence', 'self incrimination', 'confess', 'must answer police'], response: '**Right Against Self-Incrimination 🤫**\n\nUnder **Article 20(3)** of the Constitution — *No person accused of any offence shall be compelled to be a witness against himself.*\n\nThis means:\n✅ You can REMAIN SILENT during police questioning\n✅ Police CANNOT torture or force a confession\n✅ Any confession under force is INADMISSIBLE in court\n✅ You can say "I wish to remain silent until my lawyer is present"\n\n*Miranda rights equivalent in India — you have them!*' },
  { patterns: ['nalsa', 'free lawyer', 'legal aid', 'no money lawyer', 'free legal help'], response: '**Free Legal Aid in India ⚖️**\n\n**NALSA (National Legal Services Authority)**\n📞 Helpline: **15100**\n🌐 nalsa.gov.in\n\n**Who is eligible for free legal aid?**\n- Women and children\n- SC/ST communities\n- Persons with disabilities\n- Victims of trafficking\n- Industrial workers\n- Anyone with income < ₹3 Lakh/year\n- Under-trial prisoners\n\n**How to access:**\n1. Call 15100\n2. Visit DLSA office in your district\n3. Apply online at nalsa.gov.in\n\n*All services are 100% FREE!*' },
  { patterns: ['498a', '498 a', 'domestic violence ipc', 'cruelty husband'], response: '**IPC Section 498A / BNS Section 85 — Cruelty by Husband or Relatives**\n\nPunishment: Up to **3 years + Fine**\n\nA woman can file complaint if subjected to:\n- Physical violence\n- Mental harassment\n- Dowry demands\n- Economic abuse\n\n**Important:** SC has ruled that arrest under 498A should NOT be automatic. FWC (Family Welfare Committee) should look into it first.\n\n**Related Protection:**\n- Protection of Women from DV Act 2005 (civil remedies: protection order, maintenance, residence)\n\n📞 Women Helpline: **1091** | Domestic Violence Hotline: **181**' },
  { patterns: ['bns', 'bharatiya nyaya sanhita', 'new law', 'ipc replaced'], response: '**Bharatiya Nyaya Sanhita (BNS), 2023 🆕**\n\nBNS replaced the 163-year-old Indian Penal Code (IPC) on **July 1, 2024**.\n\n**Key Changes:**\n- IPC 302 → BNS 101 (Murder)\n- IPC 376 → BNS 63 (Rape, enhanced to 20yr min for gang rape)\n- IPC 420 → BNS 318 (Cheating)\n- IPC 498A → BNS 85 (Cruelty)\n- NEW: BNS 111 (Organised Crime — not in IPC)\n- NEW: BNS 113 (Terror Acts)\n- NEW: BNS 69 (False promise of marriage)\n- NEW: BNS 106 (Hit & Run — 10 years)\n\n*Use our IPC/BNS Explorer for full comparison!*' },
  { patterns: ['hello', 'hi', 'hey', 'namaste', 'who are you'], response: '**Namaste! 🙏 I\'m Nyaya AI**\n\nYour intelligent legal assistant powered by NyayaSetu.\n\nI can help you with:\n⚖️ Understanding Indian laws (IPC, BNS, CrPC)\n🔍 Know your rights in any situation\n📋 Guide you on filing FIR, RTI, legal complaints\n🏛️ Explain Supreme Court judgments\n🤝 Connect you with lawyers\n\n*Just ask me anything in plain language — no legal jargon needed!*\n\nWhat can I help you with today?' },
  { patterns: ['supreme court', 'sc judgment', 'high court', 'court news'], response: '**Track Real-Time Court Updates 📰**\n\nCheck our **Court Updates** section for latest:\n- Supreme Court judgments\n- High Court orders\n- Important constitutional matters\n- Upcoming hearing dates\n\nI can also tell you about specific landmark cases! Ask me about:\n- Kesavananda Bharati Case\n- Puttaswamy Privacy Case\n- Maneka Gandhi Case\n- Vishaka Guidelines\n\n*Which judgment would you like to know about?*' },
  { patterns: ['writ petition', 'article 32', 'article 226', 'approach high court', 'petition'], response: '**Writ Petitions in India — Your Constitutional Remedies 🏛️**\n\n**5 Types of Writs:**\n1. **Habeas Corpus** — "Produce the Body" — for illegal detention\n2. **Mandamus** — Order a public official to do their duty\n3. **Certiorari** — Quash an inferior court/tribunal order\n4. **Prohibition** — Stop an inferior court from exceeding power\n5. **Quo Warranto** — Challenge unlawful holding of public office\n\n**Where to file:**\n- SC: Fundamental Rights (Art 32) — ₹500\n- HC: Any right (Art 226) — ₹200-500\n\n*These petitions are your DIRECT constitutional weapons!*' },
];

// ── System prompt (governs the offline chatbot's behaviour) ──────────────────
// Kept as a constant so the rules are explicit and easy to tune. The offline
// engine below enforces these rules deterministically; if a real LLM is wired
// in later, pass SYSTEM_PROMPT straight through as the system message.
export const SYSTEM_PROMPT = `You are Nyaya AI, a legal assistant restricted strictly to INDIAN LAW.
- Answer only questions about Indian legal matters: rights, procedures, and applicable BNS / BNSS / IPC (and allied Indian statutes) sections.
- Cite the relevant section(s) wherever possible (prefer the current BNS/BNSS naming, noting the old IPC/CrPC equivalent).
- If the user asks anything that is NOT a legal matter, politely refuse with: "I only assist with Indian legal matters."
- Never give medical, financial, coding, or general-knowledge advice. Stay in the legal domain.`;

// Refusal message for out-of-domain questions.
const NON_LEGAL_REFUSAL =
  'I only assist with Indian legal matters. ⚖️\n\nI can explain your rights, the applicable **BNS / BNSS / IPC** sections, or guide you on filing an FIR, RTI or other complaints. Please ask me a law-related question.';

// Courtesy phrases (greetings / thanks) get a friendly nudge instead of a refusal.
const COURTESY_PATTERNS = ['thank', 'thanks', 'dhanyavad', 'shukriya', 'bye', 'goodbye', 'good night', 'ok thanks', 'great help'];

// Broad lexicon of legal-domain signal words. If a query (with recent context)
// contains none of these — and isn't a known topic — it is treated as
// out-of-domain and refused.
const LEGAL_LEXICON = [
  // statutes & codes
  'law', 'legal', 'illegal', 'act', 'section', 'article', 'ipc', 'bns', 'bnss', 'crpc', 'constitution',
  'clause', 'statute', 'ordinance', 'amendment', 'penal',
  // people & places
  'court', 'judge', 'magistrate', 'lawyer', 'advocate', 'tribunal', 'police', 'sessions', 'supreme court', 'high court',
  // procedures & documents
  'fir', 'bail', 'arrest', 'warrant', 'summons', 'notice', 'petition', 'appeal', 'complaint', 'case',
  'charge', 'custody', 'detained', 'remand', 'sue', 'lawsuit', 'litigation', 'verdict', 'judgment', 'hearing',
  'rti', 'affidavit', 'plea', 'prosecution', 'accused', 'witness', 'evidence', 'jurisdiction', 'maintenance', 'alimony',
  // offence / rights vocabulary
  'rights', 'crime', 'criminal', 'offence', 'offense', 'punishment', 'fine', 'imprisonment', 'jail', 'sentence',
  'fraud', 'theft', 'stolen', 'murder', 'rape', 'assault', 'cheating', 'harassment', 'abuse', 'violence', 'dowry',
  'divorce', 'custody', 'inheritance', 'property', 'tenant', 'landlord', 'eviction', 'contract', 'defamation',
  'negligence', 'compensation', 'consumer', 'refund', 'cybercrime', 'pocso', 'atrocity', 'discrimination',
  'detention', 'trespass', 'nalsa', 'legal aid', 'ombudsman', 'pil',
  // Hindi / common transliterations
  'kanoon', 'kanun', 'adalat', 'vakeel', 'gunah', 'जमानत', 'पुलिस', 'अदालत', 'कानून', 'धारा', 'गिरफ्तार',
];

const GENERIC_LEGAL_REPLIES = [
  'Under Indian law you have clear remedies here. To point you to the exact **BNS / BNSS** section, tell me a bit more — is this a *Criminal*, *Civil*, *Family*, *Property* or *Labour* matter?',
  'That is a genuine legal question. Are you looking for the **applicable section**, your **fundamental rights**, or the **procedure** (FIR / complaint / court)? Tell me which and I\'ll give you the specifics.',
  'Indian law (the BNS/BNSS, which replaced IPC/CrPC in 2024) covers this. Describe what happened in a sentence or two and I\'ll identify the relevant sections and your next steps.',
];

// ── Fuzzy matching (typo tolerance) ──────────────────────────────────────────
// editDistance / tokenMatches / tokenize now live in ./textMatch.js (shared
// with the retrieval index). They are imported at the top of this file.

// Does the text (already tokenized) contain a pattern, allowing typos?
// Multi-word patterns require every word to fuzzy-match some token.
function patternMatches(tokens, rawText, pattern) {
  // Raw-substring shortcut only for phrases / long patterns — otherwise a short
  // pattern like "hi" would match inside "child". Short patterns need a token.
  if ((pattern.includes(' ') || pattern.length >= 5) && rawText.includes(pattern)) {
    return true;
  }
  const words = pattern.split(/\s+/);
  return words.every(w => tokens.some(t => tokenMatches(t, w)));
}

// Find a knowledge-base topic that matches the given text (typo-tolerant).
function matchKnowledge(rawText) {
  const tokens = tokenize(rawText);
  return chatbotKnowledge.find(item =>
    item.patterns.some(p => patternMatches(tokens, rawText, p))
  ) || null;
}

// Find the best-matching situationRule and synthesize a grounded legal answer
// from the project's own data (sections + plain-language explainer + steps).
function matchSituation(rawText) {
  const tokens = tokenize(rawText);
  let best = null, bestScore = 0;
  for (const rule of situationRules) {
    let score = 0;
    for (const kw of rule.keywords) {
      const k = kw.toLowerCase();
      if ((k.includes(' ') || k.length >= 5) && rawText.includes(k)) {
        score += 2; continue;                                // exact phrase
      }
      const words = k.split(/\s+/);
      if (words.every(w => tokens.some(t => tokenMatches(t, w)))) score += 1;
    }
    if (score > bestScore) { bestScore = score; best = rule; }
  }
  return bestScore > 0 ? best : null;
}

function formatRuleResponse(rule) {
  const sections = rule.sections?.length
    ? `**Applicable Sections:** ${rule.sections.join(', ')}\n\n` : '';
  const eli5 = rule.eli5 ? `${rule.eli5}\n\n` : '';
  const steps = rule.steps?.length
    ? `**What you can do:**\n${rule.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n` : '';
  const emergency = rule.emergencyAction ? `📞 ${rule.emergencyAction}` : '';
  return `${sections}${eli5}${steps}${emergency}`.trim();
}

function isLegalQuery(rawText) {
  const tokens = tokenize(rawText);
  return LEGAL_LEXICON.some(term => patternMatches(tokens, rawText, term));
}

// "Definitional" intent = the user is asking ABOUT a law/section (punishment,
// sentence, definition…) rather than reporting a situation they're living.
// For these, a precise cited section beats a situation/help answer.
const DEFINITIONAL_PHRASES = /\b(what is|what are|how many years|tell me about|jail term)\b/;
const DEFINITIONAL_CUES = ['punishment', 'punishable', 'sentence', 'section', 'define',
  'definition', 'meaning', 'penalty', 'imprisonment', 'explain'];
function isDefinitional(text) {
  if (DEFINITIONAL_PHRASES.test(text)) return true;
  const toks = tokenize(text);                       // typo-tolerant cue match
  return toks.some(t => DEFINITIONAL_CUES.some(c => tokenMatches(t, c)));
}

/**
 * Contextual, domain-restricted, typo-tolerant chatbot engine (offline).
 * @param {string} message            The user's latest message.
 * @param {Array<{role:string,content:string}>} history  Prior turns, oldest→newest.
 */
export function chatbotResponse(message, history = []) {
  const lower = message.toLowerCase().trim();

  // Rolling context window from the last few USER turns, so vague follow-ups
  // ("what is the punishment?") retrieve against what was being discussed.
  const recentUser = history
    .filter(m => m.role === 'user')
    .slice(-3)
    .map(m => (m.content || '').toLowerCase());
  const contextText = [...recentUser, lower].join(' ');

  // Domain gate: only serve a retrieved section when the query has a genuine
  // legal signal. Stops out-of-domain words that merely fuzzy-collide with rare
  // legal vocab (e.g. "python function" → "functions" in IPC-186) from leaking.
  const legal = isLegalQuery(contextText);

  // Rank the BNS/IPC corpus once, context-aware (the offline RAG retrieval step).
  const hits = retrieveSections(contextText, 3);
  const strongHit = legal && hits.length && hits[0].score >= RETRIEVAL_HIGH_SCORE;

  // 1. Definitional question + a strong section hit → the REAL cited section,
  //    even ahead of situation rules (so "punishment for robbery" gives the
  //    robbery section, not the broader theft-situation help).
  if (isDefinitional(lower) && strongHit) {
    return formatSectionAnswer(hits);
  }

  // 2. Distress / actionable situations — these carry helplines and step-by-step
  //    guidance, so "my husband beats me" surfaces the DV helpline (1091)
  //    rather than a dry cruelty-section citation.
  const situation = matchSituation(lower);
  if (situation) return formatRuleResponse(situation);

  // 3. Any other clearly section-specific question → cited section, ahead of
  //    coarse curated keywords ("attempt to murder" ≠ the generic "murder" blurb).
  if (strongHit) return formatSectionAnswer(hits);

  // 4. Curated hand-written topics (bail, FIR, legal aid, greetings…).
  const direct = matchKnowledge(lower);
  if (direct) return direct.response;

  // 5. Follow-up to an earlier topic — answer in that context.
  const contextualSituation = matchSituation(contextText);
  if (contextualSituation) {
    return '*(Continuing on your earlier question)*\n\n' + formatRuleResponse(contextualSituation);
  }
  const contextual = matchKnowledge(contextText);
  if (contextual) {
    return '*(Continuing on your earlier question)*\n\n' + contextual.response;
  }

  // 6. A moderately relevant section (above noise, below the high bar).
  if (legal && hits.length && hits[0].score >= RETRIEVAL_MIN_SCORE) {
    return formatSectionAnswer(hits);
  }

  // 7. Greetings / courtesy.
  if (COURTESY_PATTERNS.some(p => lower.includes(p))) {
    return 'You\'re welcome! 🙏 Ask me anything about Indian law — your rights, the relevant BNS/BNSS/IPC section, or how to file an FIR/RTI.';
  }

  // 8. Legal but unmatched topic — give a focused legal nudge.
  if (isLegalQuery(contextText)) {
    // Deterministic pick (no Math.random) so behaviour is stable & testable.
    const idx = lower.length % GENERIC_LEGAL_REPLIES.length;
    return GENERIC_LEGAL_REPLIES[idx];
  }

  // 9. Out of domain — refuse.
  return NON_LEGAL_REFUSAL;
}

// Case Outcome Predictor ML integration
export async function predictOutcome(formData) {
  try {
    const response = await fetch(`${API_BASE_URL}/predict-outcome`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        case_type: formData.caseType,
        evidence_strength: formData.evidenceStrength,
        prior_record: formData.priorRecord,
        representation: formData.representation,
        time_elapsed_months: formData.timeElapsed,
        court_level: formData.courtLevel,
        location: "Delhi", // Default for now
        year_filed: new Date().getFullYear()
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        scores: {
          acquittal: data.acquittal_probability,
          conviction: data.conviction_probability,
          bail: data.bail_granted_probability,
          settlement: data.settlement_probability
        },
        keyFactors: data.key_factors.map(f => ({
          factor: f.factor,
          impact: f.impact,
          icon: f.impact === 'positive' ? '✅' : '⚠️'
        })),
        confidence: data.confidence_score,
        predictedBy: 'trained model'
      };
    }
  } catch (error) {
    console.error("Backend unavailable, using simulated logic:", error);
  }

  // Fallback to simulated logic
  const { caseType, evidenceStrength, priorRecord, representation, timeElapsed, courtLevel } = formData;
  let scores = { acquittal: 30, conviction: 40, bail: 60, settlement: 50 };

  if (evidenceStrength === 'strong') { scores.conviction += 25; scores.acquittal -= 15; }
  else if (evidenceStrength === 'weak') { scores.acquittal += 25; scores.conviction -= 15; }
  if (priorRecord === 'none') { scores.acquittal += 15; scores.bail += 20; }
  else if (priorRecord === 'major') { scores.conviction += 20; scores.bail -= 25; }
  if (representation === 'senior_advocate') { scores.acquittal += 20; scores.bail += 15; }
  else if (representation === 'none') { scores.conviction += 15; scores.acquittal -= 10; scores.bail -= 15; }
  if (caseType === 'bailable') { scores.bail = Math.min(95, scores.bail + 30); }
  else if (caseType === 'civil_dispute') { scores.settlement += 20; }
  if (timeElapsed > 36) { scores.settlement += 15; }

  Object.keys(scores).forEach(k => { scores[k] = Math.max(5, Math.min(95, scores[k])); });

  const keyFactors = [];
  if (evidenceStrength === 'strong') keyFactors.push({ factor: 'Strong Physical/Documentary Evidence', impact: 'Substantial burden of proof met by prosecution', icon: '⚠️' });
  if (evidenceStrength === 'weak') keyFactors.push({ factor: 'Weak Testimonial Evidence Only', impact: 'Higher likelihood of benefit of doubt for defense', icon: '✅' });
  if (priorRecord === 'none') keyFactors.push({ factor: 'Clean Criminal Record', impact: 'Highly favorable for securing bail and lenient sentencing', icon: '✅' });
  if (priorRecord === 'major') keyFactors.push({ factor: 'Prior Convictions Recorded', impact: 'Unfavorable factor increasing probability of detention', icon: '❌' });
  if (representation === 'senior_advocate') keyFactors.push({ factor: 'Senior Advocate Representation', impact: 'Highly effective presentation of legal arguments and precedents', icon: '✅' });
  if (representation === 'none') keyFactors.push({ factor: 'Self-Representation/No Counsel', impact: 'Increases procedural risk and default conviction probability', icon: '⚠️' });

  // Generate Profound Legal Analysis
  let legalReasoning = "";
  let applicableProvisions = [];
  let recommendedActions = [];
  let relevantPrecedents = [];

  if (caseType === 'serious_criminal') {
    applicableProvisions = ["Section 101 BNS (Murder) / Section 63 BNS (Rape)", "Section 480 BNSS (Bail in Non-Bailable Case)", "Section 35 BNSS (Procedure of Arrest)"];
    relevantPrecedents = [
      { title: "State of U.P. v. Dr. Rajesh Talwar (2018)", citation: "AIR 2018 SC 431", ratio: "Supreme Court held that in cases based on circumstantial evidence, the chain of circumstances must be complete and point solely to the guilt of the accused. If two views are possible, the view favoring the accused must prevail." },
      { title: "Arnesh Kumar v. State of Bihar (2014)", citation: "(2014) 8 SCC 273", ratio: "Restricted automatic arrests for offences punishable by less than 7 years, emphasizing that arrests should be the exception, requiring written reasons by the police." }
    ];
    if (evidenceStrength === 'strong') {
      legalReasoning = "Given the strong physical or forensic evidence, the prosecution is well-positioned to meet the burden of proof beyond reasonable doubt. Standard criminal jurisprudence in India dictates that strong documentary chains leave little room for defense exceptions. However, the defense should investigate if the procedures under Section 185 BNSS (search and seizure) were strictly followed, as any procedural illegality can weaken the admissibility of the evidence.";
      recommendedActions = [
        "Retain designated senior counsel to identify potential gaps in the chain of custody of forensic evidence.",
        "File an application to inspect the prosecution documents under Section 230 BNSS immediately.",
        "Conduct a detailed review of the chargesheet to search for material contradictions in the statements recorded under Section 180 BNSS."
      ];
    } else {
      legalReasoning = "With primarily testimonial or weak circumstantial evidence, the prosecution faces a high hurdle in meeting the standard of 'proof beyond reasonable doubt'. Under Article 21 of the Constitution and established precedents, the benefit of the doubt belongs inherently to the accused. The defense strategy should focus on cross-examining witness credibility and filing for discharge under Section 250 BNSS before the trial begins.";
      recommendedActions = [
        "File a discharge application under Section 250 BNSS (for Sessions Court) on grounds of insufficient prima facie evidence.",
        "Build a timeline of witness statements to expose inconsistencies and lack of corroboration during cross-examination.",
        "Apply for regular bail under Section 483 BNSS, emphasizing the lack of corroborative material evidence."
      ];
    }
  } else if (caseType === 'non_bailable' || caseType === 'bailable') {
    applicableProvisions = ["Section 478 BNSS (Bail as a Right)", "Section 480 BNSS (Discretionary Bail)", "Section 482 BNSS (Anticipatory Bail)"];
    relevantPrecedents = [
      { title: "Satender Kumar Antil v. CBI (2022)", citation: "2022 LiveLaw (SC) 577", ratio: "Supreme Court laid down comprehensive guidelines categorization of offences and timeline for bail decisions, reinforcing that trial courts must decide bail applications expeditiously." },
      { title: "Moti Ram v. State of M.P. (1978)", citation: "AIR 1978 SC 1594", ratio: "Justice Krishna Iyer held that 'Bail is the rule, jail is the exception', stating that heavy financial sureties violate the constitutional right to liberty under Article 21." }
    ];
    if (caseType === 'bailable') {
      legalReasoning = "For bailable offences, bail is an absolute statutory right under Section 478 BNSS. The police or magistrate cannot detain the accused if they are willing to furnish bond/surety. Any refusal to grant bail in a bailable offence is a serious violation of Article 21 and constitutes illegal detention, allowing the file of a habeas corpus petition or action against the officer.";
      recommendedActions = [
        "Present the bail bond immediately to the arresting officer or the Magistrate.",
        "If bail is refused, file a complaint before the Judicial Magistrate or move a petition under Section 528 BNSS before the High Court.",
        "Ensure sureties are local and document credentials to prevent procedural verification delays."
      ];
    } else {
      legalReasoning = "For non-bailable offences, the grant of bail is discretionary and depends heavily on factors like gravity of offence, risk of tampering with evidence, flight risk, and prior record. In this scenario, having a clean record and experienced representation significantly boosts the chances of securing bail. If arrest is feared, filing for anticipatory bail under Section 482 BNSS is the primary legal recourse.";
      recommendedActions = [
        "Move a petition for anticipatory bail under Section 482 BNSS before the Sessions Court or High Court if arrest is imminent.",
        "Argue bail under the Satender Kumar Antil categories, emphasizing cooperation with the investigation and no risk of flight.",
        "Compile evidence of clean prior record and strong community ties to submit alongside the bail application."
      ];
    }
  } else if (caseType === 'civil_dispute' || caseType === 'property') {
    applicableProvisions = ["Section 89 Code of Civil Procedure (ADR)", "Order 39 Rules 1 & 2 CPC (Temporary Injunctions)", "Section 54 Transfer of Property Act 1882"];
    relevantPrecedents = [
      { title: "Afcons Infrastructure Ltd. v. Cherian Varkey (2010)", citation: "(2010) 8 SCC 24", ratio: "Supreme Court clarified the scope of Section 89 CPC, detailing which categories of civil disputes must be referred to alternative dispute resolution (mediation/arbitration) first." },
      { title: "Suraj Lamp & Industries v. State of Haryana (2012)", citation: "AIR 2012 SC 206", ratio: "SC held that transfers of immovable property via Power of Attorney (GPA), Sale Agreement, or Will are invalid; valid transfer requires a registered deed of conveyance." }
    ];
    legalReasoning = "Civil property disputes in India are notoriously subject to long trials. The high time elapsed makes the case ripe for judicial push towards settlement. Under Section 89 CPC, the court is legally encouraged to refer the case to mediation. The defense or plaintiff should seek a temporary injunction under Order 39 to protect property status quo while litigation is pending.";
    recommendedActions = [
      "File an application for ad-interim temporary injunction under Order 39 Rules 1 & 2 CPC to prevent third-party creation of rights.",
      "Submit a formal proposal for court-annexed mediation to expedite resolution and avoid decades of trial.",
      "Verify registration records and title history via certified copies from the Sub-Registrar's office."
    ];
  } else if (caseType === 'family_matrimonial') {
    applicableProvisions = ["Section 85 BNS (Cruelty)", "Section 144 BNSS (Maintenance)", "Section 9 Hindu Marriage Act 1955 (Restitution of Conjugal Rights)"];
    relevantPrecedents = [
      { title: "Rajnesh v. Neha (2020)", citation: "(2021) 2 SCC 324", ratio: "Laid down mandatory guidelines for maintenance applications, requiring both parties to file a comprehensive Affidavit of Assets and Liabilities to ensure uniform, fair calculations." },
      { title: "Srinivas Rao v. D.A. Deepa (2013)", citation: "(2013) 5 SCC 226", ratio: "Supreme Court held that mediation is compulsory in matrimonial disputes before proceeding with divorce or criminal trials on cruelty." }
    ];
    legalReasoning = "Matrimonial law in India prioritizes family preservation. Courts will mandate mediation sessions at the outset. Regarding financial support, maintenance calculations will strictly follow the Rajnesh v. Neha guidelines, where both spouses must fully disclose assets under oath. Allegations under Section 85 BNS (formerly 498A) will be scrutinized to verify true elements of physical/mental cruelty.";
    recommendedActions = [
      "Prepare a detailed Affidavit of Assets and Liabilities in strict accordance with the Rajnesh v. Neha format.",
      "Participate actively in the mandatory mediation rounds to seek an amicable and swift settlement.",
      "Gather documentary proof of spouse's income, employment, and lifestyle to counter undervalued asset declarations."
    ];
  } else {
    applicableProvisions = ["Consumer Protection Act 2019", "Industrial Disputes Act 1947", "Section 73 Indian Contract Act 1872"];
    relevantPrecedents = [
      { title: "Lucknow Development Authority v. M.K. Gupta (1994)", citation: "1994 SCC (1) 243", ratio: "Supreme Court held that housing construction and public utility services fall under consumer protection laws, making public bodies liable for deficiency of service." },
      { title: "Bangalore Water Supply v. A. Rajappa (1978)", citation: "AIR 1978 SC 548", ratio: "A landmark seven-judge bench ruling that expanded the definition of 'industry' to include hospitals, universities, and municipal bodies, protecting employees' rights." }
    ];
    legalReasoning = "Specialized tribunals (Consumer Commissions or Labour Courts) are designed for speedier resolutions compared to ordinary civil courts. The Consumer Protection Act 2019 enables online filing via the e-Daakhil portal. For labour disputes, proving status as a 'workman' under the Industrial Disputes Act is crucial to claim protection against wrongful termination.";
    recommendedActions = [
      "File the complaint online through the e-Daakhil portal to bypass registry delays.",
      "Send a formal, registered legal notice demanding resolution within 15 days before initiating commission proceedings.",
      "Compile all purchase bills, service agreements, and written correspondence to document deficiency of service."
    ];
  }

  return { 
    scores, 
    keyFactors, 
    confidence: Math.floor(65 + Math.random() * 20),
    legalReasoning,
    applicableProvisions,
    recommendedActions,
    relevantPrecedents
  };
}

// Legal News Feed
export const legalNewsFeed = [
  { id: 1, title: 'Supreme Court Expands Right to Privacy to Include Digital Surveillance', category: 'Constitutional', time: '2 hours ago', source: 'Live Law', relevance: 98, tags: ['privacy', 'Article 21', 'surveillance'], summary: 'In a landmark judgment, the Supreme Court held that mass digital surveillance without judicial oversight violates Article 21. The court directed establishment of an independent oversight body.' },
  { id: 2, title: 'BNS 2024 — How the New Criminal Laws Change Everyday Rights', category: 'Criminal Law', time: '5 hours ago', source: 'Bar & Bench', relevance: 95, tags: ['BNS', 'BNSS', 'criminal law', 'new laws'], summary: 'Comprehensive explainer on the Bharatiya Nyaya Sanhita (BNS), Bharatiya Nagarik Suraksha Sanhita (BNSS) and Bharatiya Sakshya Adhiniyam (BSA) which replaced IPC, CrPC and Evidence Act.' },
  { id: 3, title: 'NALSA Expands Free Legal Aid to Gig Workers Across 15 States', category: 'Labour Rights', time: '1 day ago', source: 'Indian Express Legal', relevance: 78, tags: ['NALSA', 'gig workers', 'legal aid'], summary: 'National Legal Services Authority announced expansion of free legal aid to platform-based gig workers including Zomato, Ola, Urban Company workers in 15 states.' },
  { id: 4, title: 'RTI Data Shows 32 Lakh Pending Cases in District Courts', category: 'Judiciary', time: '1 day ago', source: 'The Hindu', relevance: 88, tags: ['pending cases', 'judiciary', 'RTI'], summary: 'RTI response reveals 32 lakh cases pending in district and subordinate courts across India, with MP, UP and Maharashtra having highest pendency.' },
  { id: 5, title: 'SC Issues Directions on Speedy Disposal of Section 138 NI Act Cases', category: 'Banking', time: '2 days ago', source: 'Live Law', relevance: 72, tags: ['cheque bounce', 'NI Act', 'banking'], summary: 'Supreme Court directed all Magistrates to give top priority to cheque dishonour cases under Section 138 of the Negotiable Instruments Act, setting 6-month disposal timeline.' },
  { id: 6, title: 'Digital Personal Data Protection Act 2023 — Implementation Begins', category: 'Technology Law', time: '3 days ago', source: 'Medianama', relevance: 85, tags: ['DPDP Act', 'data privacy', 'technology', 'rights'], summary: 'India\'s first comprehensive data protection law enters implementation phase. Citizens now have rights to access, correct, and erase their personal data held by companies.' },
  { id: 7, title: 'HC Rules That WhatsApp Messages Without Certification Not Admissible', category: 'Evidence Law', time: '3 days ago', source: 'Bar & Bench', relevance: 82, tags: ['WhatsApp', 'evidence', 'digital', 'court'], summary: 'Bombay HC reiterated that WhatsApp messages, screenshots and electronic records must be certified under Section 65B BSA (replaces 65B IEA) to be admissible as evidence in court.' },
  { id: 8, title: 'Centre Notifies Fast Track Courts for POCSO Cases in 18 States', category: 'Child Rights', time: '4 days ago', source: 'NDTV Law', relevance: 76, tags: ['POCSO', 'child rights', 'fast track court'], summary: 'Ministry of Justice notified operationalisation of 408 additional Fast Track Special Courts (FTSCs) for POCSO cases to ensure speedy justice, targeting 60-day disposal.' },
];

export const legalScenarios = [
  {
    id: 1,
    title: 'The Arrest at Midnight',
    category: 'Criminal Rights',
    difficulty: 'Beginner',
    description: 'You are woken up at 2 AM by police who say they have received a complaint against you for a property dispute. They want to take you to the station. What do you do?',
    options: [
      { id: 'a', text: 'Immediately comply and go with them without saying anything', correct: false, explanation: 'Going silently without asking basic questions is never recommended. You have rights even during arrest.' },
      { id: 'b', text: 'Ask to see the arrest warrant, ask the reason for arrest, and call your lawyer before going', correct: true, explanation: 'Correct! Under Article 22(1) you must be told the reason. You can ask for a warrant. You have the right to call your lawyer. For a property dispute (civil), police generally cannot arrest you at midnight without due process.' },
      { id: 'c', text: 'Refuse to open the door and not cooperate at all', correct: false, explanation: 'While you have rights, refusing to cooperate can escalate the situation. Ask questions calmly, demand reasons, call lawyer.' },
      { id: 'd', text: 'Sign whatever papers they bring to make them leave quickly', correct: false, explanation: 'NEVER sign blank or unexplained papers. This can be used as evidence against you. Always read before signing.' },
    ],
    explanation: 'Key learning: Article 22 gives you the right to know reasons for arrest, right to a lawyer, and right to appear before a Magistrate in 24 hours. For civil/property disputes, police arrest is typically NOT allowed without court directions.',
    sections: ['Article 22', 'Section 35 BNSS', 'D.K. Basu Guidelines'],
    points: 100,
  },
  {
    id: 2,
    title: 'The Online Shopping Fraud',
    category: 'Consumer Rights',
    difficulty: 'Beginner',
    description: 'You paid ₹45,000 for a laptop online. The seller never delivered it and is not responding. The payment was done via UPI to the seller\'s personal account. What\'s your best first step?',
    options: [
      { id: 'a', text: 'Post about it on social media to warn others', correct: false, explanation: 'While awareness is good, this doesn\'t help you recover money. Take legal action first.' },
      { id: 'b', text: 'Report the UPI fraud to cybercrime.gov.in AND call 1930 immediately', correct: true, explanation: 'Correct! Report at cybercrime.gov.in and call cyber crime helpline 1930 immediately. The faster you report, the higher the chance of freezing the fraudster\'s account and recovering money.' },
      { id: 'c', text: 'Send legal notice and wait for response', correct: false, explanation: 'Legal notice is a later step. First, you need to report to cybercrime and freeze the fraudulent account.' },
      { id: 'd', text: 'File complaint at Consumer Forum for refund', correct: false, explanation: 'Consumer Forum is a good step but should come after police/cybercrime complaint. Forum takes time (1-3 months).' },
    ],
    explanation: 'For online fraud: SPEED matters. Report to Cyber Crime (1930/cybercrime.gov.in) → File FIR at police → RBI Banking Ombudsman if bank involved → Consumer Forum. Early reporting can freeze the fraudster\'s account!',
    sections: ['IT Act Section 66', 'BNS Section 318', 'Consumer Protection Act 2019'],
    points: 100,
  },
  {
    id: 3,
    title: 'The Employer Doesn\'t Pay Salary',
    category: 'Labour Rights',
    difficulty: 'Intermediate',
    description: 'Your private company employer hasn\'t paid salary for 3 months despite repeated requests. Your employment contract says salary will be paid by the 5th of each month. Your employer keeps making excuses. What can you do?',
    options: [
      { id: 'a', text: 'Keep waiting and sending emails — don\'t escalate', correct: false, explanation: 'Waiting indefinitely emboldens the employer. Take legal action after initial follow-up fails.' },
      { id: 'b', text: 'File a complaint with the Labour Commissioner AND send a legal notice simultaneously', correct: true, explanation: 'Correct! File complaint with Labour Commissioner under Payment of Wages Act. Also send a registered legal notice. Under Section 20, Payment of Wages Act — employer can be penalized with fine. Labour Court can also order payment with compensation.' },
      { id: 'c', text: 'Just resign and find a new job', correct: false, explanation: 'You can resign BUT you\'re still entitled to your 3 months\' unpaid salary! Don\'t give up your dues.' },
      { id: 'd', text: 'Go to civil court and sue for damages', correct: false, explanation: 'Labour Commissioner route is faster and cheaper. Civil court should be last resort.' },
    ],
    explanation: 'Key law: Payment of Wages Act 1936 says salary must be paid by 7th (if < 1000 employees) or 10th (if > 1000). Non-payment = crime! Labour Commissioner can order payment in weeks. NALSA provides free lawyers for this.',
    sections: ['Payment of Wages Act 1936', 'Industrial Disputes Act 1947', 'BNS 316'],
    points: 150,
  }
];

/**
 * Check for Conflict of Interest across a firm's active cases using Gemini NLP.
 */
export async function checkConflictOfInterest(newClientName, activeCases) {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MOCK_KEY_DEMO_MODE' || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      return new Promise(resolve => setTimeout(() => {
        const mockFlag = activeCases.some(c => c.client.toLowerCase() === newClientName.toLowerCase() || c.title.toLowerCase().includes(newClientName.toLowerCase()));
        resolve(mockFlag ? 
          `**⚠️ High Risk:** Found a direct conflict! Your firm is already handling a case involving "${newClientName}".` : 
          `**✅ Clear:** No obvious conflict of interest found for "${newClientName}".`);
      }, 1500));
    }
    
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const casesText = activeCases.map(c => `- ${c.title} (Client: ${c.client})`).join('\n');
    const prompt = `You are a strict legal ethics AI. A law firm wants to onboard a new client named "${newClientName}".
Here is the list of the firm's active cases:
${casesText}

Perform a semantic check. Is there a conflict of interest? Answer in one short paragraph and bold the risk level (e.g., **High Risk**, **Low Risk**, **Clear**).`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error("COI AI Error:", err);
    return "**Error:** Failed to connect to AI for COI check.";
  }
}

/**
 * Simulate RAG pipeline over Supreme Court judgements for Lawyer Precedent Search.
 */
export async function generatePrecedentSearch(query) {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MOCK_KEY_DEMO_MODE' || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      return new Promise(resolve => setTimeout(() => resolve(`**Simulated AI Precedent Result:**\n\nBased on your query: "${query}", here are the leading Supreme Court judgements:\n\n1. **State of Maharashtra v. XYZ (2018)**: Emphasized that evidence under BNS must be strictly corroborated.\n2. **Union of India v. ABC (2020)**: Ruled that digital evidence requires a hash certificate for admissibility.\n\n*(Note: This is a simulated response. Add a Gemini API key for live NLP RAG search.)*`), 1500));
    }
    
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `You are a highly advanced Indian Legal AI assistant used by Supreme Court advocates.
A lawyer is searching for case precedents using this query: "${query}"

Retrieve and summarize 2-3 relevant landmark Supreme Court of India judgements.
Format the output in clean Markdown with bullet points.
Include the Case Name, Year, and the core ratio decidendi (reasoning).
Ensure no hallucinations; only cite real landmark Indian cases.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return text;
  } catch (err) {
    console.error("Precedent Search AI Error:", err);
    return "**Error:** Failed to connect to Legal AI. Please check your network or API key.";
  }
}
