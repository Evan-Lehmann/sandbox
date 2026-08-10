const footerLinks = [
  'Help Center',
  'Terms of Service',
  'Privacy Policy',
  'Responsible Gaming',
  'Fairness & RNG',
  'Contact Us',
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="page-content">
        <div className="footer-inner">
          <nav className="footer-links-row">
            {footerLinks.map((link) => (
              <button key={link} className="footer-link" disabled>
                {link}
              </button>
            ))}
          </nav>

          <p className="footer-legal">
            Copyright ©{year} wagerly.gg. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}