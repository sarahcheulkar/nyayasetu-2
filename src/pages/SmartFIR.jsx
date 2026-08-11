import { useState } from 'react';
import { FileText, Download, Printer, ChevronRight, CheckCircle, AlertCircle } from 'lucide-react';
import { ipcSections, bnsSections } from '../data/ipc_bns';
import { submitFIR } from '../firebase/collections';
import { useAuth } from '../context/AuthContext';
import { generateSmartFIR } from '../utils/aiEngine';
import { Bot, Sparkles } from 'lucide-react';

const incidentTypes = [
  { id: 'theft', label: '🔓 Theft / Robbery', sections: ['BNS-303', 'BNS-309'], description: 'theft, robbery, burglary, house-breaking' },
  { id: 'assault', label: '👊 Assault / Hurt', sections: ['IPC-323', 'IPC-307', 'BNS-115'], description: 'physical assault, fight, grievous hurt' },
  { id: 'fraud', label: '💰 Fraud / Cheating', sections: ['BNS-318', 'IPC-420'], description: 'cheating, fraud, misrepresentation' },
  { id: 'domestic', label: '🏠 Domestic Violence', sections: ['IPC-498A', 'BNS-85', 'DV Act 2005'], description: 'cruelty by husband or relatives' },
  { id: 'cyber', label: '💻 Cyber Crime', sections: ['IT Act S.66', 'IT Act S.66C', 'BNS-318'], description: 'online fraud, hacking, identity theft' },
  { id: 'accident', label: '🚗 Road Accident', sections: ['IPC-279', 'BNS-281', 'BNS-106'], description: 'rash driving, hit and run, vehicular accident' },
  { id: 'harassment', label: '😤 Harassment/Stalking', sections: ['BNS-78', 'BNS-79', 'IPC-354D'], description: 'stalking, sexual harassment, intimidation' },
  { id: 'missingperson', label: '🔍 Missing Person / Kidnapping', sections: ['BNS-137', 'IPC-363'], description: 'kidnapping, abduction, missing child/adult' },
  { id: 'property', label: '🏚️ Property Dispute / Trespassing', sections: ['IPC-447', 'IPC-406', 'BNS-329'], description: 'trespass, property dispute, criminal breach of trust' },
];

const STEPS = ['Incident Type', 'Incident Details', 'Complainant Info', 'Accused Info', 'Review & Generate'];

