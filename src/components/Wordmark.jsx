import './Wordmark.css';

export default function Wordmark({ compact = false }) {
  return (
    <span className={`wordmark${compact ? ' wordmark-compact' : ''}`} aria-label="Wagerly.gg">
      <img className="wordmark-crown" src="/crown.svg" alt="" />
      <span aria-hidden="true">Wagerly<span className="wordmark-suffix">.gg</span></span>
    </span>
  );
}
