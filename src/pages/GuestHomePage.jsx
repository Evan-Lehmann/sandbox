import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SIGN_IN_PATH, SIGN_UP_PATH } from '../lib/authRoutes';
import wordmark from '../assets/wagerly-wordmark.png';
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
  return (
    <div className="guest-home">
      <header className="guest-home-wrap guest-home-header">
        <Link className="guest-home-wordmark" to="/">
          <img src={wordmark} alt="Wagerly.gg" />
        </Link>
        <Link className="guest-home-sign-in" to={SIGN_IN_PATH}>
          Sign in
        </Link>
      </header>

      <main className="guest-home-wrap guest-home-hero">
        <div className="guest-home-copy">
          <h1>What will <em>you</em> wager?</h1>
          <p>Head-to-head games for real money.</p>
          <Link className="guest-home-sign-up" to={SIGN_UP_PATH}>
            Create account
          </Link>
        </div>

        <GuestCardCarousel />
      </main>

      <footer className="guest-home-wrap guest-home-footer">
        <span>Wagerly.gg</span>
        <Link to="/help">Help &amp; support</Link>
      </footer>

    </div>
  );
}
