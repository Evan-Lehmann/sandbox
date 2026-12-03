import { useState } from 'react';
import { ChevronDown, Mail } from 'lucide-react';
import StaticPageLayout from '../components/StaticPageLayout';

const faqs = [
  {
    q: 'How do I deposit funds?',
    a: 'Go to the Deposit page from the header, choose an amount and payment method, and follow the prompts. You\'ll need a verified email before your first deposit.',
  },
  {
    q: 'How are match winners determined?',
    a: 'Every game on wagerly.gg is skill-based — no random number generation is involved. Winners are determined entirely by performance under identical conditions. See our Fairness & RNG page for details.',
  },
  {
    q: 'What happens if I disconnect mid-match?',
    a: 'Once live matches are built out, disconnect handling and forfeiture rules will be published here.',
  },
  {
    q: 'How do I withdraw my winnings?',
    a: 'Withdrawals require identity verification. This flow is still in development — check back soon.',
  },
  {
    q: 'Is my payment information secure?',
    a: 'wagerly.gg does not store your card details directly. Payments are handled by a licensed third-party payment processor.',
  },
  {
    q: 'How do I report a suspected cheater?',
    a: 'A report option will be available on each match once matchmaking is live. For now, use the contact form below.',
  },
];

const topics = ['Account', 'Deposits & Withdrawals', 'Report a Player', 'Something Else'];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="faq-item">
      <button className="faq-question" onClick={() => setOpen((o) => !o)}>
        <span>{q}</span>
        <ChevronDown size={16} className={`faq-chevron${open ? ' faq-chevron-open' : ''}`} />
      </button>
      {open && <p className="faq-answer">{a}</p>}
    </div>
  );
}

export default function HelpCenterPage() {
  const [topic, setTopic] = useState(topics[0]);

  return (
    <StaticPageLayout title="Help Center" subtitle="Common questions, answered.">
      <div className="faq-list">
        {faqs.map((f) => (
          <FaqItem key={f.q} {...f} />
        ))}
      </div>

      <section>
        <h3>Still need help?</h3>
        <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
          <label className="setup-label">Topic</label>
          <div className="setup-option-row contact-topic-row">
            {topics.map((t) => (
              <button
                type="button"
                key={t}
                className={`setup-option${topic === t ? ' setup-option-active' : ''}`}
                onClick={() => setTopic(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="setup-label">Email</label>
          <input type="email" className="private-lobby-input auth-modal-input" required />

          <label className="setup-label">Message</label>
          <textarea className="contact-textarea" rows={5} required />

          <button className="deposit-cta" disabled>
            Send Message
          </button>
          <p className="setup-note">Contact form isn't wired up yet — check back soon.</p>
        </form>

        <div className="contact-alt">
          <Mail size={14} />
          <span>Or email us directly at support@wagerly.gg</span>
        </div>
      </section>
    </StaticPageLayout>
  );
}