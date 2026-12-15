import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { User, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { authLink, SIGN_IN_PATH } from '../lib/authRoutes';
import logo from '../assets/logo.png';

export default function Header() {
  const { isAuthenticated, profile, balanceDollars, signOut } = useAuth();
  const { modalOpen } = useUI();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, search, hash } = useLocation();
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
          {isAuthenticated ? 'Play' : 'Home'}
        </NavLink>
        {isAuthenticated && (
          <>
            <NavLink to="/leaderboard" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
              Leaderboard
            </NavLink>
            <NavLink to="/promotions" className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}>
              Promotions
            </NavLink>
          </>
        )}
      </nav>

      <div className="header-right">
        <div className="account-menu" ref={menuRef}>
          {isAuthenticated ? (
            <button className="ticker" onClick={() => setMenuOpen((open) => !open)}>
              <User size={16} color="white" />
              <span className="ticker-value">${balanceDollars.toFixed(2)}</span>
            </button>
          ) : (
            <Link className="nav-button" to={authLink(SIGN_IN_PATH, pathname + search + hash)}>
              Sign In
            </Link>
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

        {isAuthenticated && (
          <NavLink to="/deposit" className="nav-button nav-button-primary">
            Deposit
          </NavLink>
        )}
      </div>

    </header>
  );
}
