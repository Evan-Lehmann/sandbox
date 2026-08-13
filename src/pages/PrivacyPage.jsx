import StaticPageLayout from '../components/StaticPageLayout';

export default function PrivacyPage() {
  return (
    <StaticPageLayout title="Privacy Policy" draftNotice>
      <section>
        <h3>Information We Collect</h3>
        <p>
          We collect information you provide directly, such as your email address and
          username at sign-up, and information required to verify your identity and process
          deposits or withdrawals. We also collect gameplay data — match results, timing,
          and device information — to operate the platform and protect against fraud and
          cheating.
        </p>
      </section>

      <section>
        <h3>How We Use Your Information</h3>
        <p>
          Your information is used to operate your account, process transactions, verify
          your identity and eligibility, prevent fraud, and communicate with you about your
          account or matches.
        </p>
      </section>

      <section>
        <h3>Identity Verification Data</h3>
        <p>
          Where identity verification is required, information you provide is transmitted
          to a third-party verification provider for the purpose of confirming your
          identity and age. We do not retain sensitive identifiers longer than required for
          compliance purposes.
        </p>
      </section>

      <section>
        <h3>Data Sharing</h3>
        <p>
          We do not sell your personal information. We share information with service
          providers (payment processors, identity verification providers) only as necessary
          to operate the platform, and with regulators or law enforcement where legally
          required.
        </p>
      </section>

      <section>
        <h3>Your Rights</h3>
        <p>
          Depending on your location, you may have rights to access, correct, or delete your
          personal information. Contact us via the Help Center to make a request.
        </p>
      </section>
    </StaticPageLayout>
  );
}