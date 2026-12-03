import { useEffect, useRef } from 'react';

const COLORS = ['#7c5cfc', '#f2b84b', '#22d3ee', '#f87171'];
const PARTICLE_COUNT = 60;
const DURATION_MS = 2600;

// Canvas-driven, not CSS-keyframe-driven. This matters: a CSS element
// exists in the DOM (visible, at its default position) the instant it
// mounts, even during its own animation-delay countdown — which is
// exactly what caused the "pops in, then falls" glitch. A canvas particle
// simply isn't drawn until its own physics position says it should be
// visible, so that whole bug class doesn't exist here.
export default function Confetti() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Staggered start heights (well above the visible viewport) rather
    // than a fixed delay — each particle simply takes a different amount
    // of real time to fall into view, no timers to coordinate.
    const particles = Array.from({ length: PARTICLE_COUNT }).map(() => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 400,
      vx: (Math.random() - 0.5) * 2,
      vy: 2 + Math.random() * 2,
      size: 5 + Math.random() * 4,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    let startTime = null;
    let frameId;

    const draw = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025; // gentle gravity acceleration, not a linear fall
        p.rotation += p.rotationSpeed;

        // above the viewport (still falling into view) or gone past the
        // bottom — either way, genuinely not drawn, not just invisible
        if (p.y < -30 || p.y > canvas.height + 30) return;

        const fadeOut = elapsed > DURATION_MS - 500 ? Math.max(0, (DURATION_MS - elapsed) / 500) : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = fadeOut;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size * 0.7, p.size, p.size * 1.4);
        ctx.restore();
      });

      if (elapsed < DURATION_MS) {
        frameId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="win-confetti-canvas" />;
}