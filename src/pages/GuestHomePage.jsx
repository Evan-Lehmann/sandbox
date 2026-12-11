import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import './GuestHomePage.css';

const fanTiles = ['d-pad', 'track', 'joystick', 'blocks', 'target'];
const fanLoop = [...fanTiles, ...fanTiles];
const motionPreference = '(prefers-reduced-motion: reduce)';
const rotationInterval = 2400;

function GuestCardCarousel() {
  const [activeIndex, setActiveIndex] = useState(Math.floor(fanTiles.length / 2));
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(motionPreference).matches);

  useEffect(() => {
    const media = window.matchMedia(motionPreference);
    const update = (event) => setReducedMotion(event.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % fanLoop.length);
    }, rotationInterval);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  return (
    <figure className="guest-home-fan" aria-label="Carousel of illustrated arcade cards">
      <div className="guest-home-deck" aria-hidden="true">
        {fanLoop.map((tile, index) => {
          // The second copy lets a card exit one edge while its copy enters the other.
          const half = fanLoop.length / 2;
          const slot = (index - activeIndex + fanLoop.length + half) % fanLoop.length - half;
          return (
            <span
              key={`${tile}-${index}`}
              className={`guest-home-tile guest-home-tile--${tile}`}
              data-slot={slot}
            />
          );
        })}
      </div>
    </figure>
  );
}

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

        <GuestCardCarousel />
      </main>

      <footer className="guest-home-wrap guest-home-footer">
        <span>Wagerly.gg</span>
        <Link to="/help">Help &amp; support</Link>
      </footer>

      {authMode && <AuthModal initialMode={authMode} onClose={() => setAuthMode(null)} />}
    </div>
  );
}
