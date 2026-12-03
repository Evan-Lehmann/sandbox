import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';

// The "you have left the site, you are now inside a match" shell —
// deliberately minimal, on purpose. No site nav, no branding beyond the
// game name, no footer. This is what creates the separation between
// "browsing wagerly.gg" and "playing a live match" that BetOnline-style
// platforms use: the game gets its own world, not a page on the site.
//
// Reusable across any full-screen game route (Tetris now, others later).
export default function GameShell({ title, onExit, centerContent, children }) {
  const navigate = useNavigate();

  const handleExit = () => {
    if (onExit) {
      onExit();
    } else {
      navigate('/');
    }
  };

  return (
    <div className="game-shell">
      <div className="game-shell-bar">
        <span className="game-shell-title">{title}</span>
        {centerContent && <div className="game-shell-center">{centerContent}</div>}
        <button className="game-shell-exit" onClick={handleExit} aria-label="exit match">
          <X size={18} />
        </button>
      </div>
      <div className="game-shell-stage">{children}</div>
    </div>
  );
}