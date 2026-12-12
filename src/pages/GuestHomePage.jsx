import { Link } from 'react-router-dom';
import golfArt from '../assets/game-cards/golf.webp';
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

        <figure className="guest-home-golf-card">
          <img className="guest-home-golf-art" src={golfArt} alt="" draggable="false" />
          <figcaption>Golf</figcaption>
        </figure>
      </main>
    </div>
  );
}
