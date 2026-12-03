import { NavLink } from 'react-router-dom';

const footerLinks = [
  { label: 'Help Center', to: '/help' },
  { label: 'Terms of Service', to: '/terms' },
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Responsible Gaming', to: '/responsible-gaming' },
  { label: 'Fairness & RNG', to: '/fairness' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="page-content">
        <div className="footer-inner">
          <nav className="footer-links-row">
            {footerLinks.map((link) => (
              <NavLink key={link.label} to={link.to} className="footer-link footer-link-active">
                {link.label}
              </NavLink>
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