export default function SmartFIR() {
  const [step, setStep] = useState(0);
  const [firData, setFirData] = useState({
    incidentType: '', incidentDate: '', incidentTime: '', location: '', description: '',
    complainantName: '', complainantAddress: '', complainantPhone: '', complainantAadhaar: '',
    accusedName: '', accusedAddress: '', accusedPhone: '', accusedDescription: '',
    witnesses: '', evidenceDescription: '',
  });
  const [generated, setGenerated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const { user } = useAuth();
  const upd = (k, v) => setFirData(f => ({ ...f, [k]: v }));

  const handleAiGeneration = async () => {
    if (!aiInput.trim()) return;
    setIsAiLoading(true);
    try {
      const aiData = await generateSmartFIR(aiInput);
      setFirData(prev => ({
        ...prev,
        incidentType: aiData.incidentType || 'theft',
        description: aiData.extractedFacts || prev.description,
        accusedDescription: aiData.accusedInfo !== 'Unknown' ? aiData.accusedInfo : prev.accusedDescription
      }));
      setStep(1); // Move to review details
    } catch (err) {
      alert(`AI failed to process. Server response: ${String(err.message || err)}. Please check your API key and try again, or proceed manually.`);
    }
    setIsAiLoading(false);
  };

  const selectedIncident = incidentTypes.find(i => i.id === firData.incidentType);

  const generateFIR = async () => {
    setSubmitting(true);
    try {
      if (user?.uid) {
        await submitFIR(user.uid, {
          ...firData,
          incidentLabel: selectedIncident?.label || firData.incidentType,
          sections: selectedIncident?.sections || [],
          firText: generateFIRText()
        });
      }
      setGenerated(true);
    } catch (e) {
      alert("Failed to submit FIR. Please try again.");
      console.error(e);
    }
    setSubmitting(false);
  };

  const generateFIRText = () => `
═══════════════════════════════════════════════════════
              FIRST INFORMATION REPORT (FIR)
            BHARATIYA NAGARIK SURAKSHA SANHITA, 2023
═══════════════════════════════════════════════════════

FIR NO.:          ___________/2026
DATE OF FIR:      ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
POLICE STATION:   _______________________
DISTRICT:         _______________________
STATE:            _______________________

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. TYPE OF INFORMATION: Written Complaint / FIR
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

2. COMPLAINANT DETAILS:
   Name:           ${firData.complainantName || '[Name]'}
   Address:        ${firData.complainantAddress || '[Address]'}
   Phone:          ${firData.complainantPhone || '[Phone]'}
   Aadhaar No.:    ${firData.complainantAadhaar ? firData.complainantAadhaar.replace(/\d(?=\d{4})/g, '*') : '[Aadhaar]'}

3. INCIDENT DETAILS:
   Type:           ${selectedIncident?.label || firData.incidentType}
   Date:           ${firData.incidentDate || '[Date]'}
   Time:           ${firData.incidentTime || '[Time]'}
   Place:          ${firData.location || '[Location]'}

4. FACTS OF THE CASE:
${firData.description || '[Describe the incident in detail]'}

5. ACCUSED DETAILS (if known):
   Name:           ${firData.accusedName || 'Unknown / As described below'}
   Address:        ${firData.accusedAddress || 'Unknown'}
   Phone:          ${firData.accusedPhone || 'Unknown'}
   Description:    ${firData.accusedDescription || 'As described in case facts'}

6. WITNESSES (if any):
${firData.witnesses || 'None identified at this time'}

7. EVIDENCE:
${firData.evidenceDescription || 'Physical evidence to be collected upon investigation'}

8. APPLICABLE SECTIONS:
   ${selectedIncident?.sections.join(', ') || 'As determined by IO'}

9. RELIEF SOUGHT:
   The complainant respectfully prays that:
   (a) This complaint be registered as an FIR under appropriate sections
   (b) The police investigate the matter and take appropriate action
   (c) Accused be arrested and prosecuted as per law

DECLARATION:
I, ${firData.complainantName || '[Name]'}, hereby declare that the above information
is true and correct to the best of my knowledge and belief.

Date: ${new Date().toLocaleDateString('en-IN')}         Signature: _______________

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FOR POLICE USE ONLY
Act: BNSS 2023 | Cognizable | Non-Cognizable | Compoundable | Non-Compoundable
Investigating Officer: ______________ | Date: __________
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generated by NyayaSetu — न्यायसेतु | nyayasetu.in
NOTE: This is a draft. Present this at the police station. Police must register cognizable offences.
Your right to a free copy of FIR is guaranteed under Section 173 BNSS.
`;

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><FileText size={28} /></div>
        <h1 className="page-title">Smart FIR Generator</h1>
        <p className="page-subtitle">Step-by-step guided FIR drafting with automatic section suggestion under BNS/BNSS 2023.</p>
      </div>

      {/* Important Alert */}
      <div className="alert alert-info mb-6">
        <p style={{ margin: 0, fontSize: '0.875rem' }}>
          ⚖️ <strong>Your Right:</strong> Police must register your FIR for all cognizable offences (Section 173 BNSS). If refused, approach the Magistrate.
          You can file a <strong>Zero FIR</strong> at ANY police station. Free copy of FIR is your right.
        </p>
      </div>

      {!generated ? (
        <>
          {/* Wizard Steps */}
          <div className="wizard-steps mb-6">
            {STEPS.map((label, i) => (
              <div key={i} className={`wizard-step ${i < step ? 'done' : i === step ? 'active' : ''}`}>
                <div className="wizard-step-num">{i < step ? <CheckCircle size={16} /> : i + 1}</div>
                <div className="wizard-step-label">{label}</div>
              </div>
            ))}
          </div>

          <div className="card">
            {/* Step 0: Incident Type */}
            {step === 0 && (
              <div className="animate-fadeIn">
                {/* AI Drafting Mode */}
                <div style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(13,148,136,0.05))', borderRadius: '1rem', padding: '1.5rem', marginBottom: '2rem', border: '1px solid rgba(124,58,237,0.2)' }}>
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#7c3aed', marginBottom: '1rem' }}>
                    <Bot size={20} /> AI Smart Drafter (Gemini 1.5)
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    Don't know legal jargon? Just describe what happened to you in plain English, Hindi, or Marathi. Our AI will automatically select the right BNS sections and format it into a legal FIR.
                  </p>
                  <textarea className="form-textarea" style={{ minHeight: 120, marginBottom: '1rem', borderColor: 'rgba(124,58,237,0.3)', background: 'var(--bg-card)' }}
                    placeholder="Example: My phone was snatched by two men on a bike while I was walking near Connaught Place yesterday evening..."
                    value={aiInput} onChange={e => setAiInput(e.target.value)} />
                  <button className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #7c3aed, #0d9488)', border: 'none', width: '100%' }}
                    onClick={handleAiGeneration} disabled={isAiLoading || !aiInput.trim()}>
                    {isAiLoading ? 'Analyzing & Drafting...' : <><Sparkles size={16} /> Auto-Draft FIR with AI</>}
                  </button>
                </div>

                <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem', fontWeight: 600 }}>
                  — OR SELECT MANUALLY —
                </div>

                <h3 className="mb-4">Select Type of Incident</h3>
                <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
                  {incidentTypes.map(inc => (
                    <button key={inc.id} id={`incident-type-${inc.id}`}
                      onClick={() => upd('incidentType', inc.id)}
                      style={{
                        padding: '1rem', borderRadius: '0.75rem', textAlign: 'left', cursor: 'pointer',
                        border: `2px solid ${firData.incidentType === inc.id ? 'var(--teal-500)' : 'var(--border-light)'}`,
                        background: firData.incidentType === inc.id ? 'var(--bg-overlay)' : 'var(--bg-card)',
                        fontFamily: 'var(--font-sans)', transition: 'all 0.2s'
                      }}>
                      <div style={{ fontWeight: 700, marginBottom: '0.375rem' }}>{inc.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inc.description}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.5rem' }}>
                        {inc.sections.slice(0, 2).map(s => <span key={s} className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{s}</span>)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Incident Details */}
            {step === 1 && (
              <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3>Incident Details</h3>
                {selectedIncident && (
                  <div className="alert alert-success">
                    <p style={{ margin: 0, fontSize: '0.85rem' }}>
                      <strong>Applicable Sections:</strong> {selectedIncident.sections.join(', ')}
                      <br /><span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Auto-filled based on incident type</span>
                    </p>
                  </div>
                )}
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="fir-date">Date of Incident</label>
                    <input id="fir-date" type="date" className="form-input" value={firData.incidentDate} onChange={e => upd('incidentDate', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fir-time">Time of Incident</label>
                    <input id="fir-time" type="time" className="form-input" value={firData.incidentTime} onChange={e => upd('incidentTime', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="fir-location">Location / Place of Incident</label>
                  <input id="fir-location" className="form-input" placeholder="Complete address where incident occurred..." value={firData.location} onChange={e => upd('location', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="fir-description">Describe the Incident in Detail</label>
                  <textarea id="fir-description" className="form-textarea" style={{ minHeight: 150 }}
                    placeholder="Describe exactly what happened — who, what, when, how. Be as detailed as possible..."
                    value={firData.description} onChange={e => upd('description', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="fir-evidence">Evidence Description (if any)</label>
                  <textarea id="fir-evidence" className="form-textarea" style={{ minHeight: 80 }}
                    placeholder="CCTV footage, photographs, documents, medical reports, screenshots..."
                    value={firData.evidenceDescription} onChange={e => upd('evidenceDescription', e.target.value)} />
                </div>
              </div>
            )}

            {/* Step 2: Complainant Info */}
            {step === 2 && (
              <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3>Your (Complainant) Details</h3>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="fir-cname">Full Name (as per Aadhaar)</label>
                    <input id="fir-cname" className="form-input" placeholder="Full name..." value={firData.complainantName} onChange={e => upd('complainantName', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fir-cphone">Mobile Number</label>
                    <input id="fir-cphone" className="form-input" placeholder="+91 98765 43210" value={firData.complainantPhone} onChange={e => upd('complainantPhone', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="fir-caddress">Address</label>
                  <textarea id="fir-caddress" className="form-textarea" style={{ minHeight: 80 }} placeholder="Full residential address with pincode..."
                    value={firData.complainantAddress} onChange={e => upd('complainantAddress', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="fir-caadhaar">Aadhaar Number (optional — for identity verification)</label>
                  <input id="fir-caadhaar" className="form-input" placeholder="XXXX XXXX XXXX (will be masked in document)"
                    value={firData.complainantAadhaar} onChange={e => upd('complainantAadhaar', e.target.value)} maxLength={14} />
                </div>
              </div>
            )}

            {/* Step 3: Accused Info */}
            {step === 3 && (
              <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3>Accused / Suspect Details</h3>
                <div className="alert alert-info">
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>💡 If accused is unknown, write "Unknown" or describe physical appearance. This is okay — police will investigate.</p>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="fir-aname">Name of Accused (if known)</label>
                    <input id="fir-aname" className="form-input" placeholder="Known name or 'Unknown'" value={firData.accusedName} onChange={e => upd('accusedName', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fir-aphone">Phone (if known)</label>
                    <input id="fir-aphone" className="form-input" placeholder="Phone or 'Unknown'" value={firData.accusedPhone} onChange={e => upd('accusedPhone', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="fir-aaddress">Address (if known)</label>
                  <input id="fir-aaddress" className="form-input" placeholder="Address or area..." value={firData.accusedAddress} onChange={e => upd('accusedAddress', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="fir-adesc">Physical Description of Accused</label>
                  <textarea id="fir-adesc" className="form-textarea" style={{ minHeight: 100 }}
                    placeholder="Height, build, complexion, clothing at time of incident, any identifying marks..."
                    value={firData.accusedDescription} onChange={e => upd('accusedDescription', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Witnesses (names and contact if known)</label>
                  <textarea id="fir-witnesses" className="form-textarea" style={{ minHeight: 80 }}
                    placeholder="Name and contact of any witnesses..."
                    value={firData.witnesses} onChange={e => upd('witnesses', e.target.value)} />
                </div>
              </div>
            )}

            {/* Step 4: Review */}
            {step === 4 && (
              <div className="animate-fadeIn">
                <h3 className="mb-4">Review FIR Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  {[
                    ['Incident Type', selectedIncident?.label || firData.incidentType],
                    ['Date/Time', `${firData.incidentDate} ${firData.incidentTime}`],
                    ['Location', firData.location],
                    ['Complainant', firData.complainantName],
                    ['Accused', firData.accusedName || 'Unknown'],
                    ['Applicable Sections', selectedIncident?.sections.join(', ')],
                  ].map(([k, v]) => (
                    <div key={k} style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '0.875rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>{k}</div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: v ? 'var(--text-primary)' : 'var(--color-danger)' }}>{v || '⚠️ Not provided'}</div>
                    </div>
                  ))}
                </div>
                <button id="fir-generate-btn" className="btn btn-primary btn-lg w-full" onClick={generateFIR} disabled={submitting} style={{ justifyContent: 'center' }}>
                  <FileText size={18} /> {submitting ? 'Submitting to Admin...' : 'Submit FIR for Admin Approval'}
                </button>
              </div>
            )}

            {/* Navigation Buttons */}
            {step < 4 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-light)' }}>
                <button className="btn btn-ghost" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>← Previous</button>
                <button id="fir-next-btn" className="btn btn-primary"
                  onClick={() => setStep(s => Math.min(4, s + 1))}
                  disabled={step === 0 && !firData.incidentType}>
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Generated FIR */
        <div className="animate-scaleIn">
          <div className="alert alert-success mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertCircle size={20} color="var(--color-primary)" />
            <p style={{ margin: 0, fontWeight: 600 }}>FIR Submitted Successfully! It is currently pending Admin Approval. You can print a draft below.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <button id="fir-print-btn" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={16} /> Print FIR
            </button>
            <button className="btn btn-secondary" onClick={() => { setGenerated(false); setStep(0); }}>
              ← Edit Details
            </button>
          </div>
          <pre style={{
            background: 'var(--bg-secondary)', border: '1px solid var(--border-light)',
            borderRadius: '1rem', padding: '2rem', fontSize: '0.825rem', lineHeight: 1.7,
            whiteSpace: 'pre-wrap', color: 'var(--text-primary)', fontFamily: 'Courier New, monospace', overflowX: 'auto'
          }}>
            {generateFIRText()}
          </pre>
        </div>
      )}
    </div>
  );
}
