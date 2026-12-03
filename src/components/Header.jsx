import { useState, useRef, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { User, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import AuthModal from './AuthModal';
import logo from '../assets/logo.png';

export default function Header() {
  const { isAuthenticated, profile, balanceDollars, signOut } = useAuth();
  const { modalOpen } = useUI();
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAccountClick = () => {
    if (isAuthenticated) {
      setMenuOpen((open) => !open);
    } else {
      setAuthModalOpen(true);
    }
  };

  const handleLogOut = async () => {
    await signOut();
    setMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="header-left">
        <img src={logo} alt="wagerly.gg" className="logo" draggable="false" />
      </div>

      <nav className="header-center">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-link${isActive && !modalOpen ? ' nav-link-active' : ''}`}
        >
          Play
        </NavLink>
        <NavLink to="/leaderboard" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
          Leaderboard
        </NavLink>
        <NavLink to="/promotions" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
          Promotions
        </NavLink>
      </nav>

      <div className="header-right">
        <div className="account-menu" ref={menuRef}>
          {isAuthenticated ? (
            <button className="ticker" onClick={handleAccountClick}>
              <User size={16} color="white" />
              <span className="ticker-value">${balanceDollars.toFixed(2)}</span>
            </button>
          ) : (
            <button className="nav-button" onClick={handleAccountClick}>
              Sign In
            </button>
          )}

          {menuOpen && isAuthenticated && (
            <div className="account-dropdown">
              <div className="account-dropdown-identity">
                <div className="account-dropdown-username">{profile?.username ?? 'Loading...'}</div>
              </div>
              <div className="account-dropdown-divider" />
              <button className="account-dropdown-item" disabled>
                <Settings size={16} />
                Settings
              </button>
              <div className="account-dropdown-divider" />
              <button className="account-dropdown-item account-dropdown-logout" onClick={handleLogOut}>
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          )}
        </div>

        <NavLink to="/deposit" className="nav-button nav-button-primary">
          Deposit
        </NavLink>
      </div>

      {authModalOpen && <AuthModal onClose={() => setAuthModalOpen(false)} />}
    </header>
  );
}