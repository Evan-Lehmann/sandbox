import { useState, useEffect, useRef } from 'react';
import { ArrowRight, LayoutGrid, Clock, Trophy, XCircle, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { distanceKm, calculateScore } from '../lib/geo';
import { loadGoogleMaps } from '../lib/googleMaps';
import { playWin } from '../lib/sound';
import MiniMap from '../components/MiniMap';
import RevealMap from '../components/RevealMap';
import StreetViewPanorama from '../components/StreetViewPanorama';
import GameShell from '../components/GameShell';
import CustomMatchView from '../components/CustomMatchView';
import Confetti from '../components/Confetti';

const ENTRY_STEPS = [1, 5, 10, 15];
const DEFAULT_ENTRY_INDEX = 1; // $5
const FINDING_DELAY_MS = 900;
const COUNTDOWN_START = 9;
const RAKE = 0.05; // 5% platform rake — see rake-percentage discussion
const ROUND_TIME_START = 60; // seconds — tight on purpose, this timer is real anti-cheat, not just pacing
const ROUND_TIME_WARNING = 15; // seconds remaining — flash a warning to submit a guess

// Placeholder opponent performance — matchmaking isn't real yet. Standing
// in with "as if they guessed 2500km away, in a random direction" until
// real matchmaking exists. The score AND the plotted map position are
// both derived from this same distance, so they stay mathematically
// consistent with each other rather than being two unrelated guesses.
const OPPONENT_BASELINE_KM = 2500;

function formatMoney(amount) {
  return amount % 1 === 0 ? `$${amount}` : `$${amount.toFixed(2)}`;
}

function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Standard spherical "destination point" formula — given a start point,
// a bearing, and a distance, returns the resulting lat/lng. Same family
// of math as the Haversine distance formula already used elsewhere
// (lib/geo.js), just solving the inverse problem.
function destinationPoint(lat, lng, bearingDeg, distKm) {
  const R = 6371; // Earth's radius in km
  const bearing = (bearingDeg * Math.PI) / 180;
  const lat1 = (lat * Math.PI) / 180;
  const lng1 = (lng * Math.PI) / 180;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(distKm / R) + Math.cos(lat1) * Math.sin(distKm / R) * Math.cos(bearing)
  );
  const lng2 =
    lng1 +
    Math.atan2(
      Math.sin(bearing) * Math.sin(distKm / R) * Math.cos(lat1),
      Math.cos(distKm / R) - Math.sin(lat1) * Math.sin(lat2)
    );

  return { lat: (lat2 * 180) / Math.PI, lng: (((lng2 * 180) / Math.PI + 540) % 360) - 180 };
}

// Mock opponent — matchmaking isn't built yet, so there's no real player
// to show here. Replace this with the actual matched player's real
// profile data once matchmaking exists. Never ship a fake opponent to
// real users in production.
const MOCK_OPPONENT = {
  username: 'GeoRival88',
  avatarSeed: 'geo-rival-88',
  wins: 47,
  winRate: 61,
};

