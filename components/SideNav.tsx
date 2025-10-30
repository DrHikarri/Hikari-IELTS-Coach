import React from 'react';
import ThemeToggle from './ThemeToggle';
import { Page } from '../types';
import { BookOpen, LayoutDashboard } from 'lucide-react';

interface SideNavProps {
  activePage: Page;
  navigate: (page: Page) => void;
  theme: string;
  toggleTheme: () => void;
}

const SideNavItem: React.FC<{
  icon: React.ReactNode;
  text: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, text, isActive, onClick }) => (
  <li
    className={`
      relative flex items-center py-3 px-4 my-1
      font-medium rounded-md cursor-pointer
      transition-colors group
      ${
        isActive
          ? "bg-gradient-to-tr from-sky-200 to-sky-100 text-sky-800 dark:from-sky-800 dark:to-sky-700 dark:text-white"
          : "hover:bg-sky-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400"
      }
    `}
    onClick={onClick}
  >
    {icon}
    <span className="ml-3">{text}</span>
  </li>
);


const SideNav: React.FC<SideNavProps> = ({ activePage, navigate, theme, toggleTheme }) => {
  return (
    <aside className="h-screen w-64 bg-white dark:bg-gray-900/50 border-r border-slate-200 dark:border-gray-800 hidden md:flex flex-col">
       <div className="flex items-center justify-center h-20 border-b dark:border-gray-800">
        <h1 className="text-2xl font-bold text-sky-600 dark:text-sky-400">Hikari IELTS Coach</h1>
      </div>
      <nav className="flex-1 px-4 py-4">
        <ul>
          <SideNavItem
            icon={<LayoutDashboard size={20} />}
            text="Dashboard"
            isActive={activePage === 'dashboard'}
            onClick={() => navigate('dashboard')}
          />
          <SideNavItem
            icon={<BookOpen size={20} />}
            text="Practice"
            isActive={activePage === 'practice'}
            onClick={() => navigate('practice')}
          />
        </ul>
      </nav>
       <div className="p-4 border-t dark:border-gray-800 flex justify-between items-center">
        <span className="text-sm text-gray-500">Theme</span>
        <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
      </div>
    </aside>
  );
};

export default SideNav;