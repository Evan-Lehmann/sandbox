import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Users, ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import { playQueueConfirm, initAudio } from '../lib/sound';

const ENTRY_STEPS = [1, 5, 10, 15];
const DEFAULT_ENTRY_INDEX = 1; // $5
const FINDING_DELAY_MS = 900; // brief "searching" beat before the transition

export default function GeoWagerModal({ onClose }) {
  const navigate = useNavigate();
  const [entryIndex, setEntryIndex] = useState(DEFAULT_ENTRY_INDEX);
  const [isPrivate, setIsPrivate] = useState(false);
  const [privateMode, setPrivateMode] = useState('create'); // 'create' | 'join'
  const [joinCode, setJoinCode] = useState('');
  const [finding, setFinding] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    initAudio();
    // clear any pending navigation timeout if the modal unmounts early
    // (e.g. the user closes it while "finding" is in progress)
    return () => clearTimeout(timeoutRef.current);
  }, []);

  const entryFee = ENTRY_STEPS[entryIndex];
  const prizePool = entryFee * 2; // always 1v1

  const stepDown = () => setEntryIndex((i) => Math.max(0, i - 1));
  const stepUp = () => setEntryIndex((i) => Math.min(ENTRY_STEPS.length - 1, i + 1));

  const ctaLabel = !isPrivate
    ? 'Find Match'
    : privateMode === 'create'
    ? 'Create Private Lobby'
    : 'Join Lobby';

  const findingLabel = !isPrivate
    ? 'Finding Match...'
    : privateMode === 'create'
    ? 'Creating Lobby...'
    : 'Joining Lobby...';

  const handleQueue = () => {
    if (finding) return;
    playQueueConfirm();
    setFinding(true);

    // Matchmaking isn't built yet — this delay is purely for feel, so the
    // "Find Match" click doesn't feel like an instant page swap. Once real
    // matchmaking exists, this is where the actual queue call would go.
    timeoutRef.current = setTimeout(() => {
      navigate('/geowager', {
        state: {
          entryFee,
          lobbyType: isPrivate ? 'private' : 'public',
          privateMode: isPrivate ? privateMode : null,
          joinCode: isPrivate && privateMode === 'join' ? joinCode : null,
        },
      });
    }, FINDING_DELAY_MS);
  };

  return (
    <div className="auth-modal-backdrop" onClick={finding ? undefined : onClose}>
      <div className="geowager-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-modal-close" onClick={onClose} aria-label="close" disabled={finding}>
          <X size={18} />
        </button>

        <div className="geowager-modal-header">
          <h2>GeoWager</h2>
          <p className="section-sub">Guess the location. Closest guess wins the pool.</p>
        </div>

        <div className="setup-block">
          <label className="setup-label">Entry Fee</label>
          <div className="fee-stepper">
            <button
              className="fee-stepper-btn"
              onClick={stepDown}
              disabled={entryIndex === 0 || finding}
              aria-label="decrease entry fee"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="fee-stepper-value">${entryFee}</span>
            <button
              className="fee-stepper-btn"
              onClick={stepUp}
              disabled={entryIndex === ENTRY_STEPS.length - 1 || finding}
              aria-label="increase entry fee"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {!isPrivate ? (
          <>
            <div className="prize-summary">
              <span>1v1 Prize Pool</span>
              <span className="prize-summary-value">${prizePool}</span>
            </div>

            <button
              className="geowager-cta geowager-cta-active"
              onClick={handleQueue}
              disabled={finding}
            >
              {finding && <span className="geowager-cta-spinner" />}
              {finding ? findingLabel : ctaLabel}
            </button>

            <button
              className="geowager-modal-friends-link"
              onClick={() => setIsPrivate(true)}
              disabled={finding}
            >
              <Users size={14} />
              Playing with a friend? Set up a private match
            </button>
          </>
        ) : (
          <>
            <button
              className="geowager-modal-back-link"
              onClick={() => setIsPrivate(false)}
              disabled={finding}
            >
              <ChevronLeft size={14} />
              Back to public queue
            </button>

            <div className="private-lobby-subtabs">
              <button
                className={`private-subtab${privateMode === 'create' ? ' private-subtab-active' : ''}`}
                onClick={() => setPrivateMode('create')}
                disabled={finding}
              >
                Create
              </button>
              <button
                className={`private-subtab${privateMode === 'join' ? ' private-subtab-active' : ''}`}
                onClick={() => setPrivateMode('join')}
                disabled={finding}
              >
                Join
              </button>
            </div>

            {privateMode === 'create' ? (
              <div className="setup-block">
                <span className="private-lobby-label">Invite Code</span>
                <div className="private-lobby-code-row">
                  <span className="private-lobby-code">GEOW-7XQ2</span>
                  <button className="private-lobby-copy" disabled aria-label="copy code">
                    <Copy size={14} />
                  </button>
                </div>
                <p className="setup-hint">Share this code with a friend to have them join.</p>
              </div>
            ) : (
              <div className="setup-block">
                <span className="private-lobby-label">Enter Code</span>
                <input
                  type="text"
                  className="private-lobby-input"
                  placeholder="e.g. GEOW-7XQ2"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={9}
                  disabled={finding}
                />
              </div>
            )}

            <div className="prize-summary">
              <span>Prize Pool</span>
              <span className="prize-summary-value">${prizePool}</span>
            </div>

            <button
              className="geowager-cta geowager-cta-active"
              onClick={handleQueue}
              disabled={finding}
            >
              {finding && <span className="geowager-cta-spinner" />}
              {finding ? findingLabel : ctaLabel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}