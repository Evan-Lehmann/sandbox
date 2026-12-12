import { useEffect, useRef } from 'react';

const motionPreference = '(prefers-reduced-motion: reduce)';
const payoutFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const demoWins = [
  { gameId: 'pool', player: 'pocketfox', payout: 24 },
  { gameId: 'battleship', player: 'tiderunner', payout: 38 },
  { gameId: 'word-hunt', player: 'lexlane', payout: 16 },
  { gameId: 'golf', player: 'parline', payout: 22.50 },
  { gameId: 'uno', player: 'deckside', payout: 30 },
  { gameId: 'pool', player: 'bankside', payout: 42 },
  { gameId: 'golf', player: 'flagline', payout: 15 },
];

export default function GuestRecentWins({ games }) {
  const trackRef = useRef(null);

  useEffect(() => {
    const track = trackRef.current;
    const motion = window.matchMedia(motionPreference);
    if (motion.matches || !('IntersectionObserver' in window)) return;

    let timer;
    const stopGlide = () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (!entry.isIntersecting) return;

      timer = window.setTimeout(() => {
        stopGlide();
        if (motion.matches || track.matches(':hover, :focus-within') || track.scrollLeft > 0) return;

        const [first, next] = track.children;
        if (next) track.scrollTo({ left: next.offsetLeft - first.offsetLeft, behavior: 'smooth' });
      }, 1600);
    }, { threshold: 0.65 });

    observer.observe(track);
    track.addEventListener('pointerdown', stopGlide);
    track.addEventListener('focusin', stopGlide);
    track.addEventListener('wheel', stopGlide, { passive: true });

    return () => {
      stopGlide();
      track.removeEventListener('pointerdown', stopGlide);
      track.removeEventListener('focusin', stopGlide);
      track.removeEventListener('wheel', stopGlide);
    };
  }, []);

  return (
    <section className="guest-home-wrap guest-wins" aria-labelledby="recent-wins-heading">
      <div className="guest-wins-heading">
        <h2 id="recent-wins-heading">Recent wins</h2>
        <span id="recent-wins-demo">Demo results</span>
      </div>
      <ul
        className="guest-wins-track"
        ref={trackRef}
        tabIndex={0}
        aria-labelledby="recent-wins-heading"
        aria-describedby="recent-wins-demo"
      >
        {demoWins.map(({ gameId, player, payout }) => {
          const game = games.find((card) => card.id === gameId);
          if (!game) return null;

          return (
            <li className="guest-win" key={player}>
              <span className={`guest-win-icon guest-home-tile--${game.id}`}>
                <img src={game.art} alt="" draggable="false" />
              </span>
              <span className="guest-win-details">
                <span className="guest-win-game">{game.title}</span>
                <span className="guest-win-player">{player}</span>
              </span>
              <span className="guest-win-payout">{payoutFormat.format(payout)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
