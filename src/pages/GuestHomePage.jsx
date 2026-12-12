import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import battleshipArt from '../assets/game-cards/battleship.webp';
import golfArt from '../assets/game-cards/golf.webp';
import poolArt from '../assets/game-cards/pool.webp';
import unoArt from '../assets/game-cards/uno.webp';
import wordHuntArt from '../assets/game-cards/word-hunt.webp';
import { SIGN_IN_PATH, SIGN_UP_PATH } from '../lib/authRoutes';
import './GuestHomePage.css';

const gameCards = [
  { id: 'battleship', title: 'Battleship', art: battleshipArt },
  { id: 'pool', title: 'Pool', art: poolArt },
  { id: 'word-hunt', title: 'Word Hunt', art: wordHuntArt },
  { id: 'uno', title: 'UNO', art: unoArt },
  { id: 'golf', title: 'Golf', art: golfArt },
];
const fanLoop = [...gameCards, ...gameCards];
const carouselLabel = `Illustrated game cards: ${gameCards.map((card) => card.title).join(', ')}`;
const motionPreference = '(prefers-reduced-motion: reduce)';
const rotationInterval = 2400;

function GuestCardCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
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
    <figure className="guest-home-fan" aria-label={carouselLabel}>
      <div className="guest-home-deck" aria-hidden="true">
        {fanLoop.map((card, index) => {
          // The second copy lets a card exit one edge while its copy enters the other.
          const half = fanLoop.length / 2;
          const slot = (index - activeIndex + fanLoop.length + half) % fanLoop.length - half;
          return (
            <span
              key={`${card.id}-${index}`}
              className={`guest-home-tile guest-home-tile--${card.id}`}
              data-slot={slot}
            >
              <img className="guest-home-tile-art" src={card.art} alt="" draggable="false" />
              <span className="guest-home-tile-title">{card.title}</span>
            </span>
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
          wagerly<span>.gg</span>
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
