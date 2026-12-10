import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import ChristmasSnowmanRunner from './ChristmasSnowmanRunner';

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
    count: 38,
    colors: ['#0F766E', '#10B981', '#34D399', '#5EEAD4', '#FBBF24'],
    speedY: [0.45, 1.15],
    speedX: [0.45, 1.35],
    size: [5, 12],
    hasWindStreaks: true,
    windColor: 'rgba(20, 184, 166, 0.28)'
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

function drawFlyingSword(ctx, len, color, fastMode = false) {
  const isGold = color === '#FBBF24' || color === '#FEF08A';
  if (fastMode) {
    ctx.strokeStyle = isGold ? 'rgba(251, 191, 36, 0.42)' : 'rgba(45, 212, 191, 0.42)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-len * 2.1, 0);
    ctx.lineTo(-len * 0.35, 0);
    ctx.stroke();

    ctx.strokeStyle = isGold ? 'rgba(251, 191, 36, 0.24)' : 'rgba(94, 234, 212, 0.24)';
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(len * 0.85, 0);
    ctx.lineTo(-len * 0.3, 0);
    ctx.stroke();
  } else {
    // Trailing luminous sword-qi ribbon
    const trailGrad = ctx.createLinearGradient(-len * 2.4, 0, 0, 0);
    trailGrad.addColorStop(0, 'rgba(94, 234, 212, 0)');
    trailGrad.addColorStop(1, isGold ? 'rgba(251, 191, 36, 0.55)' : 'rgba(45, 212, 191, 0.55)');
    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-len * 2.4, 0);
    ctx.lineTo(-len * 0.35, 0);
    ctx.stroke();
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
  }

  // Blade
  ctx.fillStyle = isGold ? '#FEFCE8' : '#ECFEFF';
  ctx.beginPath();
  ctx.moveTo(len * 0.85, 0);
  ctx.lineTo(len * 0.05, -2.6);
  ctx.lineTo(-len * 0.3, -1.6);
  ctx.lineTo(-len * 0.3, 1.6);
  ctx.lineTo(len * 0.05, 2.6);
  ctx.closePath();
  ctx.fill();

  // Golden crossguard & jade hilt
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(-len * 0.34, -5.2, 2.6, 10.4);
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(-len * 0.58, -1.5, len * 0.24, 3);
}

