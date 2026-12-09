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
    kind: 'mote',
    count: 20,
    colors: ['#8DB9F0', '#F5B69E', '#E9E8F8', '#B8D4F7'],
    speedY: [-0.45, -0.15],
    speedX: [-0.25, 0.25],
    size: [3, 7],
    hasWindStreaks: false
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
    kind: 'sparkle',
    count: 20,
    colors: ['#B9F12F', '#0B3048', '#D9FA7A', '#1E5478'],
    speedY: [-0.55, -0.2],
    speedX: [-0.2, 0.25],
    size: [3, 6],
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
  },
  christmas: {
    kind: 'christmas',
    count: 44,
    colors: ['#FFFFFF', '#E0F2FE', '#BAE6FD', '#FBBF24', '#F87171'],
    speedY: [0.55, 1.45],
    speedX: [-0.35, 0.45],
    size: [3, 10],
    hasWindStreaks: true,
    windColor: 'rgba(186, 230, 253, 0.22)'
  }
};

const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function drawSnowflakeCrystal(ctx, radius) {
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, radius * 0.14);
  for (let arm = 0; arm < 6; arm++) {
    ctx.save();
    ctx.rotate((Math.PI / 3) * arm);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(radius * 0.24, -radius * 0.76);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(-radius * 0.24, -radius * 0.76);
    ctx.stroke();
    ctx.restore();
  }
}

function createParticle(cfg, w, h, randomY) {
  const goingUp = cfg.speedY[0] < 0 && cfg.speedY[1] < 0;
  let variant = 'default';
  let color = pick(cfg.colors);
  let size = rand(cfg.size[0], cfg.size[1]);
  let alpha = rand(0.32, 0.68);
  if (cfg.kind === 'christmas') {
    const roll = Math.random();
    if (roll < 0.34) {
      variant = 'crystal';
      color = pick(['#7DD3FC', '#93C5FD', '#E0F2FE']);
      size = rand(6.5, 11.5);
      alpha = rand(0.55, 0.85);
    } else if (roll < 0.82) {
      variant = 'snowpuff';
      color = pick(['#E0F2FE', '#BAE6FD', '#FFFFFF']);
      size = rand(2.5, 5.5);
      alpha = rand(0.55, 0.88);
    } else {
      variant = 'glint';
      color = pick(['#F59E0B', '#FBBF24', '#EF4444']);
      size = rand(3.5, 6.5);
      alpha = rand(0.45, 0.78);
    }
  }
  return {
    x: rand(0, w),
    y: randomY ? rand(0, h) : (goingUp ? h + rand(5, 40) : -rand(10, 50)),
    vx: rand(cfg.speedX[0], cfg.speedX[1]),
    vy: rand(cfg.speedY[0], cfg.speedY[1]),
    size,
    color,
    alpha,
    variant,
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

          if (cfg.kind === 'christmas') {
            if (p.variant === 'crystal') {
              ctx.strokeStyle = p.color;
              ctx.shadowColor = 'rgba(147, 197, 253, 0.55)';
              ctx.shadowBlur = 4;
              drawSnowflakeCrystal(ctx, p.size);
            } else if (p.variant === 'glint') {
              const r = p.size * (0.75 + 0.35 * Math.sin(ts * 0.005 + p.swayPhase));
              ctx.shadowColor = p.color;
              ctx.shadowBlur = 6;
              ctx.beginPath();
              ctx.moveTo(0, -r);
              ctx.lineTo(r * 0.3, -r * 0.3);
              ctx.lineTo(r, 0);
              ctx.lineTo(r * 0.3, r * 0.3);
              ctx.lineTo(0, r);
              ctx.lineTo(-r * 0.3, r * 0.3);
              ctx.lineTo(-r, 0);
              ctx.lineTo(-r * 0.3, -r * 0.3);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
              ctx.shadowBlur = 6;
              ctx.beginPath();
              ctx.arc(0, 0, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (cfg.kind === 'petal') {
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

  const showChristmasDecor = theme === 'christmas' && ambientEnabled;
  const bulbColors = ['#EF4444', '#FBBF24', '#22C55E', '#38BDF8'];

  return (
    <>
      <canvas id="tf-theme-ambient-canvas" ref={canvasRef} aria-hidden="true" />
      {showChristmasDecor && (
        <>
          <div className="xmas-garland-bar" aria-hidden="true">
            <svg viewBox="0 0 1200 26" preserveAspectRatio="none" className="xmas-garland-svg">
              <path
                d="M0,4 Q75,20 150,4 T300,4 T450,4 T600,4 T750,4 T900,4 T1050,4 T1200,4"
                fill="none"
                stroke="#14532D"
                strokeWidth="2.2"
                strokeOpacity="0.72"
              />
            </svg>
            <div className="xmas-bulbs-row">
              {Array.from({ length: 20 }, (_, idx) => {
                const c = bulbColors[idx % bulbColors.length];
                return (
                  <span
                    key={idx}
                    className={`xmas-bulb xmas-bulb-${idx % 4}`}
                    style={{ '--bulb-color': c, animationDelay: `${(idx % 5) * 0.38}s` }}
                  />
                );
              })}
            </div>
          </div>

          <div className="xmas-corner-scene" aria-hidden="true">
            <svg viewBox="0 0 260 150" width="260" height="150" fill="none">
              <path d="M0,150 Q65,118 140,132 T260,122 L260,150 Z" fill="#E0F2FE" fillOpacity="0.8" />
              <path d="M40,150 Q120,126 260,138 L260,150 Z" fill="#FFFFFF" fillOpacity="0.9" />
              <g transform="translate(178, 22)">
                <polygon points="35,12 10,56 60,56" fill="#166534" />
                <polygon points="35,34 4,84 66,84" fill="#14532D" />
                <polygon points="35,60 -4,114 74,114" fill="#0E3326" />
                <rect x="29" y="114" width="12" height="14" rx="2" fill="#78350F" />
                <polygon points="35,0 38,8 46,8 40,13 42,20 35,16 28,20 30,13 24,8 32,8" fill="#FBBF24" />
                <circle cx="26" cy="48" r="3" fill="#EF4444" />
                <circle cx="44" cy="64" r="3" fill="#FBBF24" />
                <circle cx="22" cy="82" r="3" fill="#38BDF8" />
                <circle cx="48" cy="96" r="3" fill="#EF4444" />
                <circle cx="34" cy="104" r="2.8" fill="#FDE68A" />
              </g>
              <g transform="translate(124, 54) scale(0.7)">
                <polygon points="30,8 8,48 52,48" fill="#15803D" />
                <polygon points="30,30 2,78 58,78" fill="#14532D" />
                <rect x="25" y="78" width="10" height="12" rx="2" fill="#78350F" />
                <circle cx="24" cy="42" r="3" fill="#FBBF24" />
                <circle cx="38" cy="64" r="3" fill="#EF4444" />
              </g>
            </svg>
          </div>
        </>
      )}
    </>
  );
}
