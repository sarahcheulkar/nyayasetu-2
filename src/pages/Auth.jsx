import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { demoCredentials } from '../data/users';
import { Scale, Mail, Phone, Lock, Eye, EyeOff, User, Briefcase, Gavel, Building2, Chrome, Zap } from 'lucide-react';

const roles = [
  { id: 'citizen',      label: 'Citizen',       icon: User,      desc: 'Know your rights, track cases, file FIR',                 color: '#0d9488', badge: 'Most Popular' },
  { id: 'lawyer',       label: 'Advocate',      icon: Scale,     desc: 'Manage clients, cases, hearings, fees',                   color: '#7c3aed', badge: null },
  { id: 'law_firm',     label: 'Law Firm',      icon: Building2, desc: 'Full firm management: team, billing, analytics',          color: '#1d4ed8', badge: null },
  { id: 'court_officer',label: 'Court Officer', icon: Gavel,     desc: 'Cause list, registry, hearings, orders',                  color: '#b45309', badge: null },
];

const DEMO_LABELS = {
  citizen:       'Citizen Demo',
  lawyer:        'Advocate Demo',
  law_firm:      'Law Firm Demo',
  court_officer: 'Court Demo',
};

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('citizen');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loginMode, setLoginMode] = useState('email');
  const [loading, setLoading] = useState(false);
  const { login, register, loginWithGoogle, switchDemoUser } = useAuth();
  const navigate = useNavigate();
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      if (mode === 'login') {
        login(loginMode === 'email' ? form.email : form.phone, form.password, role);
      } else {
        register({ ...form, role });
      }
      setLoading(false);
      navigate('/dashboard');
    }, 800);
  };

  const handleDemo = (r) => {
    setLoading(true);
    setTimeout(() => { switchDemoUser(r); setLoading(false); navigate('/dashboard'); }, 600);
  };

  const selectedRole = roles.find(r => r.id === role);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #042f2e 0%, #0f766e 40%, #1d4ed8 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1rem', paddingTop: '5rem'
    }}>
      <div style={{ width: '100%', maxWidth: 560 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 64, height: 64, background: 'rgba(255,255,255,0.15)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '2rem', backdropFilter: 'blur(10px)' }}>⚖️</div>
          <h2 style={{ color: 'white', fontSize: '1.75rem', fontWeight: 800 }}>NyayaSetu</h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: '0.25rem' }}>न्यायसेतु — Bridge to Justice</p>
        </div>

        {/* Quick Demo Buttons */}
        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '1rem', padding: '1rem', marginBottom: '1.5rem', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Zap size={14} color="#fcd34d" />
            <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.8rem', fontWeight: 600 }}>QUICK DEMO — One-Click Login</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            {roles.map(r => (
              <button key={r.id} id={`demo-${r.id}`}
                onClick={() => handleDemo(r.id)}
                style={{ padding: '0.625rem', borderRadius: '0.625rem', border: `1px solid ${r.color}60`, background: `${r.color}20`, cursor: 'pointer', fontFamily: 'var(--font-sans)', color: 'white', fontSize: '0.78rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = `${r.color}40`; }}
                onMouseLeave={e => { e.currentTarget.style.background = `${r.color}20`; }}>
                <r.icon size={14} />
                {DEMO_LABELS[r.id]}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '2rem', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>
          {/* Mode Tabs */}
          <div className="tabs" style={{ borderBottomColor: 'rgba(255,255,255,0.2)', marginBottom: '1.5rem' }}>
            {[['login', 'Sign In'], ['register', 'Create Account']].map(([m, label]) => (
              <button key={m} id={`auth-tab-${m}`} className={`tab ${mode === m ? 'active' : ''}`}
                style={{ color: mode === m ? 'white' : 'rgba(255,255,255,0.5)', borderBottomColor: mode === m ? 'white' : 'transparent' }}
                onClick={() => setMode(m)}>{label}</button>
            ))}
          </div>

          {/* Role Selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'rgba(255,255,255,0.85)', marginBottom: '0.625rem', display: 'block' }}>I am a:</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {roles.map(r => (
                <button key={r.id} id={`role-${r.id}`}
                  onClick={() => setRole(r.id)}
                  style={{
                    padding: '0.75rem', borderRadius: '0.75rem', textAlign: 'left',
                    border: `2px solid ${role === r.id ? r.color : 'rgba(255,255,255,0.15)'}`,
                    background: role === r.id ? `${r.color}30` : 'rgba(255,255,255,0.05)',
                    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'var(--font-sans)',
                    position: 'relative', overflow: 'hidden',
                  }}>
                  {r.badge && (
                    <span style={{ position: 'absolute', top: 4, right: 4, fontSize: '0.55rem', background: r.color, color: 'white', padding: '0.1rem 0.4rem', borderRadius: '0.3rem', fontWeight: 700 }}>{r.badge}</span>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <r.icon size={14} color={role === r.id ? r.color : 'rgba(255,255,255,0.5)'} />
                    <span style={{ color: 'white', fontWeight: 700, fontSize: '0.85rem' }}>{r.label}</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.4 }}>{r.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Google Button */}
          <button id="auth-google-btn" className="btn w-full mb-4" onClick={() => { loginWithGoogle(role); navigate('/dashboard'); }}
            style={{ background: 'rgba(255,255,255,0.9)', color: '#374151', borderRadius: '0.75rem', justifyContent: 'center', fontWeight: 700 }}>
            <Chrome size={18} /> Continue with Google as {selectedRole?.label}
          </button>
          <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginBottom: '1rem' }}>— or sign in with email —</div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                  <input id="auth-name" className="form-input" style={{ paddingLeft: '2.5rem', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                    placeholder={role === 'law_firm' ? 'Law Firm Name' : role === 'court_officer' ? 'Full Name (as per ID)' : 'Full Name'}
                    value={form.name} onChange={e => upd('name', e.target.value)} required />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[['email', 'Email', Mail], ['phone', 'Mobile', Phone]].map(([m, label, Icon]) => (
                  <button type="button" key={m} id={`login-mode-${m}`} onClick={() => setLoginMode(m)}
                    style={{ flex: 1, padding: '0.4rem', borderRadius: '0.5rem', border: `1px solid ${loginMode === m ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.2)'}`, background: loginMode === m ? 'rgba(255,255,255,0.15)' : 'transparent', color: 'white', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.375rem', justifyContent: 'center' }}>
                    <Icon size={13} /> {label}
                  </button>
                ))}
              </div>
            )}

            {(mode === 'register' || loginMode === 'email') && (
              <div className="form-group">
                <label className="form-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                  <input id="auth-email" type="email" className="form-input" style={{ paddingLeft: '2.5rem', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                    placeholder="you@example.com" value={form.email} onChange={e => upd('email', e.target.value)} />
                </div>
              </div>
            )}

            {loginMode === 'phone' && mode === 'login' && (
              <div className="form-group">
                <label className="form-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Mobile Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                  <input id="auth-phone" type="tel" className="form-input" style={{ paddingLeft: '2.5rem', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                    placeholder="+91 98765 43210" value={form.phone} onChange={e => upd('phone', e.target.value)} />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Mobile Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                  <input id="auth-phone-reg" type="tel" className="form-input" style={{ paddingLeft: '2.5rem', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                    placeholder="+91 98765 43210" value={form.phone} onChange={e => upd('phone', e.target.value)} />
                </div>
              </div>
            )}

            {/* Extra fields for Lawyer registration */}
            {mode === 'register' && role === 'lawyer' && (
              <div className="form-group">
                <label className="form-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Bar Council Enrollment ID</label>
                <div style={{ position: 'relative' }}>
                  <Scale size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                  <input id="auth-barid" className="form-input" style={{ paddingLeft: '2.5rem', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                    placeholder="e.g. MH/BAR/2020/1234" value={form.barId || ''} onChange={e => upd('barId', e.target.value)} />
                </div>
              </div>
            )}

            {mode === 'register' && role === 'law_firm' && (
              <div className="form-group">
                <label className="form-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Firm Registration Number</label>
                <input id="auth-regno" className="form-input" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                  placeholder="e.g. MAHA/BAR/2015/1234" value={form.regNo || ''} onChange={e => upd('regNo', e.target.value)} />
              </div>
            )}

            {mode === 'register' && role === 'court_officer' && (
              <div className="form-group">
                <label className="form-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Government Employee ID</label>
                <input id="auth-empid" className="form-input" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                  placeholder="Official employee ID" value={form.employeeId || ''} onChange={e => upd('employeeId', e.target.value)} />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" style={{ color: 'rgba(255,255,255,0.9)' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                <input id="auth-password" type={showPass ? 'text' : 'password'} className="form-input"
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}
                  placeholder="••••••••" value={form.password} onChange={e => upd('password', e.target.value)} required />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.5)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button id="auth-submit-btn" type="submit" className="btn btn-primary btn-lg w-full"
              style={{ justifyContent: 'center', marginTop: '0.5rem', background: selectedRole ? selectedRole.color : 'white', color: 'white', fontWeight: 800, opacity: loading ? 0.7 : 1 }}
              disabled={loading}>
              {loading ? <><div className="spinner" /> Processing...</> : mode === 'login' ? `Sign In as ${selectedRole?.label}` : `Create ${selectedRole?.label} Account`}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1rem', padding: '0.875rem', background: 'rgba(255,255,255,0.08)', borderRadius: '0.75rem', fontSize: '0.78rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
            💡 <strong>Demo Tips:</strong><br />
            Citizen: <code>arjun.sharma@gmail.com</code><br />
            Lawyer: <code>rahul.k@lawyersdelhi.com</code><br />
            Firm: <code>admin@mehtaassociates.in</code><br />
            Court: <code>registrar.pune@maharashtra.gov.in</code><br />
            <em>(Any password works in demo)</em>
          </div>
        </div>

        <Link to="/" style={{ display: 'block', textAlign: 'center', marginTop: '1.5rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>← Back to Home</Link>
      </div>
    </div>
  );
}