function drawGreatSword(ctx, level, ts) {
  const len = 34 + level * 6.5;
  const bladeWidth = 3.2 + level * 0.48;
  const glowColor = level >= 4 ? '#FBBF24' : level >= 2 ? '#2DD4BF' : '#5EEAD4';

  // Tier 4-5: Spinning celestial halo behind the guard
  if (level >= 4) {
    ctx.save();
    ctx.translate(-len * 0.24, 0);
    ctx.rotate(ts * 0.0022);
    ctx.strokeStyle = level >= 5 ? 'rgba(251, 191, 36, 0.72)' : 'rgba(94, 234, 212, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 14 + level * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Tier 4-5: Twin energy spirit-wings at crossguard
  if (level >= 4) {
    ctx.save();
    ctx.fillStyle = level >= 5 ? 'rgba(251, 191, 36, 0.34)' : 'rgba(45, 212, 191, 0.3)';
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.28, dir * 4);
      ctx.quadraticCurveTo(-len * 0.52, dir * (16 + level * 2), -len * 0.85, dir * (11 + level));
      ctx.quadraticCurveTo(-len * 0.48, dir * 7, -len * 0.34, dir * 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Main sword blade gradient
  const bladeGrad = ctx.createLinearGradient(-len * 0.35, 0, len * 0.9, 0);
  if (level >= 5) {
    bladeGrad.addColorStop(0, '#FEF3C7');
    bladeGrad.addColorStop(0.5, '#5EEAD4');
    bladeGrad.addColorStop(1, '#FFFFFF');
  } else if (level >= 2) {
    bladeGrad.addColorStop(0, '#99F6E4');
    bladeGrad.addColorStop(0.55, '#ECFEFF');
    bladeGrad.addColorStop(1, '#FFFFFF');
  } else {
    bladeGrad.addColorStop(0, '#CBD5E1');
    bladeGrad.addColorStop(1, '#F8FAFC');
  }

  ctx.save();
  ctx.fillStyle = bladeGrad;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 8 + level * 3.2;
  ctx.beginPath();
  ctx.moveTo(len * 0.92, 0);
  ctx.lineTo(len * 0.16, -bladeWidth);
  ctx.lineTo(-len * 0.3, -bladeWidth * 0.65);
  ctx.lineTo(-len * 0.3, bladeWidth * 0.65);
  ctx.lineTo(len * 0.16, bladeWidth);
  ctx.closePath();
  ctx.fill();

  // Tier 1+: Jade spine / golden fuller rune along the blade
  if (level >= 1) {
    ctx.strokeStyle = level >= 3 ? '#FBBF24' : '#0F766E';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-len * 0.22, 0);
    ctx.lineTo(len * 0.66, 0);
    ctx.stroke();
  }

  // Tier 3+: Glowing rune ticks along blade
  if (level >= 3) {
    ctx.fillStyle = '#FDE68A';
    for (let r = 0; r < level; r++) {
      const rx = len * (0.04 + r * 0.12);
      ctx.fillRect(rx, -1.2, 2.5, 2.4);
    }
  }
  ctx.restore();

  // Crossguard (evolves from silver bar -> winged gold -> phoenix crescent)
  ctx.save();
  ctx.fillStyle = level >= 1 ? '#FBBF24' : '#94A3B8';
  ctx.shadowColor = level >= 2 ? '#F59E0B' : 'transparent';
  ctx.shadowBlur = level >= 2 ? 8 : 0;
  if (level >= 3) {
    ctx.beginPath();
    ctx.moveTo(-len * 0.28, 0);
    ctx.quadraticCurveTo(-len * 0.16, -11 - level, -len * 0.36, -12 - level);
    ctx.lineTo(-len * 0.34, 0);
    ctx.lineTo(-len * 0.36, 12 + level);
    ctx.quadraticCurveTo(-len * 0.16, 11 + level, -len * 0.28, 0);
    ctx.fill();
  } else {
    const guardHalf = 6.5 + level * 1.6;
    ctx.fillRect(-len * 0.32, -guardHalf, 3.2, guardHalf * 2);
  }

  // Tier 2+: Golden Core / Jade jewel embedded in guard
  if (level >= 2) {
    ctx.fillStyle = level >= 4 ? '#5EEAD4' : '#F59E0B';
    ctx.beginPath();
    ctx.arc(-len * 0.3, 0, 2.8 + level * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hilt & Jade Pommel
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(-len * 0.56, -1.8, len * 0.24, 3.6);
  ctx.fillStyle = '#FBBF24';
  ctx.beginPath();
  ctx.arc(-len * 0.58, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tier 2+: Orbiting spirit motes / mini swords around the Great Sword
  const orbCount = level >= 5 ? 6 : level >= 4 ? 4 : level >= 3 ? 3 : level >= 2 ? 2 : 0;
  if (orbCount > 0) {
    const orbitRx = 16 + level * 3;
    const orbitRy = 8 + level * 1.4;
    for (let k = 0; k < orbCount; k++) {
      const theta = ts * (0.003 + level * 0.0004) + (Math.PI * 2 * k) / orbCount;
      const ox = -len * 0.05 + Math.cos(theta) * orbitRx;
      const oy = Math.sin(theta) * orbitRy;
      ctx.save();
      ctx.translate(ox, oy);
      if (level >= 3) {
        ctx.rotate(theta + Math.PI / 2);
        ctx.fillStyle = k % 2 === 0 ? '#5EEAD4' : '#FBBF24';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(-3, -1.6);
        ctx.lineTo(-3, 1.6);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#FDE68A';
        ctx.shadowColor = '#FBBF24';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Tier 5: Crackling golden-cyan Dao lightning around the blade
  if (level >= 5 && Math.sin(ts * 0.025) > -0.2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.shadowColor = '#FBBF24';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(-len * 0.25, (Math.random() - 0.5) * 8);
    ctx.lineTo(len * 0.1, (Math.random() - 0.5) * 14);
    ctx.lineTo(len * 0.45, (Math.random() - 0.5) * 12);
    ctx.lineTo(len * 0.82, (Math.random() - 0.5) * 5);
    ctx.stroke();
    ctx.restore();
  }
}

function drawLightningBolt(ctx, x1, y1, x2, y2, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  const segs = 7;
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const jx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 44;
    const jy = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 20;
    ctx.lineTo(jx, jy);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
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
    if (roll < 0.14) {
      variant = 'sword';
      color = pick(['#5EEAD4', '#2DD4BF', '#FBBF24']);
      size = rand(18, 26);
      alpha = rand(0.55, 0.85);
      vx = rand(2.2, 3.6);
      vy = rand(-0.6, -0.18);
    } else if (roll < 0.72) {
      variant = 'bamboo';
      color = pick(['#0F766E', '#15803D', '#10B981', '#34D399']);
      size = rand(7, 14);
      alpha = rand(0.42, 0.76);
      vx = rand(0.5, 1.35);
      vy = rand(0.45, 1.15);
    } else if (roll < 0.9) {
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
    x: variant === 'sword' && !randomY ? -rand(30, 120) : rand(0, w),
    y: randomY ? rand(0, h) : (variant === 'sword' ? rand(h * 0.18, h * 0.92) : (goingUp ? h + rand(5, 40) : -rand(10, 50))),
    vx,
    vy,
    size,
    color,
    alpha,
    variant,
    angle: variant === 'sword' ? Math.atan2(vy, vx) : rand(0, Math.PI * 2),
    spin: variant === 'sword' ? 0 : rand(-0.03, 0.03),
    swayAmp: variant === 'sword' ? 0.15 : rand(0.35, 1.2),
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
  const swordRainRef = useRef(null);
  const ascensionRef = useRef(null);
  const shockwavesRef = useRef([]);
  const snowBurstsRef = useRef([]);
  const pointerRef = useRef({
    targetX: (typeof window !== 'undefined' ? window.innerWidth : 1200) * 0.62,
    targetY: (typeof window !== 'undefined' ? window.innerHeight : 800) * 0.45,
    x: (typeof window !== 'undefined' ? window.innerWidth : 1200) * 0.62,
    y: (typeof window !== 'undefined' ? window.innerHeight : 800) * 0.45,
    angle: -0.45,
    trail: [],
    active: false,
  });
  const [bursting, setBursting] = React.useState(false);
  const [breakthroughBanner, setBreakthroughBanner] = React.useState(null);
  const { theme, ambientEnabled, xianxiaLevel = 0 } = useTheme();
  const xianxiaLevelRef = useRef(xianxiaLevel);
  xianxiaLevelRef.current = xianxiaLevel;

  useEffect(() => {
    const onMove = (e) => {
      pointerRef.current.targetX = e.clientX;
      pointerRef.current.targetY = e.clientY;
      pointerRef.current.active = true;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    let burstTimer = null;
    let bannerTimer = null;

    const spawnSwordPhalanx = (rawLevel) => {
      const level = Math.max(0, Math.min(5, Number(rawLevel || 0)));
      const w = window.innerWidth || 1200;
      const h = window.innerHeight || 800;
      const cx = pointerRef.current.active ? pointerRef.current.targetX : w * 0.56;
      const cy = pointerRef.current.active ? pointerRef.current.targetY : h * 0.48;
      // Progressive sword count per realm: scales dramatically up to 380 screen-flooding swords at level 5
      const phalanxCounts = [22, 46, 84, 140, 220, 380];
      const total = phalanxCounts[level] ?? 380;
      const screenFillCount = level >= 5 ? 200 : level === 4 ? 75 : level === 3 ? 28 : 0;
      const cursorCount = total - screenFillCount;
      const maxDepth = 180 + level * 58;
      const coneScale = 0.68 + level * 0.08;
      const swords = [];

      for (let i = 0; i < total; i++) {
        const isScreenSword = i >= cursorCount;
        const depth = rand(24, maxDepth);
        const coneHalf = 28 + depth * coneScale;
        const offsetX = -depth + rand(-20, 20);
        const offsetY = rand(-coneHalf, coneHalf);
        const angleJitter = rand(-0.12, 0.12);
        const speedMult = rand(0.86, 1.24);
        const baseX = isScreenSword ? rand(w * 0.02, w * 0.98) : cx + offsetX - rand(40, 120);
        const baseY = isScreenSword ? rand(h * 0.04, h * 0.96) : cy + offsetY + rand(-30, 30);
        swords.push({
          followMode: isScreenSword ? 'screen' : 'cursor',
          baseX,
          baseY,
          offsetX,
          offsetY,
          x: baseX,
          y: baseY,
          vx: 0,
          vy: 0,
          heading: -0.15 + angleJitter,
          angleJitter,
          followGain: rand(0.085, 0.21),
          bobPhase: rand(0, Math.PI * 2),
          bobAmp: isScreenSword ? rand(4, 10) : rand(3, 8),
          launchDelay: isScreenSword
            ? 2400 + (baseX / Math.max(1, w)) * 850 + rand(0, 420)
            : 3100 + depth * 1.65 + rand(0, 280),
          launched: false,
          speed: (14.5 + level * 1.6) * speedMult,
          size: (18 + level * 2.4) * rand(0.75, 1.36),
          alpha: rand(0.76, 0.98),
          color:
            level >= 5 && i % 4 === 0
              ? '#FEF08A'
              : i % 3 === 0
                ? '#FBBF24'
                : i % 2 === 0
                  ? '#5EEAD4'
                  : '#2DD4BF',
        });
      }
      swordRainRef.current = {
        startedAt: performance.now(),
        cx,
        cy,
        prevCx: cx,
        prevCy: cy,
        formAngle: -0.15,
        level,
        swords,
      };
      setBursting(true);
      if (burstTimer) window.clearTimeout(burstTimer);
      burstTimer = window.setTimeout(() => setBursting(false), level >= 5 ? 5200 : 4500);
    };

    const spawnScreenAscension = (level) => {
      const w = window.innerWidth || 1200;
      const h = window.innerHeight || 800;
      const total = level >= 5 ? 280 : 140;
      const swords = [];
      for (let i = 0; i < total; i++) {
        const sx = rand(w * 0.01, w * 0.99);
        const sy = rand(h * 0.02, h * 0.98);
        const launchDelay = 800 + (sy / h) * 750 + rand(0, 480);
        const dirAngle = -Math.PI / 2 + (sx - w * 0.5) * 0.0005 + rand(-0.1, 0.1);
        swords.push({
          x: sx,
          y: sy,
          baseY: sy,
          phase: rand(0, Math.PI * 2),
          angle: dirAngle,
          launchDelay,
          launched: false,
          speed: (14.5 + level * 1.7) * rand(0.85, 1.32),
          size: level >= 5 ? rand(20, 44) : rand(18, 35),
          alpha: rand(0.78, 0.98),
          color: i % 3 === 0 ? '#FBBF24' : i % 2 === 0 ? '#5EEAD4' : '#FEF08A',
        });
      }
      ascensionRef.current = {
        startedAt: performance.now(),
        duration: level >= 5 ? 5000 : 3800,
        level,
        swords,
      };
    };

    const onSwordRain = (e) => {
      const level = e?.detail?.level ?? xianxiaLevelRef.current;
      spawnSwordPhalanx(level);
    };

    const onBreakthrough = (e) => {
      const detail = e?.detail || {};
      const level = Math.max(1, Number(detail.level || 1));
      const w = window.innerWidth || 1200;
      const h = window.innerHeight || 800;
      const cx = w * 0.54;
      const cy = h * 0.5;

      const waveCount = level >= 5 ? 6 : level + 1;
      for (let i = 0; i < waveCount; i++) {
        shockwavesRef.current.push({
          cx,
          cy,
          radius: 12,
          maxRadius: Math.max(w, h) * (0.5 + level * 0.14),
          speed: 7.5 + i * 2.4,
          delay: i * 150,
          bornAt: performance.now(),
          color:
            level >= 5
              ? i % 2 === 0
                ? '#FBBF24'
                : '#5EEAD4'
              : level >= 2
                ? i === 0
                  ? '#FBBF24'
                  : '#2DD4BF'
                : '#10B981',
          lineWidth: 2.5 + level * 0.6,
          lightning: level >= 4,
          level,
        });
      }

      spawnSwordPhalanx(level);
      if (level >= 4) {
        spawnScreenAscension(level);
      }

      setBursting(true);
      if (burstTimer) window.clearTimeout(burstTimer);
      burstTimer = window.setTimeout(() => setBursting(false), level >= 5 ? 4500 : 3000);

      setBreakthroughBanner({
        level,
        titleVi: detail.titleVi || '',
        titleEn: detail.titleEn || '',
      });
      if (bannerTimer) window.clearTimeout(bannerTimer);
      bannerTimer = window.setTimeout(() => setBreakthroughBanner(null), level >= 5 ? 3800 : 2900);
    };

    const onSnowBurst = (e) => {
      const detail = e?.detail || {};
      const bx = Number.isFinite(detail.x) ? detail.x : (window.innerWidth || 1000) * 0.5;
      const by = Number.isFinite(detail.y) ? detail.y : (window.innerHeight || 700) - 24;
      const count = Math.min(48, Math.max(8, Number(detail.count || 20)));
      const burstColors = ['#FFFFFF', '#E0F2FE', '#7DD3FC', '#FBBF24', '#F87171'];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
        const speed = 2.6 + Math.random() * 5.2;
        snowBurstsRef.current.push({
          x: bx + (Math.random() - 0.5) * 18,
          y: by + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 3 + Math.random() * 4.5,
          life: 1,
          decay: 0.014 + Math.random() * 0.012,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.12,
          color: burstColors[i % burstColors.length],
          crystal: i % 3 === 0,
        });
      }
      if (snowBurstsRef.current.length > 160) {
        snowBurstsRef.current = snowBurstsRef.current.slice(-160);
      }
    };

    window.addEventListener('jiraiya-xianxia-sword-rain', onSwordRain);
    window.addEventListener('jiraiya-xianxia-breakthrough', onBreakthrough);
    window.addEventListener('jiraiya-xmas-snowburst', onSnowBurst);
    return () => {
      window.removeEventListener('jiraiya-xianxia-sword-rain', onSwordRain);
      window.removeEventListener('jiraiya-xianxia-breakthrough', onBreakthrough);
      window.removeEventListener('jiraiya-xmas-snowburst', onSnowBurst);
      if (burstTimer) window.clearTimeout(burstTimer);
      if (bannerTimer) window.clearTimeout(bannerTimer);
    };
  }, []);

  useEffect(() => {
    swordRainRef.current = null;
    ascensionRef.current = null;
    shockwavesRef.current = [];
    snowBurstsRef.current = [];
    if (theme !== 'green') setBreakthroughBanner(null);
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
    const ambientSwords = [];
    const spawnAmbientSword = (w, h, randomX) => {
      const lvl = Math.max(0, Math.min(5, xianxiaLevelRef.current || 0));
      const vx = rand(2.3 + lvl * 0.32, 3.8 + lvl * 0.45);
      const vy = rand(-0.65, -0.15);
      return {
        x: randomX ? rand(0, w) : -rand(30, 180),
        y: rand(h * 0.08, h * 0.94),
        vx,
        vy,
        size: rand(17 + lvl * 1.4, 25 + lvl * 2.2),
        alpha: rand(0.42, 0.78 + lvl * 0.03),
        color: lvl >= 4 ? pick(['#FBBF24', '#5EEAD4', '#FEF08A']) : pick(['#5EEAD4', '#2DD4BF', '#FBBF24']),
        angle: Math.atan2(vy, vx),
      };
    };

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

        if (shockwavesRef.current.length > 0) {
          const nowPerf = performance.now();
          shockwavesRef.current = shockwavesRef.current.filter((sw) => {
            const elapsed = nowPerf - sw.bornAt - sw.delay;
            if (elapsed < 0) return true;
            sw.radius += sw.speed;
            const progress = sw.radius / sw.maxRadius;
            if (progress >= 1) return false;

            ctx.save();
            ctx.globalAlpha = Math.max(0, (1 - progress) * 0.85);
            ctx.strokeStyle = sw.color;
            ctx.lineWidth = sw.lineWidth * (1 - progress * 0.5);
            ctx.shadowColor = sw.color;
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(sw.cx, sw.cy, sw.radius, 0, Math.PI * 2);
            ctx.stroke();

            if (sw.lightning && elapsed < 520) {
              const bolts = sw.level >= 5 ? 4 : 2;
              for (let b = 0; b < bolts; b++) {
                const a = (Math.PI * 2 * b) / bolts + elapsed * 0.01;
                drawLightningBolt(
                  ctx,
                  sw.level >= 5 ? sw.cx + (Math.random() - 0.5) * 260 : sw.cx,
                  sw.level >= 5 ? 0 : sw.cy,
                  sw.cx + Math.cos(a) * Math.min(sw.radius, 240),
                  sw.cy + Math.sin(a) * Math.min(sw.radius, 200),
                  b % 2 === 0 ? '#FBBF24' : '#5EEAD4'
                );
              }
            }
            ctx.restore();
            return true;
          });
        }

        if (ascensionRef.current) {
          const asc = ascensionRef.current;
          const elapsed = performance.now() - asc.startedAt;
          const totalDur = asc.duration;
          const envAlpha = elapsed < 400 ? elapsed / 400 : Math.max(0, 1 - (elapsed - (totalDur - 900)) / 900);

          if (envAlpha > 0.02) {
            // 1. Full-screen Golden-Jade Heaven Wash & Descending God-Ray Pillars
            const bgWash = ctx.createRadialGradient(w * 0.52, h * 0.45, 20, w * 0.52, h * 0.45, Math.max(w, h) * 0.75);
            bgWash.addColorStop(0, `rgba(251, 191, 36, ${0.22 * envAlpha})`);
            bgWash.addColorStop(0.45, `rgba(45, 212, 191, ${0.14 * envAlpha})`);
            bgWash.addColorStop(1, 'rgba(15, 118, 110, 0)');
            ctx.fillStyle = bgWash;
            ctx.fillRect(0, 0, w, h);

            const pillars = asc.level >= 5 ? 7 : 4;
            for (let pIdx = 0; pIdx < pillars; pIdx++) {
              const px = ((pIdx + 0.5) / pillars) * w + Math.sin(elapsed * 0.002 + pIdx) * 18;
              const pw = (asc.level >= 5 ? 70 : 50) + (pIdx % 2) * 30;
              const pGrad = ctx.createLinearGradient(px, 0, px, h);
              pGrad.addColorStop(0, `rgba(254, 240, 138, ${0.26 * envAlpha})`);
              pGrad.addColorStop(0.55, `rgba(94, 234, 212, ${0.14 * envAlpha})`);
              pGrad.addColorStop(1, 'rgba(15, 118, 110, 0)');
              ctx.fillStyle = pGrad;
              ctx.fillRect(px - pw / 2, 0, pw, h);
            }

            // 2. Screen-Spanning Celestial Bagua & Star Pháp Trận
            const maxR = Math.min(w, h) * (asc.level >= 5 ? 0.46 : 0.36);
            ctx.save();
            ctx.translate(w * 0.52, h * 0.5);
            ctx.globalAlpha = envAlpha * 0.72;
            ctx.save();
            ctx.rotate(elapsed * 0.0012);
            ctx.strokeStyle = '#FBBF24';
            ctx.lineWidth = 2.2;
            ctx.shadowColor = '#FBBF24';
            ctx.shadowBlur = 24;
            ctx.setLineDash([14, 8]);
            ctx.beginPath();
            ctx.arc(0, 0, maxR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.beginPath();
            for (let v = 0; v < 8; v++) {
              const a = (Math.PI * 2 * v) / 8;
              const vx = Math.cos(a) * maxR * 0.92;
              const vy = Math.sin(a) * maxR * 0.92;
              if (v === 0) ctx.moveTo(vx, vy);
              else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();

            ctx.save();
            ctx.rotate(-elapsed * 0.0018);
            ctx.strokeStyle = '#5EEAD4';
            ctx.lineWidth = 1.8;
            ctx.shadowColor = '#5EEAD4';
            ctx.shadowBlur = 18;
            ctx.beginPath();
            ctx.arc(0, 0, maxR * 0.68, 0, Math.PI * 2);
            ctx.stroke();
            for (let t = 0; t < 2; t++) {
              ctx.beginPath();
              for (let k = 0; k < 3; k++) {
                const a = (Math.PI * 2 * k) / 3 + t * Math.PI;
                const tx = Math.cos(a) * maxR * 0.65;
                const ty = Math.sin(a) * maxR * 0.65;
                if (k === 0) ctx.moveTo(tx, ty);
                else ctx.lineTo(tx, ty);
              }
              ctx.closePath();
              ctx.stroke();
            }
            ctx.restore();
            ctx.restore();

            // 3. Cửu Thiên Lôi Kiếp lightning arcs during initial burst
            if (asc.level >= 5 && elapsed < 1400 && Math.floor(elapsed / 80) % 2 === 0) {
              drawLightningBolt(ctx, w * 0.18, 0, w * 0.48, h * 0.45, '#FDE047');
              drawLightningBolt(ctx, w * 0.84, 0, w * 0.56, h * 0.48, '#5EEAD4');
            }
          }

          // 4. Full-Screen Immortal Sword Torrent (Vạn Kiếm Triều Tông)
          let ascActive = 0;
          const ascFast = asc.swords.length > 90;
          asc.swords.forEach((sw) => {
            if (elapsed < sw.launchDelay) {
              ascActive++;
              const appear = Math.min(1, elapsed / 380);
              const bobY = sw.baseY + Math.sin(elapsed * 0.007 + sw.phase) * 5;
              ctx.save();
              ctx.translate(sw.x, bobY);
              ctx.rotate(sw.angle);
              ctx.globalAlpha = appear * sw.alpha;
              drawFlyingSword(ctx, sw.size, sw.color, ascFast);
              ctx.restore();
            } else {
              sw.x += Math.cos(sw.angle) * sw.speed;
              sw.y += Math.sin(sw.angle) * sw.speed;
              if (sw.x > -160 && sw.x < w + 160 && sw.y > -160 && sw.y < h + 160) {
                ascActive++;
                ctx.save();
                ctx.translate(sw.x, sw.y);
                ctx.rotate(sw.angle);
                ctx.globalAlpha = sw.alpha;
                drawFlyingSword(ctx, sw.size * 1.25, sw.color, ascFast);
                ctx.restore();
              }
            }
          });

          if (ascActive === 0 && envAlpha <= 0.02) {
            ascensionRef.current = null;
          }
        }

        if (swordRainRef.current) {
          const sr = swordRainRef.current;
          const ptr = pointerRef.current;
          const moveDx = ptr.targetX - sr.prevCx;
          const moveDy = ptr.targetY - sr.prevCy;
          sr.prevCx = sr.cx;
          sr.prevCy = sr.cy;
          sr.cx += (ptr.targetX - sr.cx) * 0.16;
          sr.cy += (ptr.targetY - sr.cy) * 0.16;

          const moveMag = Math.hypot(moveDx, moveDy);
          if (moveMag > 1.8) {
            const targetAngle = Math.atan2(moveDy, moveDx);
            let diff = targetAngle - sr.formAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            sr.formAngle += diff * 0.18;
          } else {
            const restAngle = -0.15;
            let diff = restAngle - sr.formAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            sr.formAngle += diff * 0.05;
          }

          const elapsed = performance.now() - sr.startedAt;
          const gateAlpha = elapsed < 300 ? elapsed / 300 : elapsed < 3500 ? 0.65 : Math.max(0, 0.65 - (elapsed - 3500) / 700);

          if (gateAlpha > 0.02) {
            ctx.save();
            const auraGrad = ctx.createRadialGradient(sr.cx, sr.cy, 8, sr.cx, sr.cy, 175 + sr.level * 12);
            auraGrad.addColorStop(0, `rgba(94, 234, 212, ${0.24 * gateAlpha})`);
            auraGrad.addColorStop(0.5, `rgba(251, 191, 36, ${0.1 * gateAlpha})`);
            auraGrad.addColorStop(1, 'rgba(15, 118, 110, 0)');
            ctx.fillStyle = auraGrad;
            ctx.beginPath();
            ctx.arc(sr.cx, sr.cy, 175 + sr.level * 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          const cosA = Math.cos(sr.formAngle);
          const sinA = Math.sin(sr.formAngle);
          const srFast = sr.swords.length > 90;
          let activeCount = 0;
          sr.swords.forEach((sw) => {
            if (elapsed < sw.launchDelay) {
              activeCount++;
              if (sw.followMode === 'screen') {
                const gatherScale = Math.min(1, elapsed / 360);
                const bob = Math.sin(elapsed * 0.006 + sw.bobPhase) * sw.bobAmp;
                sw.x = sw.baseX + Math.cos(elapsed * 0.003 + sw.bobPhase) * 6;
                sw.y = sw.baseY + bob;
                const targetHeading = sr.formAngle + sw.angleJitter;
                let hDiff = targetHeading - sw.heading;
                while (hDiff > Math.PI) hDiff -= Math.PI * 2;
                while (hDiff < -Math.PI) hDiff += Math.PI * 2;
                sw.heading += hDiff * 0.16;

                ctx.save();
                ctx.translate(sw.x, sw.y);
                ctx.rotate(sw.heading);
                ctx.globalAlpha = gatherScale * sw.alpha;
                drawFlyingSword(ctx, sw.size, sw.color, srFast);
                ctx.restore();
              } else {
                const gatherScale = Math.min(1, elapsed / 260);
                const bob = Math.sin(elapsed * 0.0055 + sw.bobPhase) * sw.bobAmp;
                const rx = sw.offsetX * gatherScale;
                const ry = (sw.offsetY + bob) * gatherScale;
                const tx = sr.cx + rx * cosA - ry * sinA;
                const ty = sr.cy + rx * sinA + ry * cosA;
                sw.vx = (tx - sw.x) * sw.followGain;
                sw.vy = (ty - sw.y) * sw.followGain;
                sw.x += sw.vx;
                sw.y += sw.vy;
                const velMag = Math.hypot(sw.vx, sw.vy);
                const targetHeading = velMag > 3.5 ? Math.atan2(sw.vy, sw.vx) : sr.formAngle + sw.angleJitter;
                let hDiff = targetHeading - sw.heading;
                while (hDiff > Math.PI) hDiff -= Math.PI * 2;
                while (hDiff < -Math.PI) hDiff += Math.PI * 2;
                sw.heading += hDiff * 0.22;

                ctx.save();
                ctx.translate(sw.x, sw.y);
                ctx.rotate(sw.heading);
                ctx.globalAlpha = gatherScale * sw.alpha;
                drawFlyingSword(ctx, sw.size, sw.color, srFast);
                ctx.restore();
              }
            } else {
              if (!sw.launched) {
                sw.launched = true;
                const shootAngle = sr.formAngle + sw.angleJitter * 1.4;
                sw.vx = Math.cos(shootAngle) * sw.speed;
                sw.vy = Math.sin(shootAngle) * sw.speed;
                sw.heading = shootAngle;
              }
              sw.x += sw.vx;
              sw.y += sw.vy;
              if (sw.x > -180 && sw.x < w + 180 && sw.y > -180 && sw.y < h + 180) {
                activeCount++;
                ctx.save();
                ctx.translate(sw.x, sw.y);
                ctx.rotate(sw.heading);
                ctx.globalAlpha = sw.alpha;
                drawFlyingSword(ctx, sw.size * 1.2, sw.color, srFast);
                ctx.restore();
              }
            }
          });
          if (activeCount === 0 && gateAlpha <= 0.02) {
            swordRainRef.current = null;
          }
        }

        // Level-scaled ambient spirit swords gliding across the Xianxia sky
        if (cfg.kind === 'xianxia') {
          const lvl = Math.max(0, Math.min(5, xianxiaLevelRef.current || 0));
          const ambientTargets = [2, 6, 12, 20, 32, 48];
          const targetCount = ambientTargets[lvl] ?? 48;
          while (ambientSwords.length < targetCount) {
            ambientSwords.push(spawnAmbientSword(w, h, ambientSwords.length < targetCount * 0.6));
          }
          if (ambientSwords.length > targetCount) {
            ambientSwords.length = targetCount;
          }
          const ambientFast = targetCount > 24;
          ambientSwords.forEach((sw, idx) => {
            sw.x += sw.vx;
            sw.y += sw.vy;
            if (sw.x > w + 120 || sw.y < -60) {
              ambientSwords[idx] = spawnAmbientSword(w, h, false);
              return;
            }
            ctx.save();
            ctx.translate(sw.x, sw.y);
            ctx.rotate(sw.angle);
            ctx.globalAlpha = sw.alpha;
            drawFlyingSword(ctx, sw.size, sw.color, ambientFast);
            ctx.restore();
          });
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
            if (p.variant === 'sword') {
              ctx.rotate(-p.angle + Math.atan2(p.vy, p.vx));
              drawFlyingSword(ctx, p.size, p.color);
            } else if (p.variant === 'bamboo') {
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

        // Interactive Christmas snow burst confetti from snowman & snowball clicks
        if (cfg.kind === 'christmas' && snowBurstsRef.current.length > 0) {
          snowBurstsRef.current = snowBurstsRef.current.filter((sb) => {
            sb.x += sb.vx;
            sb.y += sb.vy;
            sb.vy += 0.14;
            sb.vx *= 0.99;
            sb.angle += sb.spin;
            sb.life -= sb.decay;
            if (sb.life <= 0) return false;
            ctx.save();
            ctx.translate(sb.x, sb.y);
            ctx.rotate(sb.angle);
            ctx.globalAlpha = Math.max(0, sb.life);
            ctx.fillStyle = sb.color;
            ctx.strokeStyle = sb.color;
            ctx.shadowColor = sb.color === '#FFFFFF' ? '#7DD3FC' : sb.color;
            ctx.shadowBlur = 8;
            if (sb.crystal) {
              drawSnowflakeCrystal(ctx, sb.size * 1.15);
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, sb.size * 0.58, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            return true;
          });
        }

        // Cursor-Following Great Sword (Đại Kiếm Ngự Không tiến hóa theo cấp)
        if (cfg.kind === 'xianxia') {
          const ptr = pointerRef.current;
          const hoverOffsetX = 24;
          const hoverOffsetY = 20 + Math.sin(ts * 0.004) * 5;
          const gx = ptr.targetX + hoverOffsetX;
          const gy = ptr.targetY + hoverOffsetY;
          const dx = gx - ptr.x;
          const dy = gy - ptr.y;
          ptr.x += dx * 0.12;
          ptr.y += dy * 0.12;
          const speed = Math.hypot(dx, dy);
          if (speed > 2.2) {
            const targetAngle = Math.atan2(dy, dx);
            let diff = targetAngle - ptr.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            ptr.angle += diff * 0.2;
          } else {
            const idleAngle = -0.55 + Math.sin(ts * 0.0025) * 0.08;
            let diff = idleAngle - ptr.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            ptr.angle += diff * 0.06;
          }

          const lvl = xianxiaLevelRef.current;
          ptr.trail.push({ x: ptr.x, y: ptr.y });
          const maxTrail = 10 + lvl * 2;
          if (ptr.trail.length > maxTrail) ptr.trail.shift();

          if (ptr.trail.length > 2) {
            for (let t = 1; t < ptr.trail.length; t++) {
              const frac = t / ptr.trail.length;
              ctx.save();
              ctx.strokeStyle =
                lvl >= 4
                  ? `rgba(251, 191, 36, ${frac * 0.48})`
                  : lvl >= 2
                    ? `rgba(45, 212, 191, ${frac * 0.45})`
                    : `rgba(94, 234, 212, ${frac * 0.3})`;
              ctx.lineWidth = frac * (2.5 + lvl * 0.9);
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(ptr.trail[t - 1].x, ptr.trail[t - 1].y);
              ctx.lineTo(ptr.trail[t].x, ptr.trail[t].y);
              ctx.stroke();
              ctx.restore();
            }
          }

          ctx.save();
          ctx.translate(ptr.x, ptr.y);
          ctx.rotate(ptr.angle);
          drawGreatSword(ctx, lvl, ts);
          ctx.restore();
        }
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
        <>
          {breakthroughBanner && (
            <div className={`xianxia-breakthrough-banner level-${breakthroughBanner.level}`} aria-live="polite">
              <div className="xianxia-bt-kicker">
                {breakthroughBanner.level >= 5
                  ? '⚡ CỬU THIÊN LÔI KIẾP · PHI THĂNG ⚡'
                  : breakthroughBanner.level >= 3
                    ? '✦ THẦN THÔNG ĐỘT PHÁ ✦'
                    : '❖ ĐỘT PHÁ CẢNH GIỚI ❖'}
              </div>
              <div className="xianxia-bt-title">{breakthroughBanner.titleVi || breakthroughBanner.titleEn}</div>
            </div>
          )}

          {/* Pháp Trận Bát Quái Ngũ Hành trung tâm */}
          <div className={`xianxia-center-array ${bursting ? 'bursting' : ''}`} aria-hidden="true">
            <svg viewBox="0 0 420 420" width="420" height="420" fill="none">
              <g transform="translate(210, 210)">
                <g className="xianxia-array-outer">
                  <circle cx="0" cy="0" r="196" stroke="#0F766E" strokeWidth="1.5" strokeDasharray="10 6" strokeOpacity="0.65" />
                  <circle cx="0" cy="0" r="174" stroke="#D4AF37" strokeWidth="1.2" strokeOpacity="0.6" />
                  <polygon
                    points="0,-188 133,-133 188,0 133,133 0,188 -133,133 -188,0 -133,-133"
                    stroke="#0F766E"
                    strokeWidth="1.4"
                    strokeOpacity="0.55"
                    fill="none"
                  />
                  {Array.from({ length: 8 }, (_, idx) => (
                    <g key={idx} transform={`rotate(${idx * 45})`}>
                      <line x1="-14" y1="-162" x2="14" y2="-162" stroke="#D4AF37" strokeWidth="2.2" strokeOpacity="0.7" />
                      <line x1="-14" y1="-155" x2="14" y2="-155" stroke="#0F766E" strokeWidth="1.8" strokeOpacity="0.6" />
                      <circle cx="0" cy="-188" r="4" fill="#5EEAD4" fillOpacity="0.7" />
                    </g>
                  ))}
                </g>
                <g className="xianxia-array-inner">
                  <circle cx="0" cy="0" r="126" stroke="#14B8A6" strokeWidth="1.3" strokeDasharray="5 5" strokeOpacity="0.6" />
                  <polygon points="0,-122 106,61 -106,61" stroke="#D4AF37" strokeWidth="1.3" strokeOpacity="0.6" fill="none" />
                  <polygon points="0,122 106,-61 -106,-61" stroke="#0F766E" strokeWidth="1.3" strokeOpacity="0.6" fill="none" />
                  <circle cx="0" cy="0" r="56" stroke="#D4AF37" strokeWidth="1.1" strokeOpacity="0.55" />
                  <path d="M0,-56 A28,28 0 0,1 0,0 A28,28 0 0,0 0,56 A56,56 0 0,1 0,-56 Z" fill="#0F766E" fillOpacity="0.18" />
                </g>
              </g>
            </svg>
          </div>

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
        </>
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

          <ChristmasSnowmanRunner />
        </>
      )}
    </>
  );
}
