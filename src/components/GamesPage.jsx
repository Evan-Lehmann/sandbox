import GameCard from './GameCard';

const featuredGames = [
  { title: 'GeoWager', to: '/geowager' },
  { title: 'Checkers', to: '/checkers' },
];

const upcomingGames = ['Subway Skater', 'Golf!', 'Flappy Pigeon', 'Shape Dash', 'Snake'];

export default function GamesPage() {
  return (
    <main className="games-page">
      <section aria-labelledby="featured-games-heading">
        <div className="section-header">
          <h2 id="featured-games-heading">Featured Games</h2>
        </div>
        <ul className="featured-games">
          {featuredGames.map((game) => (
            <GameCard key={game.title} title={game.title} to={game.to} />
          ))}
        </ul>
      </section>

      <section className="upcoming-games-section" aria-labelledby="upcoming-games-heading">
        <h2 id="upcoming-games-heading">Coming Soon</h2>
        <ul className="upcoming-games">
          {upcomingGames.map((title) => <GameCard key={title} title={title} />)}
        </ul>
      </section>
    </main>
  );
}
