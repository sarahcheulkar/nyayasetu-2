import { useState } from 'react';
import { FileSignature, Download, Printer, CheckCircle, User, Building, Landmark, HelpCircle, Calendar, ShieldCheck, DollarSign } from 'lucide-react';
import { jsPDF } from 'jspdf';

const deptExamples = [
  'Ministry of Home Affairs, New Delhi',
  'Municipal Corporation of Greater Mumbai (MCGM)',
  'Office of the Commissioner of Police, Pune',
  'Ministry of Education, Shastri Bhawan, New Delhi',
  'Central Board of Direct Taxes (CBDT), New Delhi',
  'District Collector Office, Pune',
  'Ministry of Health & Family Welfare, New Delhi',
  'Public Works Department (PWD), Mumbai Office',
  'Election Commission of India, New Delhi',
  'Central Information Commission (CIC), New Delhi'
];

const infoExamples = [
  'Details of funds allocated and utilized for the road widening project in our ward during FY 2023-2024.',
  'Current status and official action-taken report on my grievance/complaint filed on the portal reference no: MH12345.',
  'Number of sanctioned positions, vacancies, and contractual staff hired in the Public Works Department from 2022 to 2024.',
  'Minutes of meetings and resolution drafts passed by the municipal council regarding waste management policies in Jan 2024.'
];

