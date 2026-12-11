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
        <button className="guest-home-sign-in" type="button" onClick={() => setAuthMode('signin')}>
          Sign in
        </button>
      </header>

      <main className="guest-home-wrap guest-home-hero">
        <div className="guest-home-copy">
          <h1>What will <em>you</em> wager?</h1>
          <p>Head-to-head games for real money.</p>
          <button className="guest-home-sign-up" type="button" onClick={() => setAuthMode('signup')}>
            Create account
          </button>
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
