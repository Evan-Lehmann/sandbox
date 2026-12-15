import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import geowagerArt from '../assets/game-cards/geowager.webp';
import checkersArt from '../assets/game-cards/checkers.webp';
import { upcomingGames } from '../data/upcomingGames';
import './GamesPage.css';

const playableGames = [
  {
    id: 'geowager',
    title: 'GeoWager',
    description: 'Guess the location from a street-level view.',
    art: geowagerArt,
    to: '/geowager',
  },
  {
    id: 'checkers',
    title: 'Checkers',
    description: 'Capture pieces and crown your kings.',
    art: checkersArt,
    to: '/checkers',
  },
];

export default function GamesPage() {
  return (
    <main className="games-page">
      <h1 id="lobby-heading" className="lobby-heading">Games</h1>
      <div className="lobby-library">
        <section aria-label="Playable games">
          <ul className="lobby-playable" role="list">
            {playableGames.map(({ id, title, description, art, to }) => (
              <li key={id}>
                <Link
                  className="lobby-game"
                  to={to}
                  data-game={id}
                  aria-label={`Play ${title}`}
                  aria-describedby={`lobby-${id}-description`}
                >
                  <span className="lobby-game-cover">
                    <img src={art} alt="" draggable="false" />
                  </span>
                  <div className="lobby-game-copy">
                    <h2>{title}</h2>
                    <p id={`lobby-${id}-description`}>{description}</p>
                  </div>
                  <span className="lobby-game-action" aria-hidden="true">
                    <span>Play</span> <ArrowRight size={16} strokeWidth={2} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="lobby-upcoming" aria-labelledby="upcoming-games-heading">
          <h2 id="upcoming-games-heading">Coming soon</h2>
          <ul className="lobby-upcoming-games" role="list">
            {upcomingGames.map(({ id, title, art }) => (
              <li className="lobby-upcoming-game" key={id}>
                <span className={`lobby-upcoming-art game-art--${id}`}>
                  <img src={art} alt="" draggable="false" />
                </span>
                <span>{title}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