export default function RTIGenerator() {
  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    department: '',
    deptAddress: '',
    specificInfo: '',
    period: '',
    citizenship: 'Indian Citizen',
    isBpl: false,
    bplCardNo: '',
    bplYear: '',
    feePaymentMethod: 'Indian Postal Order (IPO)', // IPO, Demand Draft, Court Fee Stamp, Online Receipt
    feeReceiptNo: '',
    feeDate: '',
    language: 'English',
    place: ''
  });

  const [generated, setGenerated] = useState(false);

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const downloadPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    let y = 25;

    const drawPageBorder = () => {
      doc.setDrawColor(71, 85, 105); // slate-600
      doc.setLineWidth(0.6);
      doc.rect(12, 12, 186, 273); // A4 is 210 x 297, leaves 12mm margins
      doc.setLineWidth(0.2);
      doc.rect(13.2, 13.2, 183.6, 270.6); // inner double border
    };

    drawPageBorder();

    // Header Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("APPLICATION FOR OBTAINING INFORMATION UNDER SECTION 6(1)", 105, y, { align: "center" });
    y += 6;
    doc.text("OF THE RIGHT TO INFORMATION ACT, 2005", 105, y, { align: "center" });
    y += 12;

    doc.setFontSize(10);

    // Place & Date
    const formattedDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    doc.text(`Date: ${formattedDate}`, 15, y);
    if (form.place) {
      doc.text(`Place: ${form.place}`, 135, y);
    }
    y += 10;

    // To section
    doc.setFont("helvetica", "bold");
    doc.text("To,", 15, y);
    y += 5;
    doc.text("The Central / State Public Information Officer (CPIO / SPIO),", 15, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    
    // Split department name to handle overflow
    const deptLines = doc.splitTextToSize(form.department || '[Name of Public Authority/Department]', 175);
    deptLines.forEach(line => {
      doc.text(line, 15, y);
      y += 5;
    });

    const addrLines = doc.splitTextToSize(form.deptAddress || '[Complete Physical Address of Department]', 175);
    addrLines.forEach(line => {
      doc.text(line, 15, y);
      y += 5;
    });
    y += 5;

    // Subject
    doc.setFont("helvetica", "bold");
    doc.text("Subject: Request for Information under Section 6(1) of the RTI Act, 2005.", 15, y);
    y += 8;

    // Salutation
    doc.setFont("helvetica", "normal");
    doc.text("Sir / Madam,", 15, y);
    y += 6;
    doc.text("I hereby request you to provide the following information under the Right to Information Act, 2005:", 15, y);
    y += 8;

    const checkPageBreak = (neededHeight) => {
      if (y + neededHeight > 265) {
        doc.addPage();
        drawPageBorder();
        y = 25;
      }
    };

    // Table mapping
    const renderRow = (label, value) => {
      const labelWidth = 55;
      const valueWidth = 120;
      const splitValue = doc.splitTextToSize(value || 'N/A', valueWidth);
      const rowHeight = Math.max(6, splitValue.length * 5) + 2;

      checkPageBreak(rowHeight);

      // Draw horizontal line separator
      doc.setDrawColor(203, 213, 225); // border-slate-200
      doc.setLineWidth(0.1);
      doc.line(15, y - 1, 195, y - 1);

      doc.setFont("helvetica", "bold");
      doc.text(label, 17, y + 4);
      doc.setFont("helvetica", "normal");

      splitValue.forEach((line, index) => {
        doc.text(line, 17 + labelWidth, y + 4 + (index * 5));
      });

      y += rowHeight;
    };

    renderRow("1. Full Name of Applicant", form.name);
    renderRow("2. Address for Correspondence", form.address);
    renderRow("3. Contact Number", form.phone);
    renderRow("4. Email Address", form.email || 'N/A');
    renderRow("5. Citizenship Status", `${form.citizenship} (Exclusively Indian citizens are eligible)`);
    renderRow("6. Time Period of Info", form.period || 'Not applicable');
    renderRow("7. Language Preferred", form.language);

    // Specific Info
    const specLines = doc.splitTextToSize(form.specificInfo || 'No information description entered yet.', 120);
    const specRowHeight = Math.max(6, specLines.length * 5) + 2;
    checkPageBreak(specRowHeight);
    doc.setDrawColor(203, 213, 225);
    doc.line(15, y - 1, 195, y - 1);
    doc.setFont("helvetica", "bold");
    doc.text("8. Details of Information", 17, y + 4);
    doc.setFont("helvetica", "normal");
    specLines.forEach((line, index) => {
      doc.text(line, 72, y + 4 + (index * 5));
    });
    y += specRowHeight;

    // Fee Details
    let feeText = '';
    if (form.isBpl) {
      feeText = `Yes (Exempted from Application Fee).\nBPL Card Number: ${form.bplCardNo || 'N/A'}\nYear of Issue: ${form.bplYear || 'N/A'}\n(Attested photocopy of BPL certificate is attached).`;
    } else {
      feeText = `Rs. 10/- Paid via ${form.feePaymentMethod}.\nReference / Instrument Receipt No: ${form.feeReceiptNo || 'N/A'}\nDate of Payment: ${form.feeDate || 'N/A'}`;
    }
    const feeLines = doc.splitTextToSize(feeText, 120);
    const feeRowHeight = Math.max(6, feeLines.length * 5) + 2;
    checkPageBreak(feeRowHeight);
    doc.setDrawColor(203, 213, 225);
    doc.line(15, y - 1, 195, y - 1);
    doc.setFont("helvetica", "bold");
    doc.text("9. Application Fee Details", 17, y + 4);
    doc.setFont("helvetica", "normal");
    feeLines.forEach((line, index) => {
      doc.text(line, 72, y + 4 + (index * 5));
    });
    y += feeRowHeight;

    // End boundary line for table
    doc.setDrawColor(203, 213, 225);
    doc.line(15, y - 1, 195, y - 1);
    y += 10;

    // Declaration and signature
    checkPageBreak(35);
    doc.setFont("helvetica", "bold");
    doc.text("Declaration / Undertaking:", 15, y);
    doc.setFont("helvetica", "normal");
    y += 5;
    const declText = "I state that I am a citizen of India and I am requesting the details in good faith for public accountability. I will not utilize this information in any manner against national security or public order.";
    const declLines = doc.splitTextToSize(declText, 180);
    declLines.forEach(line => {
      doc.text(line, 15, y);
      y += 5;
    });
    y += 12;

    checkPageBreak(20);
    doc.text("Place: " + (form.place || "___________________"), 15, y);
    doc.setFont("helvetica", "bold");
    doc.text("Signature of the Applicant: ___________________", 100, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.text("Date: " + formattedDate, 15, y);

    // Save PDF file
    doc.save(`RTI_Application_${form.name.trim().replace(/\s+/g, '_') || 'Draft'}.pdf`);
  };

  const isFormValid = 
    form.name.trim() !== '' &&
    form.address.trim() !== '' &&
    form.citizenship === 'Indian Citizen' &&
    form.department.trim() !== '' &&
    form.deptAddress.trim() !== '' &&
    form.specificInfo.trim() !== '' &&
    form.place.trim() !== '' &&
    (form.isBpl 
      ? (form.bplCardNo.trim() !== '' && form.bplYear.trim() !== '')
      : (form.feePaymentMethod === 'Court Fee Stamp' || (form.feeReceiptNo.trim() !== '' && form.feeDate.trim() !== ''))
    );

  const getMissingFields = () => {
    const missing = [];
    if (!form.name.trim()) missing.push('Full Name of Applicant');
    if (!form.address.trim()) missing.push('Correspondence Address');
    if (form.citizenship !== 'Indian Citizen') missing.push('Citizenship Status must be Indian Citizen (Ineligible otherwise by law)');
    if (!form.place.trim()) missing.push('Filing Place (City/Town)');
    if (!form.department.trim()) missing.push('Department Name');
    if (!form.deptAddress.trim()) missing.push('CPIO Office Address');
    if (!form.specificInfo.trim()) missing.push('Details of Information Requested');
    
    if (form.isBpl) {
      if (!form.bplCardNo.trim()) missing.push('BPL Card Number');
      if (!form.bplYear.trim()) missing.push('BPL Card Year of Issue');
    } else if (form.feePaymentMethod !== 'Court Fee Stamp') {
      if (!form.feeReceiptNo.trim()) missing.push('Payment Instrument / Receipt Number');
      if (!form.feeDate.trim()) missing.push('Payment Date');
    }
    return missing;
  };

  return (
    <div className="page-container animate-fadeIn" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <style>{`
        @media print {
          header, footer, nav, aside, .app-sidebar, .sidebar-backdrop, .navbar, .mobile-bottom-nav, 
          .chatbot-widget, .page-header, .alert, .rti-inputs-column, h5, .btn, .tag, button, .pwa-install-prompt, .update-prompt {
            display: none !important;
          }

          #root, body, html, .app-layout, .app-main, .page-container, .grid-2 {
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            display: block !important;
            width: 100% !important;
            height: auto !important;
          }

          .rti-preview-column {
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
            position: relative !important;
            top: 0 !important;
            display: block !important;
          }

          .rti-preview-outer {
            background: none !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            display: block !important;
            width: 100% !important;
            border-radius: 0 !important;
          }

          .rti-print-sheet {
            background: #ffffff !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            height: auto !important;
            overflow: visible !important;
            aspect-ratio: auto !important;
            color: #000000 !important;
          }

          @page {
            margin: 1.2cm !important;
            size: portrait;
          }
        }
      `}</style>
      <div className="page-header">
        <div className="page-header-icon" style={{ background: 'linear-gradient(135deg, #0f766e, #0d9488)' }}>
          <FileSignature size={28} color="white" />
        </div>
        <h1 className="page-title">RTI Application Generator</h1>
        <p className="page-subtitle">Draft a legally compliant Right to Information (RTI) application. Complete the fields below to create a high-precision, print-ready document instantly.</p>
      </div>

      <div className="alert alert-success mb-6" style={{ background: 'rgba(13, 148, 136, 0.08)', borderColor: 'rgba(13, 148, 136, 0.25)', color: '#0f766e' }}>
        <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.6 }}>
          💡 <strong>RTI Act Section 6(1):</strong> Under Indian law, any citizen can seek records, reports, files, or information from public departments. The statutory fee is ₹10. Public authorities must respond within 30 days. Below Poverty Line (BPL) cardholders are 100% exempt from the filing fee.
        </p>
      </div>

      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        {/* Form Inputs Panel */}
        <div className="rti-inputs-column" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Card 1: Applicant Info */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f766e', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              <User size={18} /> 1. Applicant Personal Information
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name of Applicant<span style={{ color: '#ef4444' }}> *</span></label>
                  <input id="rti-name" className="form-input" placeholder="As per official ID" value={form.name} onChange={e => upd('name', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input id="rti-phone" className="form-input" placeholder="10-digit mobile number" value={form.phone} onChange={e => upd('phone', e.target.value)} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Postal Address for Correspondence<span style={{ color: '#ef4444' }}> *</span></label>
                <textarea className="form-textarea" style={{ minHeight: 80 }} placeholder="Complete postal address where replies should be sent..." value={form.address} onChange={e => upd('address', e.target.value)} />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Email Address (Optional)</label>
                  <input type="email" className="form-input" placeholder="e.g. you@example.com" value={form.email} onChange={e => upd('email', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Citizenship Status<span style={{ color: '#ef4444' }}> *</span></label>
                  <select className="form-select" value={form.citizenship} onChange={e => upd('citizenship', e.target.value)}>
                    <option value="Indian Citizen">Indian Citizen (Eligible)</option>
                    <option value="Non-Indian Citizen">Non-Indian Citizen (Ineligible by Law)</option>
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Filing Place (City/Town)<span style={{ color: '#ef4444' }}> *</span></label>
                  <input className="form-input" placeholder="e.g. Mumbai" value={form.place} onChange={e => upd('place', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Language Preferred</label>
                  <select className="form-select" value={form.language} onChange={e => upd('language', e.target.value)}>
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Regional Language">Regional Language (State Specific)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Public Authority Details */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f766e', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              <Building size={18} /> 2. Public Authority Details
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Department / Public Authority Name<span style={{ color: '#ef4444' }}> *</span></label>
                <input id="rti-dept" className="form-input" placeholder="e.g. Office of the District Collector, Pune" value={form.department} onChange={e => upd('department', e.target.value)} list="dept-list" />
                <datalist id="dept-list">{deptExamples.map(d => <option key={d} value={d} />)}</datalist>
              </div>

              <div className="form-group">
                <label className="form-label">CPIO Office Physical Address<span style={{ color: '#ef4444' }}> *</span></label>
                <textarea className="form-textarea" style={{ minHeight: 70 }} placeholder="Exact physical office location where the application is to be dispatched..." value={form.deptAddress} onChange={e => upd('deptAddress', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Card 3: Information Requested */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f766e', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              <HelpCircle size={18} /> 3. Details of Information Requested
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Describe the specific information / documents required<span style={{ color: '#ef4444' }}> *</span></label>
                <textarea id="rti-info" className="form-textarea" style={{ minHeight: 120 }}
                  placeholder="Formulate queries precisely. E.g.: 'Kindly provide certified copies of the tender sanctioning letters, expenditure vouchers, and audit statements concerning road construction in Ward 5 from March 2023 to March 2024.'"
                  value={form.specificInfo} onChange={e => upd('specificInfo', e.target.value)} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', width: '100%' }}>Click a sample topic to auto-fill:</span>
                  {infoExamples.map((ex, i) => (
                    <button key={i} type="button" className="tag animate-pulse" style={{ fontSize: '0.72rem', whiteSpace: 'normal', textAlign: 'left', cursor: 'pointer' }} onClick={() => upd('specificInfo', ex)}>
                      {ex.substring(0, 50)}...
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Time Period of Information (if applicable)</label>
                <input className="form-input" placeholder="e.g. 1st April 2023 to 31st March 2024" value={form.period} onChange={e => upd('period', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Card 4: Fee & Payment Details */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f766e', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              <DollarSign size={18} /> 4. Application Fee Details
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', cursor: 'pointer', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                <input type="checkbox" checked={form.isBpl} onChange={e => upd('isBpl', e.target.checked)} style={{ width: 18, height: 18, accentColor: '#0f766e' }} />
                <div>
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', display: 'block' }}>Below Poverty Line (BPL) Exemption</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Exempt from fee. Valid proof/certificate must be attached to the application.</span>
                </div>
              </label>

              {form.isBpl ? (
                <div className="grid-2 animate-scaleIn" style={{ padding: '0.5rem 0' }}>
                  <div className="form-group">
                    <label className="form-label">BPL Card Number<span style={{ color: '#ef4444' }}> *</span></label>
                    <input className="form-input" placeholder="e.g. BPL/MH/98765" value={form.bplCardNo} onChange={e => upd('bplCardNo', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year of Issue / Authority<span style={{ color: '#ef4444' }}> *</span></label>
                    <input className="form-input" placeholder="e.g. 2021 (Tahsildar Pune)" value={form.bplYear} onChange={e => upd('bplYear', e.target.value)} />
                  </div>
                </div>
              ) : (
                <div className="animate-scaleIn" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="grid-2">
                    <div className="form-group">
                      <label className="form-label">Payment Mode (₹10 Fee)</label>
                      <select className="form-select" value={form.feePaymentMethod} onChange={e => upd('feePaymentMethod', e.target.value)}>
                        <option value="Indian Postal Order (IPO)">Indian Postal Order (IPO)</option>
                        <option value="Demand Draft (DD)">Demand Draft (DD)</option>
                        <option value="Court Fee Stamp">Court Fee Stamp (Affixed Physically)</option>
                        <option value="Online Payment Receipt">Online Payment Receipt</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Instrument / Receipt Number<span style={{ color: '#ef4444' }}> *</span></label>
                      <input className="form-input" placeholder="e.g. 98G 123456" value={form.feeReceiptNo} onChange={e => upd('feeReceiptNo', e.target.value)} disabled={form.feePaymentMethod === 'Court Fee Stamp'} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Payment Date<span style={{ color: '#ef4444' }}> *</span></label>
                    <input type="date" className="form-input" value={form.feeDate} onChange={e => upd('feeDate', e.target.value)} disabled={form.feePaymentMethod === 'Court Fee Stamp'} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live A4 Sheet Preview Panel */}
        <div className="rti-preview-column" style={{ position: 'sticky', top: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h5 style={{ fontWeight: 800, margin: 0, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>Live Document Preview</h5>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
                <Printer size={14} /> Print
              </button>
              <button className="btn btn-primary btn-sm" onClick={downloadPDF} disabled={!isFormValid} style={{ background: '#0f766e', borderColor: '#0f766e' }}>
                <Download size={14} /> Download PDF
              </button>
            </div>
          </div>

          {!isFormValid && (
            <div style={{ background: 'rgba(239, 68, 68, 0.06)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '0.5rem', padding: '0.75rem 1rem', fontSize: '0.8rem', color: '#ef4444', marginBottom: '1rem' }}>
              <div style={{ fontWeight: 700, marginBottom: '0.375rem' }}>⚠️ Missing Required Sections to Print/Download:</div>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: 1.5, listStyleType: 'disc' }}>
                {getMissingFields().map((err, idx) => (
                  <li key={idx} style={{ marginBottom: '0.2rem' }}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="rti-preview-outer" style={{ background: '#475569', padding: '1.5rem', borderRadius: '1rem', display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
            <div className="rti-print-sheet" style={{
              background: '#ffffff',
              width: '100%',
              aspectRatio: '1/1.414', // A4 proportions
              padding: '2rem',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)',
              borderRadius: '0.125rem',
              color: '#1e293b',
              fontSize: '0.625rem',
              fontFamily: 'Courier New, Courier, monospace',
              lineHeight: 1.4,
              overflowY: 'auto',
              border: '3px double #475569',
              position: 'relative'
            }}>
              <div style={{ border: '1px solid #cbd5e1', padding: '1.5rem', height: '100%', display: 'flex', flexDirection: 'column' }}>
                
                {/* Title */}
                <div style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '1rem' }}>
                  APPLICATION FOR OBTAINING INFORMATION UNDER SECTION 6(1)<br />
                  OF THE RIGHT TO INFORMATION ACT, 2005
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <span>Place: {form.place || '___________________'}</span>
                  <span>Date: {new Date().toLocaleDateString('en-IN')}</span>
                </div>

                {/* To Block */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontWeight: 'bold' }}>To,</div>
                  <div>The Central / State Public Information Officer (CPIO / SPIO),</div>
                  <div style={{ fontWeight: 'bold', color: form.department ? 'inherit' : '#94a3b8' }}>
                    {form.department || '[Name of Public Authority / Department]'}
                  </div>
                  <div style={{ color: form.deptAddress ? 'inherit' : '#94a3b8', whiteSpace: 'pre-line' }}>
                    {form.deptAddress || '[Complete Physical Address of Department]'}
                  </div>
                </div>

                {/* Subject Block */}
                <div style={{ fontWeight: 'bold', marginBottom: '0.75rem' }}>
                  Subject: Request for Information under Section 6(1) of the RTI Act, 2005.
                </div>

                <div style={{ marginBottom: '0.75rem' }}>Sir / Madam,</div>
                <div style={{ marginBottom: '0.75rem' }}>
                  I hereby request you to provide the following information under the Right to Information Act, 2005:
                </div>

                {/* Main details table structure */}
                <div style={{ borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', margin: '0.5rem 0', flexGrow: 1 }}>
                  {[
                    ['1. Full Name of Applicant', form.name || '___________________'],
                    ['2. Address for Correspondence', form.address || '___________________'],
                    ['3. Contact Number', form.phone || '___________________'],
                    ['4. Email Address', form.email || 'N/A'],
                    ['5. Citizenship Status', `${form.citizenship}`],
                    ['6. Time Period of Info', form.period || 'Not applicable'],
                    ['7. Language Preferred', form.language],
                    ['8. Details of Information', form.specificInfo || '___________________'],
                    ['9. Application Fee Details', form.isBpl 
                      ? `BPL (Exempt). Card No: ${form.bplCardNo || '___'}, Year: ${form.bplYear || '___'}`
                      : `Paid ₹10 via ${form.feePaymentMethod}. Receipt No: ${form.feeReceiptNo || '___'}, Date: ${form.feeDate || '___'}`
                    ]
                  ].map(([label, val], idx) => (
                    <div key={idx} style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', padding: '0.35rem 0', minHeight: '1.5rem' }}>
                      <div style={{ width: '40%', fontWeight: 'bold', borderRight: '1px solid #f1f5f9', paddingRight: '0.5rem' }}>{label}</div>
                      <div style={{ width: '60%', paddingLeft: '0.5rem', wordBreak: 'break-word', color: val.includes('___') || val.includes('_____') ? '#94a3b8' : 'inherit' }}>{val}</div>
                    </div>
                  ))}
                </div>

                {/* Footer Declaration */}
                <div style={{ marginTop: '0.75rem' }}>
                  <span style={{ fontWeight: 'bold' }}>Declaration:</span> I state that I am a citizen of India and this request is made in good faith for public transparency.
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem', alignItems: 'flex-end' }}>
                  <div>
                    <div>Place: {form.place || '_____________'}</div>
                    <div style={{ marginTop: '0.25rem' }}>Date: {new Date().toLocaleDateString('en-IN')}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 'bold' }}>Signature of the Applicant</div>
                    <div style={{ marginTop: '1rem', color: '#94a3b8' }}>________________________</div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