export default function GeoWagerPage() {
  const { profile } = useAuth();

  // phase walks: 'setup' -> 'queue' -> 'countdown' -> 'playing' -> 'results'.
  // 'results' now does double duty — distance breakdown, map with both
  // guesses, and the win/lose reveal all live on one combined screen.
  const [phase, setPhase] = useState('setup');
  const [entryIndex, setEntryIndex] = useState(DEFAULT_ENTRY_INDEX);
  const [countdown, setCountdown] = useState(COUNTDOWN_START);
  const [roundTime, setRoundTime] = useState(ROUND_TIME_START);
  const [view, setView] = useState('main'); // 'main' | 'custom'
  const [customTab, setCustomTab] = useState('create'); // mirrors CustomMatchView's internal tab, for the side panel
  const [round, setRound] = useState(null); // fetched from the Edge Function, not a local file
  const [result, setResult] = useState(null); // { guess, distance, score } | null
  const [opponentBearing, setOpponentBearing] = useState(0);
  const [displayedWinnings, setDisplayedWinnings] = useState(0);

  const findingTimeoutRef = useRef(null);

  const entryFee = ENTRY_STEPS[entryIndex];
  const winnerPayout = entryFee * 2 * (1 - RAKE);
  const opponentScore = calculateScore(OPPONENT_BASELINE_KM);
  const playerWon = result && result.score > opponentScore;
  const opponentGuess = round
    ? destinationPoint(round.lat, round.lng, opponentBearing, OPPONENT_BASELINE_KM)
    : null;

  useEffect(() => {
    loadGoogleMaps();
  }, []);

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

  // Real anti-cheat timer for the guessing round — a tight limit is what
  // makes reverse-image-searching a screenshot impractical. If it hits
  // zero with no guess submitted, lock in a 0-score result automatically
  // rather than giving a free/random guess.
  useEffect(() => {
    if (phase !== 'playing') return;
    if (roundTime <= 0) {
      if (!result) {
        setResult({ guess: null, distance: null, score: 0 });
        setPhase('results');
      }
      return;
    }
    const timer = setTimeout(() => setRoundTime((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, roundTime, result]);

  // Count the winnings up from 0 on a win, same technique as Checkers —
  // a number that "arrives" reads as more rewarding than one that just
  // appears. Fires as soon as the combined results/outcome screen shows.
  useEffect(() => {
    if (phase !== 'results' || !playerWon) {
      setDisplayedWinnings(0);
      return;
    }
    playWin();
    const durationMs = 900;
    const startTime = performance.now();
    let frameId;
    const tick = (now) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - (1 - progress) ** 3;
      setDisplayedWinnings(winnerPayout * eased);
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, playerWon]);

  const stepDown = () => setEntryIndex((i) => Math.max(0, i - 1));
  const stepUp = () => setEntryIndex((i) => Math.min(ENTRY_STEPS.length - 1, i + 1));

  const handleFindMatch = () => {
    supabase.functions
      .invoke('get-round-location')
      .then(({ data, error }) => {
        if (error || !data) {
          console.error('Failed to fetch round location:', error);
          return;
        }
        setRound(data);
      })
      .catch((err) => {
        console.error('Round fetch threw an error:', err);
      });

    setRoundTime(ROUND_TIME_START);
    setResult(null);
    setOpponentBearing(Math.random() * 360);
    setPhase('queue');
    findingTimeoutRef.current = setTimeout(() => {
      setPhase('countdown');
    }, FINDING_DELAY_MS);
  };

  const handleCustomStart = () => {
    setView('main');
    handleFindMatch();
  };

  const handleGuess = (guess) => {
    const km = distanceKm(guess, { lat: round.lat, lng: round.lng });
    const score = calculateScore(km);
    setResult({ guess, distance: km, score });
    setPhase('results');
  };

  const handlePlayAgain = () => {
    setResult(null);
    setRound(null);
    setPhase('setup');
    setView('main');
    setRoundTime(ROUND_TIME_START);
  };

  const playerAvatar = `https://api.dicebear.com/9.x/shapes/svg?seed=${profile?.username ?? 'you'}`;
  const opponentAvatar = `https://api.dicebear.com/9.x/shapes/svg?seed=${MOCK_OPPONENT.avatarSeed}`;

  return (
    <GameShell title="GeoWager">
      {phase === 'setup' && (
        <div className="tsetup-layout">
          <div className="tsetup-card">
            {view === 'main' ? (
              <>
                <div className="tsetup-header">
                  <LayoutGrid size={16} className="tsetup-icon" />
                  <span className="tsetup-title">GeoWager</span>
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
                onTabChange={setCustomTab}
              />
            )}
          </div>

          {view === 'custom' && customTab === 'create' && (
            <div className="tsetup-lobby-panel">
              <div className="custommatch-lobby-header">
                <Users size={13} />
                <span>Players in lobby</span>
                <span className="custommatch-lobby-count">1 / 2</span>
              </div>

              <div className="custommatch-slot">
                <img src={playerAvatar} alt="" className="custommatch-slot-avatar" />
                <span className="custommatch-slot-name">{profile?.username ?? 'You'}</span>
                <span className="custommatch-slot-tag">Host</span>
              </div>

              <div className="custommatch-slot custommatch-slot-empty">
                <div className="custommatch-slot-avatar custommatch-slot-avatar-empty" />
                <span className="custommatch-slot-name-empty">Waiting for opponent...</span>
              </div>
            </div>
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
            <span className="tmatch-stat">
              {MOCK_OPPONENT.wins} wins · {MOCK_OPPONENT.winRate}%
            </span>
          </div>
        </div>
      )}

      {phase === 'playing' && round && (
        <div className="round-stage">
          <StreetViewPanorama lat={round.lat} lng={round.lng} />
          <div className="round-stage-glow" />

          <div
            className={`round-timer-overlay${roundTime <= 10 ? ' round-timer-overlay-low' : ''}${
              roundTime === ROUND_TIME_WARNING ? ' round-timer-overlay-warning' : ''
            }`}
          >
            <Clock size={18} />
            {formatClock(roundTime)}
          </div>

          {roundTime <= ROUND_TIME_WARNING && (
            <div className="round-warning-flash">Time's running out — pick a spot!</div>
          )}

          <div className="round-minimap-overlay">
            <MiniMap onConfirmGuess={handleGuess} />
          </div>
        </div>
      )}

      {phase === 'playing' && !round && (
        <div className="shell-queue">
          <span className="geowager-cta-spinner shell-queue-spinner" />
          <p className="shell-queue-text">Loading round...</p>
        </div>
      )}

      {phase === 'results' && result && round && (
        <div className={`geo-outcome${playerWon ? ' geo-outcome-won' : ''}`}>
          {playerWon && <Confetti />}

          <div className="geo-outcome-columns">
            <div className="geo-outcome-left">
              <div className={playerWon ? 'win-trophy' : 'lose-icon'}>
                {playerWon ? <Trophy size={24} /> : <XCircle size={22} />}
              </div>

              <h2 className={playerWon ? 'win-title' : 'lose-title'}>
                {playerWon ? 'You Won!' : 'You Lost'}
              </h2>
              <p className={playerWon ? 'win-subtitle' : 'lose-subtitle'}>
                {playerWon
                  ? `Beat ${MOCK_OPPONENT.username}`
                  : `${MOCK_OPPONENT.username} was closer to the target.`}
              </p>

              {playerWon && <div className="win-amount">${displayedWinnings.toFixed(2)}</div>}
            </div>

            <div className="geo-outcome-divider-v" />

            <div className="geo-outcome-right">
              <div className="results-score">
                <span className="results-score-value">{result.score.toLocaleString()}</span>
                <span className="results-score-label">points</span>
              </div>

              {result.guess ? (
                <p className="results-distance">
                  Your guess was <strong>{result.distance.toFixed(0)} km</strong> from the actual
                  location{round.label ? ` (${round.label})` : ''}.
                </p>
              ) : (
                <p className="results-distance">
                  Time ran out before you submitted a guess — locked in at 0 points.
                </p>
              )}

              {result.guess && (
                <RevealMap
                  actual={{ lat: round.lat, lng: round.lng }}
                  guess={result.guess}
                  opponentGuess={opponentGuess}
                />
              )}
            </div>
          </div>

          <button className="tsetup-cta geo-outcome-cta" onClick={handlePlayAgain}>
            Play Again
            <ArrowRight size={15} />
          </button>
        </div>
      )}
    </GameShell>
  );
}