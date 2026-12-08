import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import logo from '../../assets/logo.png';

export default function Layout() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('sportsync-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (error) {
      console.warn('Unable to read theme preference:', error);
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem('sportsync-theme', theme);
    } catch (error) {
      console.warn('Unable to save theme preference:', error);
    }
  }, [theme]);

  return (
    <div className="site-shell">
      <Header theme={theme} onToggleTheme={() => setTheme(current => current === 'light' ? 'dark' : 'light')} />
      {import.meta.env.DEV && import.meta.env.MODE === 'cognito-prod-test' && (
        <div className="environment-banner" role="status">Production Cognito pool test — predictions are disabled.</div>
      )}
      <main className="app-content"><Outlet /></main>
      <footer className="site-footer">
        <div><span className="footer-brand"><img src={logo} alt="" />SPORTSYNC<span>.</span></span><span>Stay close to the game.</span></div>
        <a href="/privacy-policy.html" target="_blank" rel="noopener noreferrer">Privacy policy</a>
      </footer>
    </div>
  );
}