import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    appName: 'NyayaSetu',
    tagline: 'Bridge to Justice',
    home: 'Home', dashboard: 'Dashboard', situationAnalyzer: 'Situation Analyzer',
    lawSearch: 'Law Search', ipcBns: 'IPC / BNS Explorer', caseTracker: 'Case Tracker',
    courtUpdates: 'Court Updates', judgeAnalyzer: 'Judge Analyzer',
    outcomePredictor: 'Outcome Predictor', smartFir: 'Smart FIR', evidenceLocker: 'Evidence Locker',
    lawyerConnect: 'Lawyer Connect', legalFeed: 'Legal Feed', scenarios: 'Scenarios',
    govProcedures: 'Gov Procedures', caseReference: 'Case Reference', eli5: 'ELI5 Mode',
    locationLaw: 'Location Law', contractAnalyzer: 'Contract Analyzer',
    rtiGenerator: 'RTI Generator', cyberCrime: 'Cyber Crime', login: 'Login',
    logout: 'Logout', register: 'Register', welcome: 'Welcome', search: 'Search',
    analyze: 'Analyze', submit: 'Submit', cancel: 'Cancel', download: 'Download',
    loading: 'Loading...', emergency: 'EMERGENCY', yourRights: 'Your Rights',
    knowYourRights: 'Know Your Rights', askNyaya: 'Ask Nyaya AI',
    typeMessage: 'Type a message...', send: 'Send',
    speakNow: 'Speak Now', listening: 'Listening...', stopListening: 'Stop',
    language: 'Language',
  },
  hi: {
    appName: 'न्यायसेतु',
    tagline: 'न्याय का सेतु',
    home: 'होम', dashboard: 'डैशबोर्ड', situationAnalyzer: 'स्थिति विश्लेषक',
    lawSearch: 'कानून खोज', ipcBns: 'आईपीसी / बीएनएस', caseTracker: 'केस ट्रैकर',
    courtUpdates: 'न्यायालय अपडेट', judgeAnalyzer: 'न्यायाधीश विश्लेषण',
    outcomePredictor: 'परिणाम भविष्यवाणी', smartFir: 'स्मार्ट एफआईआर', evidenceLocker: 'साक्ष्य लॉकर',
    lawyerConnect: 'वकील संपर्क', legalFeed: 'कानूनी फ़ीड', scenarios: 'परिदृश्य',
    govProcedures: 'सरकारी प्रक्रियाएं', caseReference: 'केस संदर्भ', eli5: 'सरल भाषा',
    locationLaw: 'स्थान आधारित', contractAnalyzer: 'अनुबंध विश्लेषक',
    rtiGenerator: 'आरटीआई जेनरेटर', cyberCrime: 'साइबर अपराध', login: 'लॉगिन',
    logout: 'लॉगआउट', register: 'पंजीकरण', welcome: 'स्वागत है', search: 'खोजें',
    analyze: 'विश्लेषण करें', submit: 'जमा करें', cancel: 'रद्द करें', download: 'डाउनलोड',
    loading: 'लोड हो रहा है...', emergency: 'आपातकाल', yourRights: 'आपके अधिकार',
    knowYourRights: 'अपने अधिकार जानें', askNyaya: 'न्याय AI से पूछें',
    typeMessage: 'संदेश लिखें...', send: 'भेजें',
    speakNow: 'बोलें', listening: 'सुन रहा है...', stopListening: 'रोकें',
    language: 'भाषा',
  },
  mr: {
    appName: 'न्यायसेतू',
    tagline: 'न्यायाचा सेतू',
    home: 'मुखपृष्ठ', dashboard: 'डॅशबोर्ड', situationAnalyzer: 'परिस्थिती विश्लेषक',
    lawSearch: 'कायदा शोध', ipcBns: 'आयपीसी / बीएनएस', caseTracker: 'केस ट्रॅकर',
    courtUpdates: 'न्यायालय अपडेट', judgeAnalyzer: 'न्यायाधीश विश्लेषण',
    outcomePredictor: 'निकाल अंदाज', smartFir: 'स्मार्ट एफआयआर', evidenceLocker: 'पुरावा लॉकर',
    lawyerConnect: 'वकील संपर्क', legalFeed: 'कायदेशीर फीड', scenarios: 'परिस्थिती',
    govProcedures: 'सरकारी प्रक्रिया', caseReference: 'केस संदर्भ', eli5: 'सोप्या भाषेत',
    locationLaw: 'स्थान आधारित', contractAnalyzer: 'करार विश्लेषक',
    rtiGenerator: 'आरटीआय जनरेटर', cyberCrime: 'सायबर गुन्हा', login: 'लॉगिन',
    logout: 'लॉगआउट', register: 'नोंदणी', welcome: 'स्वागत आहे', search: 'शोधा',
    analyze: 'विश्लेषण करा', submit: 'सादर करा', cancel: 'रद्द करा', download: 'डाउनलोड',
    loading: 'लोड होत आहे...', emergency: 'आणीबाणी', yourRights: 'तुमचे हक्क',
    knowYourRights: 'तुमचे हक्क जाणा', askNyaya: 'न्याय AI ला विचारा',
    typeMessage: 'संदेश लिहा...', send: 'पाठवा',
    speakNow: 'बोला', listening: 'ऐकत आहे...', stopListening: 'थांबा',
    language: 'भाषा',
  }
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('ns_lang') || 'en');

  const t = (key) => translations[lang]?.[key] || translations.en[key] || key;
  const changeLang = (l) => { setLang(l); localStorage.setItem('ns_lang', l); };

  return (
    <LanguageContext.Provider value={{ lang, setLang: changeLang, t, translations }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
