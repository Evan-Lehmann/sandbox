import { ShieldCheck, Clock, Ban, Phone } from 'lucide-react';
import StaticPageLayout from '../components/StaticPageLayout';

const tools = [
  {
    icon: Clock,
    title: 'Deposit Limits',
    body: 'Set a daily, weekly, or monthly cap on how much you can deposit. Coming soon to your account settings.',
  },
  {
    icon: Ban,
    title: 'Self-Exclusion',
    body: 'Temporarily or permanently lock yourself out of your account if you need a break.',
  },
  {
    icon: ShieldCheck,
    title: 'Age Verification',
    body: 'wagerly.gg is intended for adults 18 and older. We verify identity before withdrawals are processed.',
  },
];

export default function ResponsibleGamingPage() {
  return (
    <StaticPageLayout
      title="Responsible Gaming"
      subtitle="Competing for real stakes should stay fun. Here's how we help you keep it that way."
    >
      <div className="helpline-callout">
        <Phone size={20} color="var(--gold)" />
        <div>
          <strong>National Problem Gambling Helpline</strong>
          <p>Call or text 1-800-522-4700 — free, confidential, available 24/7.</p>
        </div>
      </div>

      <div className="rg-tools-grid">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <div className="rg-tool-card" key={t.title}>
              <Icon size={20} color="var(--purple)" />
              <h4>{t.title}</h4>
              <p>{t.body}</p>
            </div>
          );
        })}
      </div>

      <section>
        <h3>Signs to Watch For</h3>
        <ul>
          <li>Spending more than you planned to, or chasing losses</li>
          <li>Depositing money meant for other expenses</li>
          <li>Feeling anxious, irritable, or preoccupied when not playing</li>
          <li>Hiding your play from friends or family</li>
        </ul>
        <p>
          If any of this sounds familiar, we'd encourage you to reach out to the helpline
          above — it's confidential and free.
        </p>
      </section>
    </StaticPageLayout>
  );
}