const payoutFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  signDisplay: 'always',
  trailingZeroDisplay: 'stripIfInteger',
});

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
  const entries = demoWins.map(({ gameId, player, payout }) => {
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
  });

  return (
    <section className="guest-wins" aria-labelledby="recent-wins-heading">
      <h2 className="guest-home-wrap guest-wins-heading" id="recent-wins-heading">
        Recent wins
      </h2>
      <div
        className="guest-wins-track"
        role="group"
        aria-labelledby="recent-wins-heading"
        tabIndex={0}
      >
        <div className="guest-wins-belt">
          <ul className="guest-wins-list" role="list">{entries}</ul>
          <ul className="guest-wins-list" aria-hidden="true">{entries}</ul>
        </div>
      </div>
    </section>
  );
}
