
import React, { useState, useEffect, useCallback } from 'react';
import SideNav from './components/SideNav';
import Dashboard from './pages/Dashboard';
import Practice from './pages/Practice';
import { Page } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';

export default function App() {
  const [theme, setTheme] = useLocalStorage<string>('theme', 'light');
  const [activePage, setActivePage] = useState<Page>('dashboard');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  }, [setTheme]);

  const navigate = useCallback((page: Page) => {
    setActivePage(page);
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <SideNav activePage={activePage} navigate={navigate} theme={theme} toggleTheme={toggleTheme} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {activePage === 'dashboard' && <Dashboard navigate={navigate} />}
        {activePage === 'practice' && <Practice />}
      </main>
    </div>
  );
}
