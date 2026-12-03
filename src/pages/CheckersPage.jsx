import { useEffect, useRef, useState } from 'react';
import { LayoutGrid as Crown, ArrowRight, Clock, Trophy } from 'lucide-react';
import { playWin } from '../lib/sound';
import CustomMatchView from '../components/CustomMatchView';
import { useAuth } from '../context/AuthContext';
import GameShell from '../components/GameShell';
import CheckersBoard from '../components/CheckersBoard';
import Confetti from '../components/Confetti';

const ENTRY_STEPS = [1, 5, 10, 15];
const DEFAULT_ENTRY_INDEX = 1; // $5
const FINDING_DELAY_MS = 900;
const COUNTDOWN_START = 9;
const RAKE = 0.05; // 5% platform rake — see rake-percentage discussion
const MATCH_TIME_START = 90; // seconds — placeholder duration, does nothing at 0 yet

function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Formats a dollar amount cleanly — no trailing .00, but keeps real
// decimals (e.g. a 5% rake on a $10 pool nets $9.50, not $9.5).
function formatMoney(amount) {
  return amount % 1 === 0 ? `$${amount}` : `$${amount.toFixed(2)}`;
}

// Mock opponent — same honesty rule as GeoWager: matchmaking isn't real
// yet, never ship a fake opponent to actual users. Replace with the real
// matched player's profile once matchmaking exists.
const MOCK_OPPONENT = {
  username: 'DoubleJumpDani',
  avatarSeed: 'double-jump-dani',
  wins: 41,
  winRate: 64,
};

// real checkers board rendering

