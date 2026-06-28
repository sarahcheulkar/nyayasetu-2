import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { GlobalStateProvider } from './context/GlobalStateContext';
import { ActionProvider } from './context/ActionContext';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import MobileBottomNav from './components/layout/MobileBottomNav';
import ChatbotWidget from './components/ui/ChatbotWidget';
import PWAInstallPrompt from './components/ui/PWAInstallPrompt';
import UpdatePrompt from './components/ui/UpdatePrompt';
import GlobalModal from './components/GlobalModal';
import ToastProvider from './components/ToastProvider';
import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { ShieldAlert, LogOut } from 'lucide-react';

// Core Pages
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import SituationAnalyzer from './pages/SituationAnalyzer';
import LawSearch from './pages/LawSearch';
import IPCBNSExplorer from './pages/IPCBNSExplorer';
import CaseDashboard from './pages/CaseDashboard';
import CourtUpdates from './pages/CourtUpdates';
import JudgeAnalyzer from './pages/JudgeAnalyzer';
import OutcomePredictor from './pages/OutcomePredictor';
import SmartFIR from './pages/SmartFIR';
import EvidenceLocker from './pages/EvidenceLocker';
import LawyerConnect from './pages/LawyerConnect';
import LegalFeed from './pages/LegalFeed';
import Scenarios from './pages/Scenarios';
import GovProcedures from './pages/GovProcedures';
import CaseReference from './pages/CaseReference';
import ELI5Mode from './pages/ELI5Mode';
import LocationLaw from './pages/LocationLaw';
import ContractAnalyzer from './pages/ContractAnalyzer';
import RTIGenerator from './pages/RTIGenerator';
import CyberCrime from './pages/CyberCrime';

// 🚀 NEW USP Features
import CourtSimulator from './pages/CourtSimulator';
import LegalDNA from './pages/LegalDNA';
import WitnessAnalyzer from './pages/WitnessAnalyzer';
import LegalDeadlineCalc from './pages/LegalDeadlineCalc';
import CourtFeeCalc from './pages/CourtFeeCalc';
import AdminDashboard from './pages/AdminDashboard';
import ComingSoon from './pages/ComingSoon';

// Lawyer Practice Features
import LawyerCases from './pages/LawyerCases';
import LawyerClients from './pages/LawyerClients';
import LawyerCalendar from './pages/LawyerCalendar';
import TimeAndFees from './pages/TimeAndFees';
import FirmTeam from './pages/FirmTeam';

function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const isLanding = location.pathname === '/';
  const isAuth = location.pathname === '/auth';
  const isAdminRoute = location.pathname === '/admin';
  const noLayout = isLanding || isAuth || isAdminRoute;

  if (user?.status === 'pending_verification' && !isAdminRoute) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', padding: '2rem', textAlign: 'center' }}>
        <ShieldAlert size={64} color="var(--color-warning)" style={{ marginBottom: '1.5rem' }} />
        <h2>Account Pending Verification</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '400px', marginBottom: '2rem', lineHeight: 1.6 }}>
          Your account has been created successfully, but it is currently pending review by the NyayaSetu Administration. 
          You will gain full access to the platform once an admin verifies your identity.
        </p>
        <button className="btn btn-secondary" onClick={logout}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    );
  }

  if (noLayout) {
    return (
      <>
        <Navbar onMenuToggle={() => setSidebarOpen(o => !o)} sidebarOpen={sidebarOpen} />
        
        <div className="mobile-only-sidebar">
          {sidebarOpen && (
            <div 
              className="sidebar-backdrop" 
              onClick={() => setSidebarOpen(false)} 
            />
          )}
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </div>

        <main style={{ paddingTop: 'var(--navbar-height)' }}>{children}</main>
        <MobileBottomNav />
        <ChatbotWidget />
        <PWAInstallPrompt />
        <UpdatePrompt />
      </>
    );
  }

  return (
    <>
      <Navbar onMenuToggle={() => setSidebarOpen(o => !o)} sidebarOpen={sidebarOpen} />
      <div className="app-layout">
        <div className="app-sidebar">
          {sidebarOpen && (
            <div 
              className="sidebar-backdrop" 
              onClick={() => setSidebarOpen(false)} 
            />
          )}
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        </div>
        <main className="app-main">{children}</main>
      </div>
      <MobileBottomNav />
      <ChatbotWidget />
      <PWAInstallPrompt />
      <UpdatePrompt />
      <GlobalModal />
      <ToastProvider />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ActionProvider>
            <GlobalStateProvider>
              <BrowserRouter>
                <AppLayout>
                <Routes>
                  {/* ... existing routes ... */}
                <Route path="/"              element={<Landing />} />
                <Route path="/auth"          element={<Auth />} />
                <Route path="/dashboard"     element={<Dashboard />} />

                {/* ── AI Tools ── */}
                <Route path="/situation"          element={<SituationAnalyzer />} />
                <Route path="/outcome-predictor"  element={<OutcomePredictor />} />
                <Route path="/contract-analyzer"  element={<ContractAnalyzer />} />
                <Route path="/scenarios"          element={<Scenarios />} />

                {/* ── Law Database ── */}
                <Route path="/law-search"    element={<LawSearch />} />
                <Route path="/ipc-bns"       element={<IPCBNSExplorer />} />
                <Route path="/case-reference"element={<CaseReference />} />
                <Route path="/judge-analyzer"element={<JudgeAnalyzer />} />
                <Route path="/eli5"          element={<ELI5Mode />} />

                {/* ── Services ── */}
                <Route path="/smart-fir"      element={<SmartFIR />} />
                <Route path="/evidence-locker"element={<EvidenceLocker />} />
                <Route path="/lawyer-connect" element={<LawyerConnect />} />
                <Route path="/rti-generator"  element={<RTIGenerator />} />
                <Route path="/cyber-crime"    element={<CyberCrime />} />

                {/* ── Awareness ── */}
                <Route path="/court-updates"  element={<CourtUpdates />} />
                <Route path="/legal-feed"     element={<LegalFeed />} />
                <Route path="/gov-procedures" element={<GovProcedures />} />
                <Route path="/location-law"   element={<LocationLaw />} />
                <Route path="/cases"          element={<CaseDashboard />} />

                {/* ── 🚀 NEW USP Features ── */}
                <Route path="/court-simulator"   element={<CourtSimulator />} />
                <Route path="/legal-dna"         element={<LegalDNA />} />
                <Route path="/witness-analyzer"  element={<WitnessAnalyzer />} />
                <Route path="/deadline-calc"     element={<LegalDeadlineCalc />} />
                <Route path="/court-fee-calc"    element={<CourtFeeCalc />} />

                {/* ── Lawyer Practice Features ── */}
                <Route path="/lawyer-cases"      element={<LawyerCases />} />
                <Route path="/lawyer-clients"    element={<LawyerClients />} />
                <Route path="/lawyer-calendar"   element={<LawyerCalendar />} />
                <Route path="/time-and-fees"     element={<TimeAndFees />} />
                <Route path="/firm-team"         element={<FirmTeam />} />

                <Route path="/admin"             element={<AdminDashboard />} />
                <Route path="/coming-soon"       element={<ComingSoon />} />

                {/* ── Fallback ── */}
                <Route path="*" element={<Landing />} />
              </Routes>
            </AppLayout>
            </BrowserRouter>
            </GlobalStateProvider>
          </ActionProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
