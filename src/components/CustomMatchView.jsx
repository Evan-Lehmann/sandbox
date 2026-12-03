import { useState, useEffect } from 'react';
import { ArrowLeft, Copy } from 'lucide-react';

// Rendered inline inside the parent's fixed-size setup card. The
// "players in lobby" detail lives in a separate panel the parent
// renders beside the card (see GeoWagerPage's tsetup-lobby-panel) —
// keeping that variable-height content out of this component is what
// stops the card itself from growing/shrinking awkwardly when this
// view is active.
export default function CustomMatchView({ onBack, onStart, onTabChange }) {
  const [tab, setTab] = useState('join'); // 'create' | 'join'
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    onTabChange?.(tab);
  }, [tab, onTabChange]);

  const ctaLabel = tab === 'create' ? 'Create Lobby' : 'Join Lobby';
  const ctaDisabled = tab === 'join' && !joinCode;

  return (
    <div className="custommatch-view">
      <div className="custommatch-header">
        <button className="custommatch-back" onClick={onBack} aria-label="back">
          <ArrowLeft size={16} />
        </button>
        <h2 className="custommatch-title">Custom Match</h2>
      </div>

      <div className="tsetup-lobby-tabs">
        <button
          className={`tsetup-lobby-tab${tab === 'join' ? ' tsetup-lobby-tab-active' : ''}`}
          onClick={() => setTab('join')}
        >
          Join
        </button>
        <button
          className={`tsetup-lobby-tab${tab === 'create' ? ' tsetup-lobby-tab-active' : ''}`}
          onClick={() => setTab('create')}
        >
          Create
        </button>
      </div>

      {tab === 'create' ? (
        <>
          <span className="tsetup-label">Invite Code</span>
          <div className="tsetup-code-row">
            <span className="tsetup-code">TETR-7XQ2</span>
            <button className="tsetup-copy-btn" disabled aria-label="copy code">
              <Copy size={14} />
            </button>
          </div>
          <p className="tsetup-hint">Share this code with a friend to have them join.</p>
        </>
      ) : (
        <>
          <span className="tsetup-label">Enter Code</span>
          <input
            type="text"
            className="tsetup-join-input"
            placeholder="e.g. TETR-7XQ2"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={9}
          />
        </>
      )}

      <button className="tsetup-cta custommatch-cta" disabled={ctaDisabled} onClick={() => onStart(tab)}>
        {ctaLabel}
      </button>
    </div>
  );
}