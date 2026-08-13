import { useState } from 'react';
import GameCard from './GameCard';
import GeoWagerModal from './GeoWagerModal';
import geoWager from '../assets/geoWager.png';
import chessBg from '../assets/chess.png';
import skaterBg from '../assets/surfer.png';
import golfBg from '../assets/golf.png';
import flapBg from '../assets/flap.png';
import shapeBg from '../assets/shape.png';
import snakeBg from '../assets/snake.png';
import { TrendingUp, Zap } from 'lucide-react';

const trendingGames = [
  { title: 'GeoWager', studio: 'Community Mode', icon: Zap, thumbnail: geoWager, live: true },
  { title: 'Chess', studio: 'Community Mode', icon: Zap, thumbnail: chessBg },
  { title: 'Subway Skater', studio: 'Community Mode', icon: Zap, thumbnail: skaterBg },
  { title: 'Golf!', studio: 'Community Mode', icon: Zap, thumbnail: golfBg },
  { title: 'Flappy Pigeon', studio: 'Community Mode', icon: Zap, thumbnail: flapBg },
  { title: 'Shape Dash', studio: 'Community Mode', icon: Zap, thumbnail: shapeBg },
  { title: 'Snake', studio: 'Community Mode', icon: Zap, thumbnail: snakeBg },
];

const GAME_MODALS = {
  GeoWager: GeoWagerModal,
};

export default function GamesPage() {
  const [activeModal, setActiveModal] = useState(null);
  const ActiveModalComponent = activeModal ? GAME_MODALS[activeModal] : null;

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
            <GameCard key={g.title} {...g} onSelect={setActiveModal} />
          ))}
        </div>
      </section>

      {ActiveModalComponent && (
        <ActiveModalComponent onClose={() => setActiveModal(null)} />
      )}
    </main>
  );
}