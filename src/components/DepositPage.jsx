import { useState } from 'react';
import { CreditCard, Wallet, Bitcoin, ShieldCheck } from 'lucide-react';

const quickAmounts = [25, 50, 100, 250, 500];

const paymentMethods = [
  { id: 'card', label: 'Debit / Credit Card', icon: CreditCard },
  { id: 'crypto', label: 'Crypto', icon: Bitcoin },
  { id: 'bank', label: 'Bank Transfer', icon: Wallet },
];

export default function DepositPage() {
  const [amount, setAmount] = useState(50);
  const [method, setMethod] = useState('card');

  return (
    <main className="deposit-page">
      <div className="page-content">
        <div className="deposit-card">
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
              min="0"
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

          <button className="deposit-cta" disabled>
            Deposit ${amount || 0}
          </button>

          <div className="deposit-trust">
            <ShieldCheck size={14} />
            <span>Deposits are not yet enabled — coming soon</span>
          </div>
        </div>
      </div>
    </main>
  );
}