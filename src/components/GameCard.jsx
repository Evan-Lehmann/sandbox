import { ArrowRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function GameCard({ title, to }) {
  if (!to) {
    return (
      <li className="upcoming-game">
        <span className="game-card-art upcoming-game-art" aria-hidden="true">
          <Zap size={20} />
        </span>
        <span>{title}</span>
      </li>
    );
  }

  return (
    <li>
      <Link className="game-card" to={to}>
        <span className="game-card-art game-card-hero" aria-hidden="true">
          <Zap size={44} strokeWidth={1.5} />
        </span>
        <span className="game-card-info">
          <span className="game-card-title">{title}</span>
          <span className="game-card-action">
            Play <ArrowRight size={14} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </li>
  );
}
