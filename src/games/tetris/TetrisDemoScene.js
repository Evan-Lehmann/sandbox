import Phaser from 'phaser';

// Classic tetromino colors
const COLORS = [0x22d3ee, 0xf2b84b, 0x7c5cfc, 0x4ade80, 0xf87171, 0x60a5fa, 0xfb923c];

export default class TetrisDemoScene extends Phaser.Scene {
  create() {
    const { width, height } = this.sys.game.config;

    // 1) GRAPHICS: a smooth gradient background — Phaser's Graphics API
    // can fill gradients directly, no image asset needed.
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1d1a29, 0x1d1a29, 0x0b0a10, 0x0b0a10, 1);
    bg.fillRect(0, 0, width, height);

    // 2) TWEENS: falling, rotating blocks with eased motion — this is
    // what makes movement feel "designed" instead of linear/robotic.
    for (let i = 0; i < 8; i++) {
      const x = 40 + Math.random() * (width - 80);
      const size = 24;
      const color = COLORS[i % COLORS.length];

      const block = this.add.rectangle(x, -40, size, size, color, 0.9);
      block.setStrokeStyle(2, 0xffffff, 0.15);

      this.tweens.add({
        targets: block,
        y: height + 40,
        angle: 360,
        duration: 3000 + Math.random() * 2500,
        delay: i * 350,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // 3) PARTICLES: a soft glowing burst — cheap, GPU-friendly, and
    // instantly reads as "polished" rather than static.
    const particles = this.add.particles(width / 2, height / 2, undefined, {
      speed: { min: 20, max: 60 },
      scale: { start: 0.4, end: 0 },
      alpha: { start: 0.6, end: 0 },
      lifespan: 1400,
      frequency: 120,
      tint: 0x7c5cfc,
      blendMode: 'ADD',
    });
    particles.createEmitter ? null : null; // (Phaser 3.60+ API, no-op safeguard)

    // Pulsing title text using a simple tween on alpha/scale
    const label = this.add
      .text(width / 2, height / 2, 'Tetris', {
        fontFamily: 'Space Grotesk, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#f5f3fa',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: label,
      scale: { from: 1, to: 1.08 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}