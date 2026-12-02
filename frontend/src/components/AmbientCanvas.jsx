import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const THEME_CONFIGS = {
  pink: {
    kind: 'petal',
    count: 26,
    colors: ['#F472B6', '#FBCFE8', '#EC4899', '#FDA4AF'],
    speedY: [0.65, 1.5],
    speedX: [-0.45, 0.55],
    size: [6, 13],
    hasWindStreaks: true,
    windColor: 'rgba(244, 114, 182, 0.16)'
  },
  botanical: {
    kind: 'leaf',
    count: 22,
    colors: ['#2D6A4F', '#52B788', '#40916C', '#74C69D'],
    speedY: [0.7, 1.65],
    speedX: [0.35, 1.25],
    size: [7, 14],
    hasWindStreaks: true,
    windColor: 'rgba(82, 183, 136, 0.18)'
  },
  green: {
    kind: 'leaf',
    count: 20,
    colors: ['#16A34A', '#22C55E', '#4ADE80', '#86EFAC'],
    speedY: [0.6, 1.4],
    speedX: [0.6, 1.7],
    size: [6, 12],
    hasWindStreaks: true,
    windColor: 'rgba(34, 197, 94, 0.18)'
  },
  cherry: {
    kind: 'mote',
    count: 22,
    colors: ['#FB7185', '#FDA4AF', '#BE123C', '#FECDD3'],
    speedY: [0.35, 0.9],
    speedX: [-0.25, 0.3],
    size: [3, 7],
    hasWindStreaks: false
  },
  lavender: {
    kind: 'sparkle',
    count: 24,
    colors: ['#A78BFA', '#C4B5FD', '#8B5CF6', '#DDD6FE'],
    speedY: [-0.7, -0.25],
    speedX: [-0.25, 0.25],
    size: [3, 6],
    hasWindStreaks: false
  },
  polo: {
    kind: 'sparkle',
    count: 18,
    colors: ['#D4AF37', '#C9B99A', '#E5D3B3', '#F59E0B'],
    speedY: [-0.55, -0.2],
    speedX: [-0.2, 0.25],
    size: [3, 6],
    hasWindStreaks: false
  },
  matcha: {
    kind: 'leaf',
    count: 18,
    colors: ['#7A9255', '#A3B87C', '#65A30D', '#C99A62'],
    speedY: [0.5, 1.15],
    speedX: [0.2, 0.8],
    size: [5, 11],
    hasWindStreaks: true,
    windColor: 'rgba(122, 146, 85, 0.16)'
  }
};

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function createParticle(cfg, w, h, randomY) {
  const goingUp = cfg.speedY[0] < 0 && cfg.speedY[1] < 0;
  return {
    x: rand(0, w),
    y: randomY ? rand(0, h) : (goingUp ? h + rand(5, 40) : -rand(10, 50)),
    vx: rand(cfg.speedX[0], cfg.speedX[1]),
    vy: rand(cfg.speedY[0], cfg.speedY[1]),
    size: rand(cfg.size[0], cfg.size[1]),
    color: pick(cfg.colors),
    alpha: rand(0.32, 0.68),
    angle: rand(0, Math.PI * 2),
    spin: rand(-0.03, 0.03),
    swayAmp: rand(0.35, 1.2),
    swayPhase: rand(0, Math.PI * 2)
  };
}

function createWindStreak(cfg, w, h, randomX) {
  return {
    x: randomX ? rand(0, w) : -rand(60, 220),
    y: rand(40, Math.max(120, h - 40)),
    len: rand(70, 170),
    speed: rand(2.2, 4.0),
    alpha: rand(0.18, 0.36),
    curve: rand(-12, 12),
    color: cfg.windColor || 'rgba(100,116,139,0.18)'
  };
}

export default function AmbientCanvas() {
  const canvasRef = useRef(null);
  const { theme, ambientEnabled } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cfg = THEME_CONFIGS[theme];

    if (!cfg || theme === 'blue' || theme === 'jiraiya' || !ambientEnabled || reducedMotion) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.display = 'none';
      return undefined;
    }

    const syncSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    canvas.style.display = 'block';

    const particles = Array.from({ length: cfg.count }, () => createParticle(cfg, canvas.width, canvas.height, true));
    const windStreaks = cfg.hasWindStreaks
      ? Array.from({ length: 6 }, () => createWindStreak(cfg, canvas.width, canvas.height, true))
      : [];

    let rafId = 0;
    const ctx = canvas.getContext('2d');

    const step = (ts) => {
      if (!document.hidden && ctx) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        if (cfg.hasWindStreaks) {
          ctx.save();
          ctx.lineCap = 'round';
          windStreaks.forEach((ws, i) => {
            ws.x += ws.speed;
            ws.y += Math.sin(ts * 0.002 + i) * 0.35 + (cfg.kind === 'leaf' ? 0.25 : 0.15);
            if (ws.x > w + 60) {
              windStreaks[i] = createWindStreak(cfg, w, h, false);
              return;
            }
            ctx.globalAlpha = ws.alpha;
            ctx.strokeStyle = ws.color;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(ws.x, ws.y);
            ctx.quadraticCurveTo(ws.x + ws.len * 0.5, ws.y + ws.curve, ws.x + ws.len, ws.y + 3);
            ctx.stroke();
          });
          ctx.restore();
        }

        particles.forEach((p, i) => {
          p.swayPhase += 0.025;
          p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp * 0.45;
          p.y += p.vy;
          p.angle += p.spin;

          const goUp = cfg.speedY[0] < 0 && cfg.speedY[1] < 0;
          if ((!goUp && (p.y > h + 25 || p.x > w + 50 || p.x < -50)) || (goUp && p.y < -25)) {
            particles[i] = createParticle(cfg, w, h, false);
            return;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;

          if (cfg.kind === 'petal') {
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 0.55);
            ctx.bezierCurveTo(p.size * 0.65, -p.size * 0.25, p.size * 0.55, p.size * 0.55, 0, p.size * 0.65);
            ctx.bezierCurveTo(-p.size * 0.55, p.size * 0.55, -p.size * 0.65, -p.size * 0.25, 0, -p.size * 0.55);
            ctx.fill();
          } else if (cfg.kind === 'leaf') {
            ctx.beginPath();
            ctx.moveTo(0, -p.size * 0.7);
            ctx.quadraticCurveTo(p.size * 0.55, 0, 0, p.size * 0.7);
            ctx.quadraticCurveTo(-p.size * 0.55, 0, 0, -p.size * 0.7);
            ctx.fill();
          } else if (cfg.kind === 'sparkle') {
            const r = p.size * (0.75 + 0.3 * Math.sin(ts * 0.004 + p.swayPhase));
            ctx.globalAlpha = p.alpha * 0.85;
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.lineTo(r * 0.35, -r * 0.35);
            ctx.lineTo(r, 0);
            ctx.lineTo(r * 0.35, r * 0.35);
            ctx.lineTo(0, r);
            ctx.lineTo(-r * 0.35, r * 0.35);
            ctx.lineTo(-r, 0);
            ctx.lineTo(-r * 0.35, -r * 0.35);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(ts * 0.003 + p.swayPhase));
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
    };
  }, [theme, ambientEnabled]);

  return <canvas id="tf-theme-ambient-canvas" ref={canvasRef} aria-hidden="true" />;
}