export default function CheckersPage() {
  const { profile } = useAuth();

  // phase walks: 'setup' -> 'queue' -> 'countdown' -> 'playing' -> 'results'.
  // Everything below lives inside GameShell — there is no point in this
  // flow where site header/footer chrome exists, unlike GeoWager's
  // modal-then-navigate approach. Built as a direct architecture
  // comparison between the two patterns.
  const [phase, setPhase] = useState('setup');
  const [entryIndex, setEntryIndex] = useState(DEFAULT_ENTRY_INDEX);
  const [countdown, setCountdown] = useState(COUNTDOWN_START);
  const [view, setView] = useState('main'); // 'main' | 'custom'
  const [matchTime, setMatchTime] = useState(MATCH_TIME_START);
  const [displayedWinnings, setDisplayedWinnings] = useState(0);
  const [celebrating, setCelebrating] = useState(false);

  const findingTimeoutRef = useRef(null);

  const entryFee = ENTRY_STEPS[entryIndex];
  const winnerPayout = entryFee * 2 * (1 - RAKE);

  const handleWin = () => {
    playWin();
    setCelebrating(true);
    // let the board visibly fade out before swapping to the results
    // screen — an instant cut here is what read as jarring
    setTimeout(() => {
      setPhase('results');
      setCelebrating(false);
    }, 900);
  };

  useEffect(() => {
    return () => clearTimeout(findingTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      setPhase('playing');
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, countdown]);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (matchTime <= 0) return; // does nothing at 0 for now
    const timer = setTimeout(() => setMatchTime((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, matchTime]);

  // Count the winnings number up from 0 to the real payout over ~900ms —
  // the same "counting up" trick real casino/reward-screen UIs use, since
  // it reads as far more satisfying than the number just appearing.
  useEffect(() => {
    if (phase !== 'results') {
      setDisplayedWinnings(0);
      return;
    }
    const durationMs = 900;
    const startTime = performance.now();

    let frameId;
    const tick = (now) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - (1 - progress) ** 3; // ease-out cubic
      setDisplayedWinnings(winnerPayout * eased);
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [phase, winnerPayout]);

  const stepDown = () => setEntryIndex((i) => Math.max(0, i - 1));
  const stepUp = () => setEntryIndex((i) => Math.min(ENTRY_STEPS.length - 1, i + 1));

  const handleFindMatch = () => {
    setPhase('queue');
    findingTimeoutRef.current = setTimeout(() => {
      setPhase('countdown');
    }, FINDING_DELAY_MS);
  };

  // Matchmaking isn't real yet — same as GeoWager's private lobby, both
  // Create and Join funnel into the same placeholder queue flow for now.
  const handleCustomStart = () => {
    setView('main');
    handleFindMatch();
  };

  const playerAvatar = `https://api.dicebear.com/9.x/shapes/svg?seed=${profile?.username ?? 'you'}`;
  const opponentAvatar = `https://api.dicebear.com/9.x/shapes/svg?seed=${MOCK_OPPONENT.avatarSeed}`;

  return (
    <GameShell
      title="Checkers"
      centerContent={
        phase === 'playing' ? (
          <span className={`checkers-timer${matchTime <= 15 ? ' checkers-timer-low' : ''}`}>
            <Clock size={13} />
            {formatClock(matchTime)}
          </span>
        ) : null
      }
    >
      {phase === 'setup' && (
        <div className="tsetup-card">
          {view === 'main' ? (
            <>
              <div className="tsetup-header">
                <Crown size={16} className="tsetup-icon" />
                <span className="tsetup-title">Checkers</span>
              </div>

              <div className="tsetup-fee-row">
                <button
                  className="tsetup-fee-btn"
                  onClick={stepDown}
                  disabled={entryIndex === 0}
                  aria-label="decrease entry fee"
                >
                  –
                </button>
                <div className="tsetup-fee-center">
                  <span className="tsetup-label">Entry Fee</span>
                  <span className="tsetup-fee-value">${entryFee}</span>
                </div>
                <button
                  className="tsetup-fee-btn"
                  onClick={stepUp}
                  disabled={entryIndex === ENTRY_STEPS.length - 1}
                  aria-label="increase entry fee"
                >
                  +
                </button>
              </div>

              <div className="tsetup-winner">
                <span className="tsetup-label">Winner Gets</span>
                <span className="tsetup-winner-value">{formatMoney(winnerPayout)}</span>
              </div>

              <button className="tsetup-cta" onClick={handleFindMatch}>
                Find Match
                <ArrowRight size={15} />
              </button>

              <div className="tsetup-divider" />

              <button className="tsetup-custom-link" onClick={() => setView('custom')}>
                Custom Match
                <ArrowRight size={13} />
              </button>
            </>
          ) : (
            <CustomMatchView
              onBack={() => setView('main')}
              onStart={handleCustomStart}
              hostName={profile?.username ?? 'You'}
              hostAvatar={playerAvatar}
            />
          )}
        </div>
      )}

      {phase === 'queue' && (
        <div className="shell-queue">
          <span className="geowager-cta-spinner shell-queue-spinner" />
          <p className="shell-queue-text">Finding opponent...</p>
        </div>
      )}

      {phase === 'countdown' && (
        <div className="tmatch">
          <div className="tmatch-side tmatch-side-you">
            <img src={playerAvatar} alt="" className="tmatch-avatar" />
            <span className="tmatch-name">{profile?.username ?? 'You'}</span>
            <span className="tmatch-stat">New Player</span>
          </div>

          <div className="tmatch-center">
            <span className="tmatch-label">Match Found</span>
            <span className="tmatch-vs">VS</span>
            <span key={countdown} className="tmatch-countdown-number">
              {countdown}
            </span>
            <span className="tmatch-pool">
              ${entryFee} entry · ${entryFee * 2} pool
            </span>
          </div>

          <div className="tmatch-side">
            <img src={opponentAvatar} alt="" className="tmatch-avatar" />
            <span className="tmatch-name">{MOCK_OPPONENT.username}</span>
            <span className="tmatch-stat">{MOCK_OPPONENT.wins} wins · {MOCK_OPPONENT.winRate}%</span>
          </div>
        </div>
      )}

      {phase === 'playing' && (
        <div className={`checkers-playing-wrap${celebrating ? ' checkers-playing-wrap-celebrating' : ''}`}>
          <div className="checkers-player-bar">
            <img src={opponentAvatar} alt="" className="checkers-player-avatar" />
            <span className="checkers-player-name">{MOCK_OPPONENT.username}</span>
            <span className="checkers-color-swatch checkers-color-swatch-light" />
          </div>

          <CheckersBoard onCapture={handleWin} />

          <div className="checkers-player-bar">
            <img src={playerAvatar} alt="" className="checkers-player-avatar" />
            <span className="checkers-player-name">{profile?.username ?? 'You'}</span>
            <span className="checkers-color-swatch checkers-color-swatch-dark" />
          </div>
        </div>
      )}

      {phase === 'results' && (
        <div className="win-screen">
          <Confetti />

          <div className="win-trophy">
            <Trophy size={28} />
          </div>

          <h2 className="win-title">You Won!</h2>
          <p className="win-subtitle">Beat {MOCK_OPPONENT.username}</p>

          <div className="win-amount">${displayedWinnings.toFixed(2)}</div>

          <div className="win-actions">
            <button
              className="tsetup-cta"
              onClick={() => {
                setPhase('setup');
                setView('main');
                setMatchTime(MATCH_TIME_START);
              }}
            >
              Play Again
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </GameShell>
  );
}