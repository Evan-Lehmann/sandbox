import { Gift, Trophy, Users, Zap, Clock } from 'lucide-react';

const promos = [
  {
    icon: Gift,
    eyebrow: 'Limited Time',
    title: '100% Deposit Match',
    body: 'Double your first deposit, up to $500. Play with house credit on top of your own.',
    accent: 'purple',
    live: false,
  },
  {
    icon: Trophy,
    eyebrow: 'This Weekend',
    title: '$10,000 Tournament',
    body: 'Top 50 players across all games split the prize pool. Entry included with any match played.',
    accent: 'gold',
    live: false,
  },
  {
    icon: Users,
    eyebrow: 'Referral',
    title: 'Give $25, Get $25',
    body: "Invite a friend. You both get credit once they play their first match.",
    accent: 'purple',
    live: false,
  },
  {
    icon: Zap,
    eyebrow: 'New',
    title: 'Turbo Mode',
    body: 'Faster matches, same stakes. Rolling out to select games first.',
    accent: 'gold',
    live: false,
  },
];

export default function PromotionsPage() {
  return (
    <main className="promotions-page">
      <div className="page-content">
        <div className="promo-hero">
          <span className="promo-hero-eyebrow">Promotions</span>
          <h1>More ways to play, more ways to win.</h1>
          <p className="section-sub">
            Deposit bonuses, tournaments, and referral rewards — all landing soon.
          </p>
        </div>

        <div className="promo-grid">
          {promos.map((p) => {
            const Icon = p.icon;
            return (
              <div className={`promo-card promo-card-${p.accent}`} key={p.title}>
                <div className="promo-card-top">
                  <div className={`promo-card-icon promo-card-icon-${p.accent}`}>
                    <Icon size={20} />
                  </div>
                  {!p.live && (
                    <span className="promo-card-badge">
                      <Clock size={11} />
                      Coming Soon
                    </span>
                  )}
                </div>
                <span className="promo-card-eyebrow">{p.eyebrow}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            );
          })}
        </div>

        <div className="promo-footer-note">
          <p>
            New promotions are added regularly. Check back here or watch the banner on the
            homepage for what's currently live.
          </p>
        </div>
      </div>
    </main>
  );
}