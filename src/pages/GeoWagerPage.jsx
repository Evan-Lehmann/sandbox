import { useLocation } from 'react-router-dom';

export default function GeoWagerPage() {
  const location = useLocation();
  const settings = location.state; // { entryFee, lobbyType, privateMode, joinCode } | undefined

  return (
    <main className="geowager-page">
      <div className="page-content">
        <div className="geowager-header">
          <h2>GeoWager</h2>
          {settings ? (
            <p className="section-sub">
              ${settings.entryFee} · {settings.lobbyType === 'private' ? 'Private match' : '1v1 Public Queue'}
            </p>
          ) : (
            <p className="section-sub">Guess the location. Closest guess wins the pool.</p>
          )}
        </div>

        <div className="geowager-setup">
          <p className="setup-note">
            The actual match/round experience isn't built yet — this is where the live game
            will render once matchmaking and the round flow are wired up.
          </p>
        </div>
      </div>
    </main>
  );
}