import { useState } from 'react';
import { CreditCard, Wallet, Bitcoin, ShieldCheck, MailWarning, LogIn, FlaskConical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

const quickAmounts = [25, 50, 100, 250, 500];

const paymentMethods = [
  { id: 'card', label: 'Debit / Credit Card', icon: CreditCard },
  { id: 'crypto', label: 'Crypto', icon: Bitcoin },
  { id: 'bank', label: 'Bank Transfer', icon: Wallet },
];

export default function DepositPage() {
  const { isAuthenticated, user, loading, refreshProfile } = useAuth();
  const [amount, setAmount] = useState(50);
  const [method, setMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const isEmailVerified = !!user?.email_confirmed_at;

  const handleTestDeposit = async () => {
    if (!amount || amount <= 0) return;
    setSubmitting(true);
    setResult(null);

    const { error } = await supabase.rpc('dev_add_balance', {
      amount_cents: Math.round(amount * 100),
    });

    setSubmitting(false);

    if (error) {
      setResult({ ok: false, message: error.message });
      return;
    }

    await refreshProfile();
    setResult({ ok: true, message: `$${amount} added to your balance.` });
  };

  if (loading) {
    return (
      <main className="deposit-page">
        <div className="page-content">
          <p className="setup-note">Loading...</p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="deposit-page">
        <div className="page-content">
          <div className="deposit-card deposit-gate">
            <LogIn size={28} color="var(--purple)" />
            <h2>Sign In Required</h2>
            <p className="deposit-subtitle">
              You need an account to deposit funds. Use the Sign In button in the header to
              create one or log in.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (!isEmailVerified) {
    return (
      <main className="deposit-page">
        <div className="page-content">
          <div className="deposit-card deposit-gate">
            <MailWarning size={28} color="var(--gold)" />
            <h2>Verify Your Email</h2>
            <p className="deposit-subtitle">
              We sent a confirmation link to <strong>{user.email}</strong>. Verify your email
              before making a deposit — this helps keep deposits and payouts secure.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="deposit-page">
      <div className="page-content">
        <div className="deposit-card">
          <div className="deposit-test-banner">
            <FlaskConical size={13} />
            Test mode — no real payment is processed
          </div>

          <h2>Deposit Funds</h2>
          <p className="deposit-subtitle">Add money to your wagerly.gg balance</p>

          <label className="deposit-label">Amount</label>
          <div className="amount-input-wrap">
            <span className="amount-prefix">$</span>
            <input
              type="number"
              className="amount-input"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              min="1"
            />
          </div>

          <div className="quick-amounts">
            {quickAmounts.map((val) => (
              <button
                key={val}
                className={`quick-amount${amount === val ? ' quick-amount-active' : ''}`}
                onClick={() => setAmount(val)}
              >
                ${val}
              </button>
            ))}
          </div>

          <label className="deposit-label">Payment Method</label>
          <div className="payment-methods">
            {paymentMethods.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  className={`payment-method${method === m.id ? ' payment-method-active' : ''}`}
                  onClick={() => setMethod(m.id)}
                >
                  <Icon size={18} />
                  {m.label}
                </button>
              );
            })}
          </div>

          {result && (
            <p className={result.ok ? 'auth-modal-status' : 'auth-modal-error'}>
              {result.message}
            </p>
          )}

          <button className="deposit-cta deposit-cta-active" onClick={handleTestDeposit} disabled={submitting}>
            {submitting ? 'Processing...' : `Deposit $${amount || 0}`}
          </button>

          <div className="deposit-trust">
            <ShieldCheck size={14} />
            <span>Real payments aren't connected yet — this simulates a deposit</span>
          </div>
        </div>
      </div>
    </main>
  );
}