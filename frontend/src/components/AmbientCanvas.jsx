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
    kind: 'xianxia',
    count: 34,
    colors: ['#0F766E', '#10B981', '#34D399', '#5EEAD4', '#FBBF24'],
    speedY: [0.45, 1.15],
    speedX: [0.45, 1.35],
    size: [5, 12],
    hasWindStreaks: true,
    windColor: 'rgba(20, 184, 166, 0.26)'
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
  const goingUpDefault = cfg.speedY[0] < 0 && cfg.speedY[1] < 0;
  let variant = 'default';
  let color = pick(cfg.colors);
  let size = rand(cfg.size[0], cfg.size[1]);
  let alpha = rand(0.32, 0.68);
  let vx = rand(cfg.speedX[0], cfg.speedX[1]);
  let vy = rand(cfg.speedY[0], cfg.speedY[1]);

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
  } else if (cfg.kind === 'xianxia') {
    const roll = Math.random();
    if (roll < 0.56) {
      variant = 'bamboo';
      color = pick(['#0F766E', '#15803D', '#10B981', '#34D399']);
      size = rand(7, 14);
      alpha = rand(0.42, 0.76);
      vx = rand(0.5, 1.35);
      vy = rand(0.45, 1.15);
    } else if (roll < 0.88) {
      variant = 'qi';
      color = pick(['#5EEAD4', '#2DD4BF', '#99F6E4']);
      size = rand(2.2, 4.8);
      alpha = rand(0.45, 0.82);
      vx = rand(-0.22, 0.35);
      vy = rand(-0.85, -0.3);
    } else {
      variant = 'goldqi';
      color = pick(['#FBBF24', '#FDE68A']);
      size = rand(3.5, 6.5);
      alpha = rand(0.45, 0.8);
      vx = rand(-0.2, 0.3);
      vy = rand(-0.65, -0.25);
    }
  }

  const goingUp = goingUpDefault || vy < 0;
  return {
    x: rand(0, w),
    y: randomY ? rand(0, h) : (goingUp ? h + rand(5, 40) : -rand(10, 50)),
    vx,
    vy,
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

          const goUp = p.vy < 0;
          if ((!goUp && (p.y > h + 25 || p.x > w + 50 || p.x < -50)) || (goUp && p.y < -25)) {
            particles[i] = createParticle(cfg, w, h, false);
            return;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;

          if (cfg.kind === 'xianxia') {
            if (p.variant === 'bamboo') {
              ctx.beginPath();
              ctx.moveTo(0, -p.size * 0.85);
              ctx.quadraticCurveTo(p.size * 0.34, 0, 0, p.size * 0.85);
              ctx.quadraticCurveTo(-p.size * 0.34, 0, 0, -p.size * 0.85);
              ctx.fill();
            } else if (p.variant === 'goldqi') {
              const r = p.size * (0.75 + 0.3 * Math.sin(ts * 0.004 + p.swayPhase));
              ctx.shadowColor = '#FBBF24';
              ctx.shadowBlur = 8;
              ctx.beginPath();
              ctx.moveTo(0, -r);
              ctx.lineTo(r * 0.28, -r * 0.28);
              ctx.lineTo(r, 0);
              ctx.lineTo(r * 0.28, r * 0.28);
              ctx.lineTo(0, r);
              ctx.lineTo(-r * 0.28, r * 0.28);
              ctx.lineTo(-r, 0);
              ctx.lineTo(-r * 0.28, -r * 0.28);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(ts * 0.003 + p.swayPhase));
              ctx.shadowColor = p.color;
              ctx.shadowBlur = 9;
              ctx.beginPath();
              ctx.arc(0, 0, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (cfg.kind === 'christmas') {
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
  const showXianxiaDecor = theme === 'green' && ambientEnabled;
  const bulbColors = ['#EF4444', '#FBBF24', '#22C55E', '#38BDF8'];

  return (
    <>
      <canvas id="tf-theme-ambient-canvas" ref={canvasRef} aria-hidden="true" />
      {showXianxiaDecor && (
        <div className="xianxia-corner-scene" aria-hidden="true">
          <svg viewBox="0 0 340 210" width="340" height="210" fill="none">
            <defs>
              <linearGradient id="xianxiaMt1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F766E" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#134E4A" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient id="xianxiaMt2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#0F766E" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Linh trận Bát Quái xoay chậm sau đỉnh núi */}
            <g transform="translate(232, 92)">
              <g className="xianxia-formation-ring">
                <circle cx="0" cy="0" r="64" stroke="#0F766E" strokeWidth="1.2" strokeDasharray="6 4" strokeOpacity="0.55" />
                <circle cx="0" cy="0" r="52" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.5" />
                <circle cx="0" cy="0" r="36" stroke="#14B8A6" strokeWidth="1" strokeDasharray="3 5" strokeOpacity="0.55" />
                <polygon
                  points="0,-58 41,-41 58,0 41,41 0,58 -41,41 -58,0 -41,-41"
                  stroke="#0F766E"
                  strokeWidth="1"
                  strokeOpacity="0.45"
                  fill="none"
                />
                <polygon points="0,-42 36,21 -36,21" stroke="#D4AF37" strokeWidth="0.9" strokeOpacity="0.45" fill="none" />
                <polygon points="0,42 36,-21 -36,-21" stroke="#0F766E" strokeWidth="0.9" strokeOpacity="0.45" fill="none" />
              </g>
            </g>

            {/* Sơn thủy mực tàu mờ sương */}
            <path d="M18,210 Q75,132 135,165 T245,112 T340,148 L340,210 Z" fill="url(#xianxiaMt2)" />
            <path d="M85,210 Q150,118 215,152 T340,95 L340,210 Z" fill="url(#xianxiaMt1)" />

            {/* Trúc lâm thanh tao */}
            <g className="xianxia-bamboo-grove" stroke="#0F3D2E" strokeLinecap="round">
              <path d="M276,210 Q272,140 282,42" strokeWidth="3.2" strokeOpacity="0.65" />
              <path d="M298,210 Q302,148 292,58" strokeWidth="2.6" strokeOpacity="0.55" />
              <path d="M316,210 Q320,165 314,82" strokeWidth="2.2" strokeOpacity="0.45" />
              <ellipse cx="268" cy="76" rx="13" ry="3.2" transform="rotate(-24 268 76)" fill="#0F766E" fillOpacity="0.55" stroke="none" />
              <ellipse cx="294" cy="92" rx="14" ry="3.2" transform="rotate(20 294 92)" fill="#15803D" fillOpacity="0.5" stroke="none" />
              <ellipse cx="272" cy="118" rx="12" ry="3" transform="rotate(-18 272 118)" fill="#0D9488" fillOpacity="0.5" stroke="none" />
              <ellipse cx="305" cy="128" rx="13" ry="3" transform="rotate(26 305 128)" fill="#0F766E" fillOpacity="0.45" stroke="none" />
              <ellipse cx="282" cy="52" rx="12" ry="2.8" transform="rotate(-32 282 52)" fill="#10B981" fillOpacity="0.55" stroke="none" />
            </g>
          </svg>
        </div>
      )}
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
