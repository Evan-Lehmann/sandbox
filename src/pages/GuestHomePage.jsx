import { Link } from 'react-router-dom';
import GuestRecentWins from '../components/GuestRecentWins';
import { upcomingGames } from '../data/upcomingGames';
import { SIGN_IN_PATH, SIGN_UP_PATH } from '../lib/authRoutes';
import './GuestHomePage.css';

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
            {upcomingGames.map((card, index) => (
              <li
                key={card.id}
                className={`guest-home-tile game-art--${card.id}`}
                data-slot={index - 2}
              >
                <img className="guest-home-tile-art" src={card.art} alt="" draggable="false" />
                <span className="guest-home-tile-title">{card.title}</span>
              </li>
            ))}
          </ul>
        </figure>
      </main>

      <GuestRecentWins games={upcomingGames} />
    </div>
  );
}
