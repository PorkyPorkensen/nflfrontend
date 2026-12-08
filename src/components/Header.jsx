import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import AuthModal from './AuthModal';
import { FEATURES } from '../config/features';
import { predictionsEnabled } from '../config/auth';
import logo from '../../assets/logo.png';

const leagues = ['NFL', 'NBA', 'NHL', 'MLB'];

export default function Header({ theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authError, setAuthError] = useState('');
  const { currentUser, logout, provider, signIn, authError: providerError } = useAuth();
  const { pathname } = useLocation();
  const currentLeague = leagues.find(league => pathname.startsWith(`/${league.toLowerCase()}`));

  const signOut = async () => {
    try {
      await logout();
      setAuthError('');
      setMenuOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
      setAuthError('Unable to sign out. Please try again.');
    }
  };

  const handleSignIn = async () => {
    if (provider !== 'cognito') {
      setAuthOpen(true);
      return;
    }
    try {
      setAuthError('');
      await signIn();
    } catch (error) {
      console.error('Error starting sign-in:', error);
      setAuthError('Unable to start sign-in. Please try again.');
    }
  };

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <NavLink to="/" className="site-brand" aria-label="SportSync home" onClick={() => setMenuOpen(false)}>
          <img src={logo} className="brand-logo" alt="" />
          <span>sport<span className="brand-accent">sync</span><span className="brand-period">.</span></span>
        </NavLink>
        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          {leagues.map(league => (
            <NavLink key={league} to={`/${league.toLowerCase()}`}>{league}</NavLink>
          ))}
          {predictionsEnabled && <NavLink to="/predictions">Predictions</NavLink>}
          {currentLeague && <NavLink to={`/${currentLeague.toLowerCase()}/standings`}>Standings</NavLink>}
          {currentLeague === 'NFL' && FEATURES.bracket && <NavLink to="/nfl/bracket-maker">Brackets</NavLink>}
          {currentLeague === 'NFL' && FEATURES.leaderboard && <NavLink to="/nfl/leaderboard">Leaderboard</NavLink>}
        </nav>
        <div className="header-actions">
          {currentUser && <span className="header-user">{currentUser.displayName || currentUser.email}</span>}
          <button type="button" className="theme-toggle" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20.5 14.4A8.8 8.8 0 0 1 9.6 3.5a8.8 8.8 0 1 0 10.9 10.9Z" /></svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
            )}
          </button>
          <button className="header-auth" type="button" onClick={currentUser ? signOut : handleSignIn}>
            {currentUser ? 'Sign out' : 'Sign in'}
          </button>
          <button type="button" className="mobile-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-nav" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={menuOpen ? 'M5 5l14 14M19 5 5 19' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
          {leagues.map(league => <NavLink key={league} to={`/${league.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{league}</NavLink>)}
          {predictionsEnabled && <NavLink to="/predictions" onClick={() => setMenuOpen(false)}>Predictions</NavLink>}
          {currentLeague && <NavLink to={`/${currentLeague.toLowerCase()}/standings`} onClick={() => setMenuOpen(false)}>Standings</NavLink>}
          {currentLeague === 'NFL' && FEATURES.bracket && <NavLink to="/nfl/bracket-maker" onClick={() => setMenuOpen(false)}>Brackets</NavLink>}
          {currentLeague === 'NFL' && FEATURES.leaderboard && <NavLink to="/nfl/leaderboard" onClick={() => setMenuOpen(false)}>Leaderboard</NavLink>}
        </nav>
      )}
      {(authError || providerError) && <p className="header-error" role="alert">{authError || providerError}</p>}
      {provider !== 'cognito' && <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />}
    </header>
  );
}
