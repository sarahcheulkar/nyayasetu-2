import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useGlobalState } from '../../context/GlobalStateContext';
import {
  Home, LayoutDashboard, ShieldCheck, Search, BookOpen, Briefcase,
  Gavel, Brain, Eye, Clock, Calculator,
  Newspaper, Scale, FileText, Lock, Users, Rss, PlaySquare,
  Map, BookMarked, MapPin, FileSignature, AlertCircle, Star,
  Building2, DollarSign, Calendar, CheckSquare, BarChart2,
  List, UserCheck, Archive, TrendingUp, Sun, Moon, Globe
} from 'lucide-react';


// Navigation per role
const navByRole = {
  citizen: [
    { label: 'Overview', items: [
      { to: '/',          label: 'Home',              icon: Home, exact: true },
      { to: '/dashboard', label: 'My Dashboard',      icon: LayoutDashboard },
    ]},
    { label: 'AI Tools', items: [
      { to: '/situation',          label: 'Situation Analyzer', icon: ShieldCheck },
      { to: '/outcome-predictor',  label: 'Decision Support System',  icon: Brain },
      { to: '/contract-analyzer',  label: 'Contract Analyzer',  icon: FileSignature },
      { to: '/scenarios',          label: 'Legal Scenarios',    icon: PlaySquare },
    ]},
    { label: 'Law Database', items: [
      { to: '/law-search',  label: 'Law Search',       icon: Search },
      { to: '/ipc-bns',     label: 'IPC / BNS',        icon: BookOpen },
      { to: '/case-reference', label: 'Landmark Cases', icon: BookMarked },
      { to: '/eli5',        label: 'ELI5 Mode 👶',     icon: Star },
    ]},
    { label: 'Services', items: [
      { to: '/smart-fir',      label: 'Smart FIR',      icon: FileText },
      { to: '/evidence-locker',label: 'Evidence Locker', icon: Lock },
      { to: '/lawyer-connect', label: 'Find Lawyer',    icon: Users },
      { to: '/rti-generator',  label: 'RTI Generator',  icon: FileSignature },
      { to: '/cyber-crime',    label: 'Cyber Crime',    icon: AlertCircle },
    ]},
    { label: 'Awareness', items: [
      { to: '/court-updates',  label: 'Court Updates', icon: Newspaper, badge: 'LIVE' },
      { to: '/legal-feed',     label: 'Legal Feed',    icon: Rss },
      { to: '/gov-procedures', label: 'Gov Procedures', icon: Map },
      { to: '/location-law',   label: 'State Laws',    icon: MapPin },
      { to: '/cases',          label: 'Case Tracker',  icon: Briefcase },
    ]},
    { label: '⚡ USP Features', items: [
      { to: '/court-simulator',  label: 'AI Court Simulator', icon: Gavel,      badge: '🆕' },
      { to: '/legal-dna',        label: 'Legal DNA Profiler', icon: Brain,      badge: '🆕' },
      { to: '/witness-analyzer', label: 'Witness Analyzer',   icon: Eye,        badge: '🆕' },
      { to: '/deadline-calc',    label: 'Deadline Calculator',icon: Clock,      badge: '🆕' },
      { to: '/court-fee-calc',   label: 'Court Fee Calc',     icon: Calculator, badge: '🆕' },
    ]},
  ],

  lawyer: [
    { label: 'Overview', items: [
      { to: '/',          label: 'Home',         icon: Home, exact: true },
      { to: '/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    ]},
    { label: 'Practice', items: [
      { to: '/lawyer-cases',   label: 'My Cases',     icon: Briefcase },
      { to: '/lawyer-clients', label: 'My Clients',   icon: Users },
      { to: '/lawyer-calendar',label: 'Calendar',     icon: Calendar },
      { to: '/time-and-fees',  label: 'Time & Fees',  icon: DollarSign },
    ]},
    { label: 'Research', items: [
      { to: '/law-search',        label: 'Law Search',      icon: Search },
      { to: '/ipc-bns',           label: 'IPC / BNS',       icon: BookOpen },
      { to: '/outcome-predictor', label: 'Case Predictor',  icon: Brain },
      { to: '/judge-analyzer',    label: 'Judge Analyzer',  icon: Gavel },
      { to: '/case-reference',    label: 'Landmark Cases',  icon: BookMarked },
      { to: '/contract-analyzer', label: 'Contract Check',  icon: FileSignature },
    ]},
    { label: 'Tools', items: [
      { to: '/smart-fir',      label: 'FIR Drafting',   icon: FileText },
      { to: '/rti-generator',  label: 'RTI Generator',  icon: FileSignature },
      { to: '/court-updates',  label: 'Court Updates',  icon: Newspaper, badge: 'LIVE' },
    ]},
  ],

  law_firm: [
    { label: 'Overview', items: [
      { to: '/',          label: 'Home',         icon: Home, exact: true },
      { to: '/dashboard', label: 'Firm Hub',     icon: Building2 },
    ]},
    { label: 'Firm Management', items: [
      { to: '/lawyer-cases',   label: 'Case Portfolio', icon: Briefcase },
      { to: '/lawyer-clients', label: 'Client Base',    icon: Users },
      { to: '/firm-team',      label: 'Team',           icon: UserCheck },
      { to: '/time-and-fees',  label: 'Billing',        icon: DollarSign },
      { to: '/evidence-locker',label: 'Documents',      icon: Archive },
    ]},
    { label: 'Analytics', items: [
      { to: '/judge-analyzer',    label: 'Judge Analytics', icon: BarChart2 },
      { to: '/outcome-predictor', label: 'Case Predictor',  icon: Brain },
    ]},
    { label: 'Legal Tools', items: [
      { to: '/law-search',        label: 'Law Search',     icon: Search },
      { to: '/ipc-bns',           label: 'IPC / BNS',      icon: BookOpen },
      { to: '/contract-analyzer', label: 'Contract Check', icon: FileSignature },
      { to: '/court-updates',     label: 'Court Updates',  icon: Newspaper, badge: 'LIVE' },
      { to: '/smart-fir',         label: 'FIR Drafting',   icon: FileText },
    ]},
  ],

  court_officer: [
    { label: 'Overview', items: [
      { to: '/',          label: 'Home',          icon: Home, exact: true },
      { to: '/dashboard', label: 'Court Console', icon: Gavel },
    ]},
    { label: 'Court Functions', items: [
      { to: '/dashboard?tab=Cause List', label: 'Cause List',    icon: List },
      { to: '/dashboard?tab=Case Registry', label: 'Case Registry', icon: Archive },
      { to: '/dashboard?tab=Record Order', label: 'Record Orders', icon: FileText },
      { to: '/dashboard?tab=Statistics', label: 'Statistics',    icon: BarChart2 },
      { to: '/dashboard?tab=Scheduling', label: 'Scheduling',    icon: Calendar },
    ]},
    { label: 'Legal Reference', items: [
      { to: '/law-search',      label: 'Law Search',     icon: Search },
      { to: '/ipc-bns',         label: 'IPC / BNS',      icon: BookOpen },
      { to: '/case-reference',  label: 'Landmark Cases', icon: BookMarked },
      { to: '/judge-analyzer',  label: 'Judge Analytics', icon: TrendingUp },
    ]},
    { label: 'Updates', items: [
      { to: '/court-updates', label: 'SC/HC Updates', icon: Newspaper, badge: 'LIVE' },
      { to: '/legal-feed',    label: 'Legal News',    icon: Rss },
    ]},
  ],
};

const roleColors = {
  citizen:       '#FF9933',   /* Saffron — for the people */
  lawyer:        '#000080',   /* Navy Blue — authority & law */
  law_firm:      '#138808',   /* India Green — justice & growth */
  court_officer: '#c4680a',   /* Deep Saffron — judicial power */
};

const groupKeys = {
  'Overview': 'overview',
  'AI Tools': 'aiTools',
  'Law Database': 'lawDatabase',
  'Services': 'services',
  'Awareness': 'awareness',
  '⚡ USP Features': 'uspFeatures',
  'Practice': 'practice',
  'Research': 'research',
  'Tools': 'tools',
  'Firm Management': 'firmManagement',
  'Analytics': 'analytics',
  'Legal Tools': 'legalTools',
  'Court Functions': 'courtFunctions',
  'Legal Reference': 'legalReference',
  'Updates': 'updates',
};

const itemKeys = {
  'Home': 'home',
  'My Dashboard': 'myDashboard',
  'Situation Analyzer': 'situationAnalyzer',
  'Decision Support System': 'outcomePredictor',
  'Contract Analyzer': 'contractAnalyzer',
  'Legal Scenarios': 'scenarios',
  'Law Search': 'lawSearch',
  'IPC / BNS': 'ipcBns',
  'Landmark Cases': 'caseReference',
  'ELI5 Mode 👶': 'eli5',
  'Smart FIR': 'smartFir',
  'Evidence Locker': 'evidenceLocker',
  'Find Lawyer': 'lawyerConnect',
  'RTI Generator': 'rtiGenerator',
  'Cyber Crime': 'cyberCrime',
  'Court Updates': 'courtUpdates',
  'Legal Feed': 'legalFeed',
  'Gov Procedures': 'govProcedures',
  'State Laws': 'locationLaw',
  'Case Tracker': 'caseTracker',
  'AI Court Simulator': 'courtSimulator',
  'Legal DNA Profiler': 'legalDna',
  'Witness Analyzer': 'witnessAnalyzer',
  'Deadline Calculator': 'deadlineCalc',
  'Court Fee Calc': 'courtFeeCalc',
  'My Cases': 'myCases',
  'My Clients': 'myClients',
  'Calendar': 'calendar',
  'Time & Fees': 'timeAndFees',
  'Case Predictor': 'outcomePredictor',
  'Judge Analyzer': 'judgeAnalyzer',
  'Contract Check': 'contractAnalyzer',
  'FIR Drafting': 'smartFir',
  'Firm Hub': 'firmHub',
  'Case Portfolio': 'casePortfolio',
  'Client Base': 'clientBase',
  'Team': 'team',
  'Billing': 'billing',
  'Documents': 'documents',
  'Judge Analytics': 'judgeAnalyzer',
  'Court Console': 'courtConsole',
  'Cause List': 'causeList',
  'Case Registry': 'caseRegistry',
  'Record Orders': 'recordOrders',
  'Statistics': 'statistics',
  'Scheduling': 'scheduling',
  'Legal Reference': 'legalReference',
  'SC/HC Updates': 'courtUpdates',
  'Legal News': 'legalFeed',
};

const getRoleLabel = (role, t) => {
  const emojis = { citizen: '👤', lawyer: '⚖️', law_firm: '🏢', court_officer: '🏛️' };
  const keys = { citizen: 'citizen', lawyer: 'lawyer', law_firm: 'lawFirm', court_officer: 'courtOfficer' };
  return `${emojis[role] || ''} ${t(keys[role] || role)}`;
};

export default function Sidebar({ open, onClose }) {
  const { t, lang, setLang } = useLang();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { globalSettings } = useGlobalState();
  const role = user?.role || 'citizen';
  const groups = [...(navByRole[role] || navByRole.citizen)];
  if (user?.isAdmin) {
    groups.push({
      label: 'Administration', items: [
        { to: '/admin', label: 'Host Dashboard', icon: ShieldCheck }
      ]
    });
  }
  const accentColor = roleColors[role] || 'var(--teal-600)';

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`} id="main-sidebar">
      {/* Role badge in sidebar */}
      {user && (
        <div style={{ padding: '0.75rem', marginBottom: '0.5rem', background: `${accentColor}10`, borderRadius: '0.75rem', border: `1px solid ${accentColor}20`, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${accentColor}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 800, color: accentColor, flexShrink: 0 }}>
            {user.avatar}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 700, fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name?.split(' ')[0]}</div>
            <div style={{ fontSize: '0.65rem', color: accentColor, fontWeight: 600 }}>{getRoleLabel(role, t)}</div>
          </div>
        </div>
      )}

      {groups.map(group => (
        <div key={group.label}>
          <div className="sidebar-section">
            <span className="sidebar-section-label">{t(groupKeys[group.label] || group.label)}</span>
          </div>
          {group.items.map(({ to, label, icon: Icon, exact, badge }) => {
            // Check feature flags
            if (to === '/smart-fir' && globalSettings?.enableSmartFIR === false) return null;
            if (to === '/evidence-locker' && globalSettings?.enableEvidenceLocker === false) return null;
            if (to === '/lawyer-connect' && globalSettings?.enableLawyerConnect === false) return null;
            if (to === '/rti-generator' && globalSettings?.enableRTIGenerator === false) return null;
            if (to === '/cyber-crime' && globalSettings?.enableCyberCrime === false) return null;
            if (to === '/situation' && globalSettings?.enableSituationAnalyzer === false) return null;
            if (to === '/outcome-predictor' && globalSettings?.enableDecisionSupport === false) return null;
            if (to === '/contract-analyzer' && globalSettings?.enableContractAnalyzer === false) return null;

            return (
              <NavLink
                key={`${to}-${label}`}
                to={to}
                end={exact}
                id={`nav-${label.replace(/\s/g, '-').toLowerCase()}`}
                className={({ isActive }) => `nav-item ${isActive && exact ? 'active' : isActive && !exact && to !== '/' ? 'active' : ''}`}
                style={({ isActive }) => isActive && to !== '/' ? { '--nav-accent': accentColor } : {}}
                onClick={onClose}
              >
                <Icon className="nav-item-icon" size={17} />
                <span style={{ flex: 1, fontSize: '0.875rem' }}>{t(itemKeys[label] || label)}</span>
                {badge && (
                  <span className="badge badge-danger" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem' }}>{badge}</span>
                )}
              </NavLink>
            );
          })}
        </div>
      ))}

      {/* Mobile Settings Section (Visible only when sidebar is open, highly useful for mobile) */}
      <div className="sidebar-section" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
        <span className="sidebar-section-label">{t('settings') || 'Settings'}</span>
      </div>
      
      {/* Theme Toggle */}
      <button 
        className="nav-item" 
        onClick={toggleTheme} 
        aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        style={{ width: '100%', justifyContent: 'space-between' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {theme === 'dark' ? <Moon className="nav-item-icon" size={17} aria-hidden="true" /> : <Sun className="nav-item-icon" size={17} aria-hidden="true" />}
          <span style={{ fontSize: '0.875rem' }}>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
        </div>
        <div style={{ width: 36, height: 20, borderRadius: 10, background: theme === 'dark' ? 'var(--color-primary)' : 'var(--bg-card)', border: '1px solid var(--border-light)', position: 'relative', transition: 'all 0.3s' }}>
          <div style={{ position: 'absolute', top: 2, left: theme === 'dark' ? 18 : 2, width: 14, height: 14, borderRadius: '50%', background: theme === 'dark' ? '#fff' : 'var(--color-primary)', transition: 'all 0.3s' }} />
        </div>
      </button>

      {/* Language Switcher */}
      <div style={{ padding: '0.5rem', display: 'flex', gap: '0.25rem', marginTop: '0.25rem' }} role="group" aria-label="Language selection">
        {[['en', 'EN'], ['hi', 'HI'], ['mr', 'MR']].map(([code, label]) => (
          <button
            key={code}
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            aria-label={`Select ${label} language`}
            style={{
              flex: 1, padding: '0.35rem', borderRadius: '0.5rem', fontSize: '0.75rem', fontWeight: 600,
              background: lang === code ? 'var(--color-primary)' : 'var(--bg-card)',
              color: lang === code ? '#fff' : 'var(--text-secondary)',
              border: `1px solid ${lang === code ? 'var(--color-primary)' : 'var(--border-light)'}`
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div style={{ height: '80px' }} /> {/* Spacing for MobileBottomNav */}
    </aside>
  );
}
