import { Link } from 'react-router-dom';
import battleshipArt from '../assets/game-cards/battleship.webp';
import golfArt from '../assets/game-cards/golf.webp';
import poolArt from '../assets/game-cards/pool.webp';
import unoArt from '../assets/game-cards/uno.webp';
import wordHuntArt from '../assets/game-cards/word-hunt.webp';
import GuestRecentWins from '../components/GuestRecentWins';
import { SIGN_IN_PATH, SIGN_UP_PATH } from '../lib/authRoutes';
import './GuestHomePage.css';

const gameCards = [
  { id: 'word-hunt', title: 'Word Hunt', art: wordHuntArt },
  { id: 'battleship', title: 'Battleship', art: battleshipArt },
  { id: 'golf', title: 'Golf', art: golfArt },
  { id: 'pool', title: 'Pool', art: poolArt },
  { id: 'uno', title: 'UNO', art: unoArt },
];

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

        <figure className="guest-home-fan" aria-label="Illustrated game cards">
          <ul className="guest-home-deck" role="list">
            {gameCards.map((card, index) => (
              <li
                key={card.id}
                className={`guest-home-tile guest-home-tile--${card.id}`}
                data-slot={index - 2}
              >
                <img className="guest-home-tile-art" src={card.art} alt="" draggable="false" />
                <span className="guest-home-tile-title">{card.title}</span>
              </li>
            ))}
          </ul>
        </figure>
      </main>

      <GuestRecentWins games={gameCards} />
    </div>
  );
}
