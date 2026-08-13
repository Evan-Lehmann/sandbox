import StaticPageLayout from '../components/StaticPageLayout';

export default function TermsPage() {
  return (
    <StaticPageLayout title="Terms of Service" draftNotice>
      <section>
        <h3>1. Eligibility</h3>
        <p>
          You must be at least 18 years old, or the age of majority in your jurisdiction if
          higher, and physically located in a jurisdiction where skill-based competitive
          wagering is permitted, to create an account or participate in any wagerly.gg
          contest.
        </p>
      </section>

      <section>
        <h3>2. Skill-Based Contests</h3>
        <p>
          All wagerly.gg games are contests of skill. Outcomes are determined solely by
          player performance under identical conditions — no game outcome is determined by
          random chance. Entry fees contributed by participants form a prize pool that is
          distributed to the winning participant(s) according to each game's published
          rules.
        </p>
      </section>

      <section>
        <h3>3. Account Responsibilities</h3>
        <p>
          You are responsible for maintaining the confidentiality of your account
          credentials and for all activity that occurs under your account. You may not
          create more than one account, or use another person's identity, deposit method,
          or account.
        </p>
      </section>

      <section>
        <h3>4. Prohibited Conduct</h3>
        <p>
          Use of automated tools, bots, scripts, external assistance, or any method that
          provides an unfair advantage over other participants is strictly prohibited and
          may result in forfeiture of winnings and account termination.
        </p>
      </section>

      <section>
        <h3>5. Deposits and Withdrawals</h3>
        <p>
          Deposits and withdrawals are subject to identity verification. wagerly.gg reserves
          the right to request additional verification before processing a withdrawal.
        </p>
      </section>

      <section>
        <h3>6. Changes to These Terms</h3>
        <p>
          These Terms may be updated from time to time. Continued use of wagerly.gg after
          changes take effect constitutes acceptance of the revised Terms.
        </p>
      </section>
    </StaticPageLayout>
  );
}