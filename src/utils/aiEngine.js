// AI Engine for NyayaSetu — Simulated NLP, Situation Analysis, and Chatbot responses

// Situation Analysis Rules — NLP keyword matching
const situationRules = [
  {
    keywords: ['arrested', 'police', 'taken into custody', 'detained', 'handcuffed', 'lockup', 'custody', 'arrested me'],
    rights: [
      { title: 'Right to Know Reason for Arrest', article: 'Article 22(1)', desc: 'You must be told the grounds of arrest immediately. Ask: "Mujhe kyun pakda gaya?" Police must answer.' },
      { title: 'Right to Consult a Lawyer', article: 'Article 22(1)', desc: 'You have the right to choose and consult your lawyer immediately. Police cannot deny this.' },
      { title: 'Right to Produce Before Magistrate in 24 Hours', article: 'Article 22(2)', desc: 'You must be produced before a Magistrate within 24 hours. This is absolute. Any delay is illegal.' },
      { title: 'Right Against Self-Incrimination', article: 'Article 20(3)', desc: 'You cannot be compelled to be a witness against yourself. You can remain silent.' },
      { title: 'Right to Bail', article: 'Sections 436-450 BNSS', desc: 'For bailable offences, bail is a right. For non-bailable offences, apply to Magistrate/Sessions Court.' },
    ],
    sections: ['BNS-101', 'IPC-302'],
    eli5: 'If police takes you, they must tell you WHY. You can call a lawyer immediately. They must take you to a judge in 24 hours. You don\'t have to answer their questions. These are YOUR rights by law!',
    steps: ['Stay calm. Do not resist arrest.', 'Ask police the reason for arrest (you have every right)', 'Ask to inform a family member or lawyer', 'Do not sign any blank papers', 'Remember: Silence is YOUR right. Don\'t confess without a lawyer.'],
    emergencyAction: 'Call NALSA Legal Aid: 15100',
    severity: 'high'
  },
  {
    keywords: ['domestic violence', 'husband beating', 'wife beating', 'physical abuse', 'husband hitting', 'beating me', 'abuse at home', 'marital abuse', 'husband torturing'],
    rights: [
      { title: 'Right Under Protection of Women from DV Act 2005', article: 'DV Act 2005', desc: 'File complaint before Protection Officer, Magistrate or Police. DV includes physical, sexual, emotional, verbal and economic abuse.' },
      { title: 'Right to Residence', article: 'Section 17, DV Act', desc: 'You cannot be evicted from the shared household. You have right to stay even in in-laws\' house.' },
      { title: 'Right to Protection Order', article: 'Section 18, DV Act', desc: 'Magistrate can issue Protection Order stopping abuser from committing further violence.' },
      { title: 'Right to Maintenance', article: 'Section 20, DV Act', desc: 'You are entitled to monetary relief for medical expenses, loss of earnings, damage, maintenance.' },
      { title: 'Zero FIR Right', article: 'Criminal Law Amendment', desc: 'You can file FIR at ANY police station regardless of jurisdiction. Zero FIR transferred to correct station later.' },
    ],
    sections: ['IPC-498A', 'IPC-304B', 'IPC-323', 'BNS-85'],
    eli5: 'If someone at home hurts you — that\'s WRONG and ILLEGAL. Go to police or a Protection Officer. The law will protect you and make sure you stay safe at home. You can also contact the NCW helpline anytime!',
    steps: ['Call Women Helpline: 1091 (immediate)', 'Go to nearest police station — file a Zero FIR', 'Contact Protection Officer (appointed in every district)', 'Collect evidence: photographs, medical records, witnesses', 'Apply for Protection Order from local Magistrate', 'Contact NALSA for free legal aid: 15100'],
    emergencyAction: 'Women Helpline: 1091 | Emergency: 112',
    severity: 'critical'
  },
  {
    keywords: ['cheated', 'fraud', 'scam', 'money stolen', 'online fraud', 'upi fraud', 'cyber fraud', 'fake', 'deceived', 'stolen money'],
    rights: [
      { title: 'Right to File Police Complaint', article: 'Section 173 BNSS', desc: 'File FIR for cognizable offences like fraud (Section 318 BNS/420 IPC). Police MUST register your complaint.' },
      { title: 'Right to File Cyber Complaint', article: 'IT Act 2000', desc: 'Online fraud: File at cybercrime.gov.in. For UPI/banking fraud, report to your bank and RBI Banking Ombudsman immediately.' },
      { title: 'Right to Compensation', article: 'Section 357 BNSS', desc: 'Court can award compensation from convict. Also apply for victim compensation scheme.' },
      { title: 'Right Against Cheating', article: 'Section 318 BNS / 420 IPC', desc: 'Cheating with dishonest inducement to deliver property is punishable up to 7 years + fine.' },
    ],
    sections: ['IPC-420', 'BNS-318'],
    eli5: 'Someone tricked you and took your money? That\'s called FRAUD and it\'s a crime! Go to the police immediately and tell them everything. Also call your bank right away if it was online so they can freeze the transaction!',
    steps: ['For UPI/banking fraud: Call your bank IMMEDIATELY to reverse', 'Report at cybercrime.gov.in within 24 hours', 'File FIR at local police station', 'Keep all evidence: screenshots, messages, receipts', 'File complaint at RBI Ombudsman for banking-related fraud', 'Contact consumer forum if seller cheated you'],
    emergencyAction: 'Cyber Crime Helpline: 1930 | RBI Banking Ombudsman: 14448',
    severity: 'medium'
  },
  {
    keywords: ['data privacy', 'my data leaked', 'privacy violation', 'phone tapped', 'surveillance', 'personal information misused', 'data breach'],
    rights: [
      { title: 'Fundamental Right to Privacy', article: 'Article 21 (Puttaswamy Judgment 2017)', desc: 'Privacy is a fundamental right. Unauthorized surveillance, data collection or breach violates your core rights.' },
      { title: 'DPDP Act 2023 Rights', article: 'Digital Personal Data Protection Act, 2023', desc: 'Right to access your data, correct it, erase it, and know what is being collected. Complain to Data Protection Board.' },
      { title: 'IT Act 2000 — Section 43A', article: 'Section 43A, IT Act 2000', desc: 'Companies holding sensitive personal data must maintain reasonable security. Breach = civil liability.' },
    ],
    sections: [],
    eli5: 'Your personal information (like your phone number, photos, address) belongs to YOU. No one can use it or share it without your permission. If they do, it\'s illegal and you can complain!',
    steps: ['Document what data was breached and when', 'Report to the company involved demanding deletion', 'File complaint at cybercrime.gov.in', 'Report to Data Protection Board of India (DPBI)', 'If banking data — inform RBI and file police complaint'],
    emergencyAction: 'Cyber Crime Helpline: 1930',
    severity: 'medium'
  },
  {
    keywords: ['evicted', 'landlord', 'throwing out', 'vacate notice', 'tenant rights', 'illegal eviction', 'rent not returned'],
    rights: [
      { title: 'Right Against Illegal Eviction', article: 'State Rent Control Acts', desc: 'Landlord cannot forcibly evict you without Court order. Forced eviction is illegal even if rent is unpaid.' },
      { title: 'Notice Period Rights', article: 'Rent Agreement + State Law', desc: 'Landlord must give minimum 1 month notice (check your agreement). For residential: 15-30 days typically.' },
      { title: 'Security Deposit Protection', article: 'State-specific + Consumer Law', desc: 'Security deposit must be returned within reasonable time after vacating. Non-return = consumer complaint.' },
      { title: 'Right to Court Process', article: 'CPC / Rent Control Act', desc: 'Any eviction must go through proper court eviction proceedings. Courts protect bonafide tenants.' },
    ],
    sections: [],
    eli5: 'If you live in a rented house, your landlord cannot just throw you out. They must give you proper notice and go through the court. Your deposit money must come back to you!',
    steps: ['Don\'t vacate immediately — know your rights', 'Review your rent agreement carefully', 'Send written reply disputing illegal eviction', 'Approach Rent Controller/Civil Court for protection', 'File police complaint if forcible eviction attempted', 'Check state-specific Rent Control Act for your city'],
    emergencyAction: 'Contact Rent Control Officer of your city/district',
    severity: 'medium'
  },
  {
    keywords: ['accident', 'road accident', 'car accident', 'bike accident', 'hit by vehicle', 'motor accident', 'MACT claim'],
    rights: [
      { title: 'Right to Compensation (MACT)', article: 'Motor Vehicles Act 1988 / 2019', desc: 'Victim of road accident can claim compensation from Motor Accident Claims Tribunal (MACT) — often within 6 months.' },
      { title: 'Right to Emergency Medical Treatment', article: 'RBI Circular / MV Act 2019', desc: 'Any hospital MUST give emergency treatment to accident victims. Cashless treatment at empanelled hospitals. Cannot be denied on payment grounds.' },
      { title: 'Hit & Run Compensation', article: 'Section 161, MV Act 2019', desc: 'Even if vehicle owner unknown, you get ₹50,000 compensation for serious injuries, ₹2 lakh for death from Solatium Fund.' },
      { title: 'Right to FIR & Insurance Claim', article: 'Section 154 BNSS / Insurance Act', desc: 'File FIR immediately. Notify your insurance company within 24 hours. Third-party insurance covers victim compensation.' },
    ],
    sections: ['IPC-279'],
    eli5: 'If a car or bike hits you, the hospital MUST treat you — they can\'t ask for money first in emergencies! You can also get money to pay for your treatment and losses from the court or government fund!',
    steps: ['Call ambulance: 108', 'File FIR at nearest police station', 'Get complete medical treatment — hospital cannot deny', 'Photograph the scene, vehicle number, injuries', 'File claim at MACT within 6 months', 'For hit-and-run: Apply to MACT for Solatium Fund'],
    emergencyAction: 'Ambulance: 108 | Emergency: 112',
    severity: 'high'
  },
  {
    keywords: ['job lost', 'wrongfully terminated', 'fired illegally', 'workplace harassment', 'harassment at work', 'sexual harassment at workplace', 'posh act', 'employer not paying'],
    rights: [
      { title: 'Right Against Wrongful Termination', article: 'Industrial Disputes Act 1947 / BNS', desc: 'Illegal termination: file complaint with Labour Commissioner within 3 years. Entitled to reinstatement and back wages.' },
      { title: 'POSH Act Protection (Sexual Harassment)', article: 'POSH Act 2013', desc: 'Every company with 10+ employees must have Internal Complaints Committee (ICC). File complaint within 3 months of incident.' },
      { title: 'Right to PF and Gratuity', article: 'EPF Act 1952 / Payment of Gratuity Act 1972', desc: 'Employer MUST pay Provident Fund (PF) and Gratuity (after 5 years). Non-payment = criminal offence.' },
      { title: 'Right to Salary Payment', article: 'Payment of Wages Act 1936', desc: 'Employer must pay salary by 7th (small org) or 10th (large org) of next month. Non-payment: Labour Court complaint.' },
    ],
    sections: [],
    eli5: 'If your boss fires you unfairly, doesn\'t pay your salary, or someone harasses you at work — that\'s WRONG and the law protects you! You can complain to the Labour Office and they will help you get your money and rights back.',
    steps: ['Document everything: letters, messages, salary slips', 'File complaint with Labour Commissioner of your district', 'For POSH: File with ICC or Magistrate if no ICC', 'For PF issues: File complaint at EPFO regional office', 'Contact Labour Court for wrongful termination', 'NALSA provides free legal aid for labour disputes'],
    emergencyAction: 'Labour Department Helpline: 1800-419-5090 | POSH ICC complaint',
    severity: 'medium'
  },
];

