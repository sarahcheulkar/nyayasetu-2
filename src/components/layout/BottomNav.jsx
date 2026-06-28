import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Home, Search, ShieldCheck, User } from 'lucide-react';
import TranslatedText from '../TranslatedText';

export default function BottomNav() {
  const { user } = useAuth();
  if (!user) return null;

  const tabs = [
    { to: '/dashboard', icon: Home, label: 'Home' },
    { to: '/law-search', icon: Search, label: 'Laws' },
    { to: '/situation', icon: ShieldCheck, label: 'AI' },
    { to: '/', icon: User, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#0d1526] border-t border-gray-200 dark:border-gray-800 md:hidden z-50 px-2 flex justify-around items-center" style={{ paddingBottom: 'env(safe-area-inset-bottom)', height: '64px' }}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center w-16 h-14 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'text-[var(--color-primary)] font-semibold bg-[var(--bg-overlay)]' 
                  : 'text-gray-500 hover:text-[var(--color-primary)] hover:bg-gray-50 dark:hover:bg-gray-800'
              }`
            }
          >
            <Icon size={22} strokeWidth={2.5} className="mb-1" />
            <span className="text-[10px]">
              <TranslatedText text={tab.label} />
            </span>
          </NavLink>
        );
      })}
    </div>
  );
}
