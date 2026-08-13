import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLang } from '../context/LanguageContext';
import { Scale, Mail, Phone, Lock, Eye, EyeOff, User, Building2, Chrome, Zap } from 'lucide-react';

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('citizen');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', barId: '', regNo: '', employeeId: '' });
  const [showPass, setShowPass] = useState(false);
  const [loginMode, setLoginMode] = useState('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register, loginWithGoogle, switchDemoUser } = useAuth();
  const { theme } = useTheme();
  const { t } = useLang();
  const navigate = useNavigate();
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Theme-aware background
  const authBg = theme === 'dark'
    ? 'linear-gradient(160deg, #06091a 0%, #0d0820 30%, #200800 60%, #081400 100%)'
    : 'linear-gradient(160deg, #FF9933 0%, #fff8f0 35%, #ffffff 55%, #e8f5e8 80%, #138808 100%)';

  const roles = [
    { id: 'citizen',       label: t('citizen'),      icon: User,      desc: t('citizenDesc'),       color: '#FF9933', badge: t('mostPopular') || 'Popular' },
    { id: 'lawyer',        label: t('lawyer'),       icon: Scale,     desc: t('lawyerDesc'),        color: '#7c3aed', badge: null },
    { id: 'law_firm',      label: t('lawFirm'),      icon: Building2, desc: t('lawFirmDesc'),       color: '#000080', badge: null },
    { id: 'court_officer', label: t('courtOfficer'), icon: Scale,     desc: t('courtOfficerDesc'),  color: '#d97706', badge: null },
  ];

  const DEMO_LABELS = {
    citizen:       t('citizen') + ' Demo',
    lawyer:        t('lawyer') + ' Demo',
    law_firm:      t('lawFirm') + ' Demo',
    court_officer: t('courtOfficer') + ' Demo',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let res;
      if (mode === 'login') {
        res = await login(loginMode === 'email' ? form.email : form.phone, form.password, role);
      } else {
        res = await register({ ...form, role });
      }
      if (res && res.success) {
        navigate('/dashboard');
      } else {
        setError(res?.error || 'Authentication failed.');
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async (r) => {
    setLoading(true);
    setError('');
    try {
      await switchDemoUser(r);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError('Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  const selectedRole = roles.find(r => r.id === role);

  // Dynamic Theme Colors
  const textColor = theme === 'dark' ? 'white' : '#1a1a1a';
  const subtextColor = theme === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.65)';
  const labelColor = theme === 'dark' ? 'rgba(255,255,255,0.85)' : '#333';
  const cardBg = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.82)';
  const cardBorder = theme === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
  const inputBg = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)';
  const inputBorder = theme === 'dark' ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.15)';
  const inputColor = theme === 'dark' ? 'white' : '#1a1a1a';
  const iconColor = theme === 'dark' ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)';
  const demoTipsBg = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.035)';
  const demoTipsColor = theme === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.68)';

  return (
    <div style={{
      minHeight: '100vh',
      background: authBg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1rem', paddingTop: '5.5rem',
    }}>
      <div style={{ width: '100%', maxWidth: 560 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: 64, height: 64, background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.6)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '2rem', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.3)' }}>⚖️</div>
          <h2 style={{ color: textColor, fontSize: '1.75rem', fontWeight: 800 }}>{t('appName')}</h2>
          <p style={{ color: subtextColor, marginTop: '0.25rem' }}>न्यायसेतु — {t('tagline')}</p>
        </div>

        {/* Quick Demo Buttons */}
        <div style={{ background: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.7)', borderRadius: '1rem', padding: '1rem', marginBottom: '1.5rem', backdropFilter: 'blur(10px)', border: `1px solid ${cardBorder}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Zap size={14} color="#fcd34d" />
            <span style={{ color: textColor, fontSize: '0.8rem', fontWeight: 700 }}>QUICK DEMO — One-Click Login</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            {roles.map(r => (
              <button key={r.id} id={`demo-${r.id}`}
                onClick={() => handleDemo(r.id)}
                style={{ padding: '0.625rem', borderRadius: '0.625rem', border: `1px solid ${r.color}60`, background: theme === 'dark' ? `${r.color}20` : `${r.color}12`, cursor: 'pointer', fontFamily: 'var(--font-sans)', color: theme === 'dark' ? 'white' : r.color, fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background = theme === 'dark' ? `${r.color}40` : `${r.color}20`; }}
                onMouseLeave={e => { e.currentTarget.style.background = theme === 'dark' ? `${r.color}20` : `${r.color}12`; }}>
                <r.icon size={14} />
                {DEMO_LABELS[r.id]}
              </button>
            ))}
          </div>
        </div>

        <div style={{ background: cardBg, backdropFilter: 'blur(20px)', borderRadius: 'var(--radius-xl)', padding: '2rem', border: `1px solid ${cardBorder}` }}>
          {/* Mode Tabs */}
          <div className="tabs" style={{ borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)', marginBottom: '1.5rem' }}>
            {[['login', t('signIn')], ['register', t('register')]].map(([m, label]) => (
              <button key={m} id={`auth-tab-${m}`} className={`tab ${mode === m ? 'active' : ''}`}
                style={{ color: mode === m ? textColor : (theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'), borderBottomColor: mode === m ? (theme === 'dark' ? 'white' : '#FF9933') : 'transparent' }}
                onClick={() => setMode(m)}>{label}</button>
            ))}
          </div>

          {/* Role Selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: labelColor, marginBottom: '0.625rem', display: 'block' }}>{t('selectRole')}:</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {roles.map(r => (
                <button key={r.id} id={`role-${r.id}`}
                  onClick={() => setRole(r.id)}
                  style={{
                    padding: '0.75rem', borderRadius: '0.75rem', textAlign: 'left',
                    border: `2px solid ${role === r.id ? r.color : (theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)')}`,
                    background: role === r.id ? `${r.color}25` : (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'),
                    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'var(--font-sans)',
                    position: 'relative', overflow: 'hidden',
                  }}>
                  {r.badge && (
                    <span style={{ position: 'absolute', top: 4, right: 4, fontSize: '0.55rem', background: r.color, color: 'white', padding: '0.1rem 0.4rem', borderRadius: '0.3rem', fontWeight: 700 }}>{r.badge}</span>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <r.icon size={14} color={role === r.id ? r.color : (theme === 'dark' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)')} />
                    <span style={{ color: textColor, fontWeight: 700, fontSize: '0.85rem' }}>{r.label}</span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: theme === 'dark' ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.65)', lineHeight: 1.4 }}>{r.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Google Button */}
          <button id="auth-google-btn" type="button" className="btn w-full mb-4" 
            onClick={async () => {
              setLoading(true);
              setError('');
              try {
                const res = await loginWithGoogle(role);
                if (res && res.success) {
                  navigate('/dashboard');
                } else {
                  setError(res?.error || 'Google login failed.');
                }
              } catch (err) {
                setError(err.message || 'Google login failed.');
              } finally {
                setLoading(false);
              }
            }}
            style={{ background: 'rgba(255,255,255,0.9)', color: '#374151', borderRadius: '0.75rem', justifyContent: 'center', fontWeight: 700, border: '1px solid rgba(0,0,0,0.12)' }}>
            <Chrome size={18} /> {t('loginWithGoogle')} as {selectedRole?.label}
          </button>
          <div style={{ textAlign: 'center', color: theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.45)', fontSize: '0.8rem', marginBottom: '1rem' }}>— {t('orContinueWith')} email —</div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {error && (
              <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.75rem', borderRadius: '0.5rem', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label" style={{ color: labelColor }}>{t('fullName')}</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor }} />
                  <input id="auth-name" className="form-input" style={{ paddingLeft: '2.5rem', background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder={role === 'law_firm' ? 'Law Firm Name' : role === 'court_officer' ? 'Full Name (as per ID)' : 'Full Name'}
                    value={form.name} onChange={e => upd('name', e.target.value)} required />
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {[['email', t('email'), Mail], ['phone', t('phone'), Phone]].map(([m, label, Icon]) => (
                  <button type="button" key={m} id={`login-mode-${m}`} onClick={() => setLoginMode(m)}
                    style={{ flex: 1, padding: '0.4rem', borderRadius: '0.5rem', border: `1px solid ${loginMode === m ? (theme === 'dark' ? 'rgba(255,255,255,0.7)' : '#FF9933') : 'rgba(0,0,0,0.15)'}`, background: loginMode === m ? (theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(255,153,51,0.1)') : 'transparent', color: textColor, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.375rem', justifyContent: 'center' }}>
                    <Icon size={13} /> {label}
                  </button>
                ))}
              </div>
            )}

            {(mode === 'register' || loginMode === 'email') && (
              <div className="form-group">
                <label className="form-label" style={{ color: labelColor }}>{t('email')}</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor }} />
                  <input id="auth-email" type="email" className="form-input" style={{ paddingLeft: '2.5rem', background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder="you@example.com" value={form.email} onChange={e => upd('email', e.target.value)} />
                </div>
              </div>
            )}

            {loginMode === 'phone' && mode === 'login' && (
              <div className="form-group">
                <label className="form-label" style={{ color: labelColor }}>{t('phone')}</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor }} />
                  <input id="auth-phone" type="tel" className="form-input" style={{ paddingLeft: '2.5rem', background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder="+91 98765 43210" value={form.phone} onChange={e => upd('phone', e.target.value)} />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label" style={{ color: labelColor }}>{t('phone')}</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor }} />
                  <input id="auth-phone-reg" type="tel" className="form-input" style={{ paddingLeft: '2.5rem', background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder="+91 98765 43210" value={form.phone} onChange={e => upd('phone', e.target.value)} />
                </div>
              </div>
            )}

            {/* Extra fields for Lawyer registration */}
            {mode === 'register' && role === 'lawyer' && (
              <div className="form-group">
                <label className="form-label" style={{ color: labelColor }}>Bar Council Enrollment ID</label>
                <div style={{ position: 'relative' }}>
                  <Scale size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor }} />
                  <input id="auth-barid" className="form-input" style={{ paddingLeft: '2.5rem', background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder="e.g. MH/BAR/2020/1234" value={form.barId || ''} onChange={e => upd('barId', e.target.value)} />
                </div>
              </div>
            )}

            {mode === 'register' && role === 'law_firm' && (
              <div className="form-group">
                <label className="form-label" style={{ color: labelColor }}>Firm Registration Number</label>
                <input id="auth-regno" className="form-input" style={{ background: inputBg, borderColor: inputBorder, color: inputColor }}
                  placeholder="e.g. MAHA/BAR/2015/1234" value={form.regNo || ''} onChange={e => upd('regNo', e.target.value)} />
              </div>
            )}

            {mode === 'register' && role === 'court_officer' && (
              <>
                <div className="form-group">
                  <label className="form-label" style={{ color: labelColor }}>Government Employee ID</label>
                  <input id="auth-empid" className="form-input" style={{ background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder="Official employee ID" value={form.employeeId || ''} onChange={e => upd('employeeId', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ color: labelColor }}>Court Name</label>
                  <input id="auth-courtname" className="form-input" style={{ background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder="e.g. Sessions Court, Pune" value={form.courtName || ''} onChange={e => upd('courtName', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ color: labelColor }}>Court Number / Section</label>
                  <input id="auth-courtno" className="form-input" style={{ background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder="e.g. Court No. 7" value={form.courtNo || ''} onChange={e => upd('courtNo', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ color: labelColor }}>District / City</label>
                  <input id="auth-district" className="form-input" style={{ background: inputBg, borderColor: inputBorder, color: inputColor }}
                    placeholder="e.g. Pune" value={form.district || ''} onChange={e => upd('district', e.target.value)} required />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" style={{ color: labelColor }}>{t('password')}</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: iconColor }} />
                <input id="auth-password" type={showPass ? 'text' : 'password'} className="form-input"
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem', background: inputBg, borderColor: inputBorder, color: inputColor }}
                  placeholder="••••••••" value={form.password} onChange={e => upd('password', e.target.value)} required />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: iconColor }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button id="auth-submit-btn" type="submit" className="btn btn-primary btn-lg w-full"
              style={{ justifyContent: 'center', marginTop: '0.5rem', background: selectedRole ? selectedRole.color : '#FF9933', color: 'white', fontWeight: 800, opacity: loading ? 0.7 : 1 }}
              disabled={loading}>
              {loading ? <><div className="spinner" /> {t('processing')}</> : mode === 'login' ? `${t('signIn')} as ${selectedRole?.label}` : `${t('register')} ${selectedRole?.label}`}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1rem', padding: '0.875rem', background: demoTipsBg, borderRadius: '0.75rem', fontSize: '0.78rem', color: demoTipsColor, lineHeight: 1.6 }}>
            💡 <strong>Demo Tips:</strong><br />
            Citizen: <code>arjun.sharma@gmail.com</code><br />
            Lawyer: <code>rahul.k@lawyersdelhi.com</code><br />
            Firm: <code>admin@mehtaassociates.in</code><br />
            Court: <code>registrar.pune@maharashtra.gov.in</code><br />
            <em>(Any password works in demo)</em>
          </div>
        </div>

        <Link to="/" style={{ display: 'block', textAlign: 'center', marginTop: '1.5rem', color: theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)', fontSize: '0.875rem', fontWeight: 600 }}>← {t('home')}</Link>
      </div>
    </div>
  );
}

