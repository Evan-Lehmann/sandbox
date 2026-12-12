import { useEffect, useState } from 'react';
import './HomeStartup.css';

const splashDelay = 120;

export default function HomeStartup({ pending }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => setVisible(true), splashDelay);
    return () => window.clearTimeout(timer);
  }, [pending]);

  if (!visible) return null;

  return (
    <div
      className={`home-startup${pending ? '' : ' home-startup--leaving'}`}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && !pending) setVisible(false);
      }}
    >
      <span className="guest-home-wordmark home-startup-wordmark">
        wagerly<span>.gg</span>
      </span>
    </div>
  );
}
