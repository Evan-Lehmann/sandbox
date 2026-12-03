export default function GameCard({ title, studio, icon: Icon, thumbnail, badge, live, onSelect }) {
  const handleClick = () => {
    if (!live) return;
    onSelect?.(title);
  };

  return (
    <div
      className={`game-card${live ? '' : ' game-card-disabled'}`}
      onClick={handleClick}
      role="button"
      tabIndex={live ? 0 : -1}
      aria-disabled={!live}
    >
      <div
        className="game-card-thumb"
        style={thumbnail ? { backgroundImage: `url(${thumbnail})` } : undefined}
      >
        {badge && <div className="game-card-badge">{badge}</div>}
        {!thumbnail && Icon && (
          <Icon size={44} strokeWidth={1.5} className="game-card-icon" />
        )}
      </div>
      <div className="game-card-stat">
        <span className="game-card-dot" />
        <span className="game-card-title">{title}</span>
      </div>
    </div>
  );
}