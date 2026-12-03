import { useNavigate } from 'react-router-dom';
import GameCard from './GameCard';
import { TrendingUp, Zap } from 'lucide-react';

const trendingGames = [
  { title: 'GeoWager', studio: 'Community Mode', icon: Zap, live: true },
  { title: 'Checkers', studio: 'Community Mode', icon: Zap, live: true },
  { title: 'Subway Skater', studio: 'Community Mode', icon: Zap },
  { title: 'Golf!', studio: 'Community Mode', icon: Zap },
  { title: 'Flappy Pigeon', studio: 'Community Mode', icon: Zap },
  { title: 'Shape Dash', studio: 'Community Mode', icon: Zap },
  { title: 'Snake', studio: 'Community Mode', icon: Zap },
];

// Every live game now goes straight into its own full-screen shell (see
// GameShell.jsx) — setup (entry fee, custom match) lives inside the game's
// own page, not a popup on this page. GeoWager was the last one still
// using a homepage modal; it's been migrated to match Checkers' pattern.
const GAME_ROUTES = {
  GeoWager: '/geowager',
  Checkers: '/checkers',
};

export default function GamesPage() {
  const navigate = useNavigate();

  const handleSelect = (title) => {
    if (GAME_ROUTES[title]) {
      navigate(GAME_ROUTES[title]);
    }
  };

  return (
    <main className="games-page">
      <section className="game-section">
        <div className="section-header">
          <TrendingUp size={18} color="var(--text-secondary)" />
          <h2>Featured Games</h2>
        </div>
        <div
          className="trending-grid"
          style={{ gridTemplateColumns: `repeat(${trendingGames.length}, 140px)` }}
        >
          {trendingGames.map((g) => (
            <GameCard key={g.title} {...g} onSelect={handleSelect} />
          ))}
        </div>
      </section>
    </main>
  );
}
