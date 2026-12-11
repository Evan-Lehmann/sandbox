import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import './GuestHomePage.css';

const fanTiles = ['d-pad', 'track', 'joystick', 'blocks', 'target'];

export default function GuestHomePage() {
  const [authMode, setAuthMode] = useState(null);

  return (
    <div className="guest-home">
      <header className="guest-home-wrap guest-home-header">
        <Link className="guest-home-wordmark" to="/">
          wagerly<span>.gg</span>
        </Link>
        <nav className="guest-home-nav" aria-label="Main navigation">
          <Link to="/games">Games</Link>
          <button className="guest-home-sign-in" type="button" onClick={() => setAuthMode('signin')}>
            Sign in
          </button>
        </nav>
      </header>

      <main className="guest-home-wrap guest-home-hero">
        <div className="guest-home-copy">
          <h1>Bring your game.</h1>
          <p>Head-to-head browser games. Pick a game and challenge a friend.</p>
          <div className="guest-home-actions">
            <button className="guest-home-sign-up" type="button" onClick={() => setAuthMode('signup')}>
              Create account
            </button>
            <Link to="/games">Browse games</Link>
          </div>
        </div>

        <figure className="guest-home-fan" role="img" aria-label="Five fanned cards with colorful arcade objects">
          <div className="guest-home-deck" aria-hidden="true">
            {fanTiles.map((tile) => <span key={tile} className={`guest-home-tile guest-home-tile--${tile}`} />)}
          </div>
        </figure>
      </main>

      <footer className="guest-home-wrap guest-home-footer">
        <span>Wagerly.gg</span>
        <Link to="/help">Help &amp; support</Link>
      </footer>

      {authMode && <AuthModal initialMode={authMode} onClose={() => setAuthMode(null)} />}
    </div>
  );
}