const API_BASE_URL = 'http://localhost:8000/api/v1';

export async function analyzeSituation(text, lang = 'en') {
  try {
    const response = await fetch(`${API_BASE_URL}/classify-situation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: text, language: lang })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        rights: data.applicable_laws.map(law => ({ title: law, article: '', desc: 'Legal provision applicable to your situation.' })),
        eli5: data.summary,
        steps: data.recommended_steps,
        emergencyAction: data.emergency_contacts ? data.emergency_contacts[0] : null,
        severity: data.priority.toLowerCase(),
        confidence: Math.floor(data.confidence), // Removed * 100 because backend already returns 0-100
        sections: data.applicable_laws
      };
    }
  } catch (error) {
    console.error("Backend unavailable, using simulated logic:", error);
  }

  // Fallback to simulated logic
  const lower = text.toLowerCase();
  let matched = null;
  let maxMatches = 0;

  for (const rule of situationRules) {
    const matches = rule.keywords.filter(kw => lower.includes(kw)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      matched = rule;
    }
  }

  if (!matched && lower.length > 10) {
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
      confidence: 35
    };
  }

  return matched ? { ...matched, confidence: Math.min(95, 55 + maxMatches * 10) } : null;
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
  { patterns: ['hello', 'hi', 'hey', 'namaste', 'helo', 'who are you'], response: '**Namaste! 🙏 I\'m Nyaya AI**\n\nYour intelligent legal assistant powered by NyayaSetu.\n\nI can help you with:\n⚖️ Understanding Indian laws (IPC, BNS, CrPC)\n🔍 Know your rights in any situation\n📋 Guide you on filing FIR, RTI, legal complaints\n🏛️ Explain Supreme Court judgments\n🤝 Connect you with lawyers\n\n*Just ask me anything in plain language — no legal jargon needed!*\n\nWhat can I help you with today?' },
  { patterns: ['supreme court', 'sc judgment', 'high court', 'court news'], response: '**Track Real-Time Court Updates 📰**\n\nCheck our **Court Updates** section for latest:\n- Supreme Court judgments\n- High Court orders\n- Important constitutional matters\n- Upcoming hearing dates\n\nI can also tell you about specific landmark cases! Ask me about:\n- Kesavananda Bharati Case\n- Puttaswamy Privacy Case\n- Maneka Gandhi Case\n- Vishaka Guidelines\n\n*Which judgment would you like to know about?*' },
  { patterns: ['writ petition', 'article 32', 'article 226', 'approach high court', 'petition'], response: '**Writ Petitions in India — Your Constitutional Remedies 🏛️**\n\n**5 Types of Writs:**\n1. **Habeas Corpus** — "Produce the Body" — for illegal detention\n2. **Mandamus** — Order a public official to do their duty\n3. **Certiorari** — Quash an inferior court/tribunal order\n4. **Prohibition** — Stop an inferior court from exceeding power\n5. **Quo Warranto** — Challenge unlawful holding of public office\n\n**Where to file:**\n- SC: Fundamental Rights (Art 32) — ₹500\n- HC: Any right (Art 226) — ₹200-500\n\n*These petitions are your DIRECT constitutional weapons!*' },
];

export function chatbotResponse(message) {
  const lower = message.toLowerCase();
  for (const item of chatbotKnowledge) {
    if (item.patterns.some(p => lower.includes(p))) {
      return item.response;
    }
  }
  // Contextual generic response
  const generics = [
    'I understand your query. Under Indian law, you have the right to seek legal counsel for any situation. Could you specify the type of issue — Criminal, Civil, Family, Property, or Labour? I\'ll give you a precise answer.',
    'That\'s an important legal matter. To give you the most accurate guidance, could you tell me more? Is this related to an FIR, civil dispute, rights violation, or something else?',
    'Great question! Indian law has robust provisions for this. Let me direct you — are you looking at IPC/BNS sections, your fundamental rights, or court procedures? This helps me give you the most relevant answer.',
    'Under the Constitution of India and the BNS/BNSS (which replaced IPC/CrPC in 2024), every citizen has comprehensive rights. Please describe your situation and I\'ll analyze it for you!',
  ];
  return generics[Math.floor(Math.random() * generics.length)];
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
        confidence: data.confidence_score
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
  if (evidenceStrength === 'strong') keyFactors.push({ factor: 'Strong Evidence', impact: 'Negative for defense', icon: '⚠️' });
  if (evidenceStrength === 'weak') keyFactors.push({ factor: 'Weak Evidence', impact: 'Favourable for defense', icon: '✅' });
  if (priorRecord === 'none') keyFactors.push({ factor: 'Clean Record', impact: 'Strongly favourable', icon: '✅' });
  if (priorRecord === 'major') keyFactors.push({ factor: 'Prior Convictions', impact: 'Strongly unfavourable', icon: '❌' });

  return { scores, keyFactors, confidence: Math.floor(65 + Math.random() * 20) };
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
