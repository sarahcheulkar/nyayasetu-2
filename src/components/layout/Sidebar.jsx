import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLang } from '../../context/LanguageContext';
import {
  Home, LayoutDashboard, ShieldCheck, Search, BookOpen, Briefcase,
  Gavel, Brain, Eye, Clock, Calculator,
  Newspaper, Scale, FileText, Lock, Users, Rss, PlaySquare,
  Map, BookMarked, MapPin, FileSignature, AlertCircle, Star,
  Building2, DollarSign, Calendar, CheckSquare, BarChart2,
  List, UserCheck, Archive, TrendingUp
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
      { to: '/outcome-predictor',  label: 'Outcome Predictor',  icon: Brain },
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
      { to: '/dashboard', label: 'My Cases',     icon: Briefcase },
      { to: '/dashboard', label: 'My Clients',   icon: Users },
      { to: '/dashboard', label: 'Calendar',     icon: Calendar },
      { to: '/dashboard', label: 'Time & Fees',  icon: DollarSign },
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
      { to: '/dashboard', label: 'Case Portfolio', icon: Briefcase },
      { to: '/dashboard', label: 'Client Base',    icon: Users },
      { to: '/dashboard', label: 'Team',           icon: UserCheck },
      { to: '/dashboard', label: 'Billing',        icon: DollarSign },
      { to: '/dashboard', label: 'Documents',      icon: Archive },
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
      { to: '/dashboard', label: 'Cause List',    icon: List },
      { to: '/dashboard', label: 'Case Registry', icon: Archive },
      { to: '/dashboard', label: 'Record Orders', icon: FileText },
      { to: '/dashboard', label: 'Statistics',    icon: BarChart2 },
      { to: '/dashboard', label: 'Scheduling',    icon: Calendar },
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
  citizen:       'var(--teal-600)',
  lawyer:        '#7c3aed',
  law_firm:      '#1d4ed8',
  court_officer: '#b45309',
};

const roleLabels = {
  citizen:       '👤 Citizen',
  lawyer:        '⚖️ Advocate',
  law_firm:      '🏢 Law Firm',
  court_officer: '🏛️ Court Officer',
};

export default function Sidebar({ open }) {
  const { t } = useLang();
  const { user } = useAuth();
  const role = user?.role || 'citizen';
  const groups = navByRole[role] || navByRole.citizen;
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
            <div style={{ fontSize: '0.65rem', color: accentColor, fontWeight: 600 }}>{roleLabels[role]}</div>
          </div>
        </div>
      )}

      {groups.map(group => (
        <div key={group.label}>
          <div className="sidebar-section">
            <span className="sidebar-section-label">{group.label}</span>
          </div>
          {group.items.map(({ to, label, icon: Icon, exact, badge }) => (
            <NavLink
              key={`${to}-${label}`}
              to={to}
              end={exact}
              id={`nav-${label.replace(/\s/g, '-').toLowerCase()}`}
              className={({ isActive }) => `nav-item ${isActive && exact ? 'active' : isActive && !exact && to !== '/' ? 'active' : ''}`}
              style={({ isActive }) => isActive && to !== '/' ? { '--nav-accent': accentColor } : {}}
            >
              <Icon className="nav-item-icon" size={17} />
              <span style={{ flex: 1, fontSize: '0.875rem' }}>{label}</span>
              {badge && (
                <span className="badge badge-danger" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem' }}>{badge}</span>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </aside>
  );
}
