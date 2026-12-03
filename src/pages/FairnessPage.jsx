import { Crown, Ban, Server, Eye } from 'lucide-react';
import StaticPageLayout from '../components/StaticPageLayout';

const principles = [
  {
    icon: Ban,
    title: 'No Random Number Generation',
    body: 'Every wagerly.gg game outcome is determined entirely by player performance. Nothing is decided by a dice roll, shuffle, or RNG of any kind.',
  },
  {
    icon: Crown,
    title: 'Identical Conditions',
    body: 'Both players in a match face the exact same board, puzzle, or challenge. Winning means outperforming your opponent under the same conditions — not getting a luckier draw.',
  },
  {
    icon: Server,
    title: 'Server-Side Scoring',
    body: "Match outcomes are calculated on our servers, not in your browser. A player's device has no ability to alter the result of a match.",
  },
  {
    icon: Eye,
    title: 'Ongoing Review',
    body: "We monitor match data for statistical anomalies — patterns consistent with automated play or external assistance — and review flagged accounts.",
  },
];

export default function FairnessPage() {
  return (
    <StaticPageLayout
      title="Fairness & RNG"
      subtitle="wagerly.gg is a skill-based platform. Here's exactly what that means."
    >
      <div className="fairness-grid">
        {principles.map((p) => {
          const Icon = p.icon;
          return (
            <div className="fairness-card" key={p.title}>
              <Icon size={20} color="var(--purple)" />
              <h4>{p.title}</h4>
              <p>{p.body}</p>
            </div>
          );
        })}
      </div>

      <section>
        <h3>Why This Matters</h3>
        <p>
          Games of pure chance are gambling. Games where skill determines the outcome are
          not — and that distinction is the foundation of how wagerly.gg operates. Every
          game on the platform is designed from the ground up with zero chance in the
          scoring path, so the player who performs best wins, every time.
        </p>
      </section>
    </StaticPageLayout>
  );
}