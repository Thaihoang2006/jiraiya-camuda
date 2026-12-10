import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

const MESSAGES_VI = [
  'Hihi! Nhột quá! ⛄',
  'Lăn tuyết vui ghê! ❄️',
  'Giáng sinh an lành! 🎄',
  'Tăng tốc lăn tuyết đây~ ✨',
  'Chúc team chạy sprint mượt nhé! 🎁',
];

const MESSAGES_EN = [
  'Hehe! That tickles! ⛄',
  'Rolling snow is fun! ❄️',
  'Merry Christmas! 🎄',
  'Turbo snow roll~ ✨',
  'Have a cozy sprint! 🎁',
];

export default function ChristmasSnowmanRunner() {
  const { session, sidebarCollapsed } = useApp();
  const { isEn } = useLanguage();

  const trackRef = useRef(null);
  const msgTimerRef = useRef(null);
  const stateRef = useRef({
    x: 80,
    dir: 1,
    ballRadius: 11.5,
    ballAngle: 0,
    walkPhase: 0,
    jumpY: 0,
    jumpVy: 0,
    ballBounceY: 0,
    boostTimer: 0,
    happyTimer: 0,
    blinkTimer: 0,
    nextBlinkAt: 3.2,
    puffs: [],
    puffTimer: 0,
  });

  const [renderTick, setRenderTick] = useState(0);
  const [bubble, setBubble] = useState('');
  const [hovered, setHovered] = useState(false);

  const showBubble = (text, duration = 2200) => {
    setBubble(text);
    if (msgTimerRef.current) window.clearTimeout(msgTimerRef.current);
    msgTimerRef.current = window.setTimeout(() => setBubble(''), duration);
  };

  useEffect(() => {
    return () => {
      if (msgTimerRef.current) window.clearTimeout(msgTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return undefined;

    let rafId = 0;
    let lastTs = performance.now();

    const step = (ts) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      if (!document.hidden) {
        const trackW = trackRef.current?.clientWidth || Math.max(320, window.innerWidth - 260);
        const minX = 42;
        const maxX = Math.max(minX + 60, trackW - 98);
        const s = stateRef.current;

        if (s.boostTimer > 0) s.boostTimer = Math.max(0, s.boostTimer - dt);
        if (s.happyTimer > 0) s.happyTimer = Math.max(0, s.happyTimer - dt);

        s.blinkTimer += dt;
        if (s.blinkTimer >= s.nextBlinkAt) {
          if (s.blinkTimer >= s.nextBlinkAt + 0.14) {
            s.blinkTimer = 0;
            s.nextBlinkAt = 2.4 + Math.random() * 2.8;
          }
        }

        const speed = s.boostTimer > 0 ? 112 : 50;
        const dx = s.dir * speed * dt;
        s.x += dx;

        if (s.x >= maxX) {
          s.x = maxX;
          s.dir = -1;
        } else if (s.x <= minX) {
          s.x = minX;
          s.dir = 1;
        }

        s.walkPhase += dt * (s.boostTimer > 0 ? 14 : 7.5);
        s.ballAngle += (dx / Math.max(8, s.ballRadius)) * (180 / Math.PI);

        // Grow snowball smoothly while rolling; auto-reset when it peaks
        s.ballRadius += Math.abs(dx) * 0.011;
        if (s.ballRadius >= 22.8) {
          s.ballRadius = 11.2;
          const rect = trackRef.current?.getBoundingClientRect();
          if (rect) {
            window.dispatchEvent(
              new CustomEvent('jiraiya-xmas-snowburst', {
                detail: {
                  x: rect.left + s.x + (s.dir > 0 ? 64 : -12),
                  y: rect.bottom - 18,
                  count: 24,
                },
              })
            );
          }
        }

        // Jump physics
        if (s.jumpY > 0 || s.jumpVy !== 0) {
          s.jumpY += s.jumpVy * dt;
          s.jumpVy -= 760 * dt;
          if (s.jumpY <= 0) {
            s.jumpY = 0;
            s.jumpVy = 0;
          }
        }

        if (s.ballBounceY > 0) {
          s.ballBounceY = Math.max(0, s.ballBounceY - 42 * dt);
        }

        // Trailing snow puffs behind the ball
        s.puffTimer += dt;
        if (s.puffTimer >= (s.boostTimer > 0 ? 0.11 : 0.22)) {
          s.puffTimer = 0;
          s.puffs.push({
            id: `${ts}-${Math.random()}`,
            x: s.x + (s.dir > 0 ? 48 : 4),
            y: 4 + Math.random() * 5,
            size: 3 + Math.random() * 3.5,
            life: 1,
          });
          if (s.puffs.length > 10) s.puffs.shift();
        }
        s.puffs = s.puffs
          .map((pf) => ({ ...pf, life: pf.life - dt * 1.45, y: pf.y + dt * 6 }))
          .filter((pf) => pf.life > 0);

        setRenderTick((t) => (t + 1) % 100000);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const triggerSnowBurst = (clientX, clientY, count = 22) => {
    window.dispatchEvent(
      new CustomEvent('jiraiya-xmas-snowburst', {
        detail: { x: clientX, y: clientY, count },
      })
    );
  };

  const handleSnowmanClick = (e) => {
    e.stopPropagation();
    const s = stateRef.current;
    s.jumpVy = 250;
    s.boostTimer = 2.4;
    s.happyTimer = 1.8;
    const pool = isEn ? MESSAGES_EN : MESSAGES_VI;
    showBubble(pool[Math.floor(Math.random() * pool.length)]);
    triggerSnowBurst(e.clientX, e.clientY - 14, 24);
  };

  const handleSnowmanDoubleClick = (e) => {
    e.stopPropagation();
    const s = stateRef.current;
    s.dir = -s.dir;
    s.jumpVy = 210;
    showBubble(isEn ? 'Turn around! ⛄💨' : 'Quay đầu lăn tiếp! ⛄💨', 1800);
    triggerSnowBurst(e.clientX, e.clientY - 12, 16);
  };

  const handleSnowballClick = (e) => {
    e.stopPropagation();
    const s = stateRef.current;
    s.ballBounceY = 12;
    s.boostTimer = 2.0;
    s.happyTimer = 1.4;
    if (s.ballRadius >= 20.5) {
      s.ballRadius = 11.2;
      showBubble(isEn ? 'Pop!! Giant snowball! ❄️✨' : 'Bùm!! Quả cầu tuyết khổng lồ! ❄️✨', 2400);
      triggerSnowBurst(e.clientX, e.clientY - 12, 36);
    } else {
      s.ballRadius = Math.min(22.5, s.ballRadius + 3.2);
      showBubble(isEn ? 'Bigger snowball! ⛄❄️' : 'Cục tuyết to hơn rồi! ⛄❄️', 1600);
      triggerSnowBurst(e.clientX, e.clientY - 10, 16);
    }
  };

  const s = stateRef.current;
  const bob = Math.abs(Math.sin(s.walkPhase)) * 3.4;
  const leanDeg = s.dir * (s.boostTimer > 0 ? 7.5 : 4);
  const armPush = Math.sin(s.walkPhase) * 3.5;
  const scarfWave = Math.sin(s.walkPhase * 1.15) * 4;
  const isBlinking = s.blinkTimer >= s.nextBlinkAt && s.happyTimer <= 0;
  const isHappy = s.happyTimer > 0;
  const ballDia = Math.round(s.ballRadius * 2);
  const ballOffsetX = s.dir > 0 ? 45 : -(ballDia - 7);

  const trackLeft = session ? (sidebarCollapsed ? '68px' : '248px') : '0px';

  return (
    <div
      ref={trackRef}
      className="xmas-snowman-track"
      style={{ left: trackLeft }}
      data-tick={renderTick}
      aria-hidden="false"
    >
      {/* Subtle frost snowbank ribbon along bottom edge */}
      <div className="xmas-snow-ground" aria-hidden="true" />

      {/* Mini snow puffs trailing behind the snowball */}
      {s.puffs.map((pf) => (
        <span
          key={pf.id}
          className="xmas-snow-puff"
          style={{
            left: `${pf.x}px`,
            bottom: `${pf.y}px`,
            width: `${pf.size}px`,
            height: `${pf.size}px`,
            opacity: pf.life * 0.85,
          }}
        />
      ))}

      {/* Snowman + Snowball Actor Group */}
      <div
        className="xmas-snowman-actor"
        style={{
          transform: `translate3d(${s.x}px, 0, 0)`,
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {(bubble || hovered) && (
          <div className={`xmas-snowman-bubble ${bubble ? 'active' : 'hint'}`}>
            {bubble || (isEn ? 'Click snowman or snowball! ⛄' : 'Nhấn người tuyết hoặc cục tuyết! ⛄')}
          </div>
        )}

        {/* Rolling Snowball */}
        <button
          type="button"
          className="xmas-snowball-btn"
          onClick={handleSnowballClick}
          title={isEn ? 'Click to grow & pop the snowball!' : 'Nhấn để vo to và làm nổ cục tuyết!'}
          style={{
            left: `${ballOffsetX}px`,
            bottom: `${4 + s.ballBounceY}px`,
            width: `${ballDia}px`,
            height: `${ballDia}px`,
          }}
        >
          <span
            className="xmas-snowball-shadow"
            style={{ width: `${ballDia * 0.86}px`, opacity: Math.max(0.2, 0.55 - s.ballBounceY * 0.02) }}
          />
          <svg
            viewBox="0 0 40 40"
            width={ballDia}
            height={ballDia}
            style={{ transform: `rotate(${s.ballAngle}deg)`, display: 'block', overflow: 'visible' }}
          >
            <defs>
              <radialGradient id="xmasSnowballGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="62%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#93C5FD" />
              </radialGradient>
            </defs>
            <circle cx="20" cy="20" r="18.2" fill="url(#xmasSnowballGrad)" stroke="#64748B" strokeWidth="1.35" />
            {/* Swirl & crystal dots so rolling rotation is clearly visible */}
            <path d="M10,14 Q16,9 23,12" fill="none" stroke="#93C5FD" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M16,28 Q24,31 29,24" fill="none" stroke="#BAE6FD" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="13" cy="24" r="2.2" fill="#FFFFFF" opacity="0.95" />
            <circle cx="26" cy="16" r="1.9" fill="#FFFFFF" opacity="0.9" />
            <circle cx="21" cy="21" r="1.5" fill="#7DD3FC" opacity="0.7" />
          </svg>
        </button>

        {/* Cute Snowman */}
        <button
          type="button"
          className="xmas-snowman-btn"
          onClick={handleSnowmanClick}
          onDoubleClick={handleSnowmanDoubleClick}
          title={
            isEn
              ? 'Click to play · Double-click to turn around!'
              : 'Nhấn để tương tác · Nhấn đúp để quay đầu!'
          }
          style={{
            bottom: `${3 + s.jumpY + bob}px`,
            transform: `scaleX(${s.dir}) rotate(${Math.abs(leanDeg)}deg)`,
          }}
        >
          <span
            className="xmas-snowman-shadow"
            style={{ opacity: Math.max(0.18, 0.55 - (s.jumpY + bob) * 0.015) }}
          />
          <svg viewBox="0 0 64 74" width="52" height="60" style={{ display: 'block', overflow: 'visible' }}>
            <defs>
              <radialGradient id="xmasBodyGrad" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="68%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </radialGradient>
            </defs>

            {/* Back fluttering scarf tail */}
            <path
              d={`M25,38 Q12,${39 + scarfWave * 0.6} 5,${44 + scarfWave} L9,${49 + scarfWave} Q16,${44 + scarfWave * 0.6} 27,42 Z`}
              fill="#DC2626"
              stroke="#7F1D1D"
              strokeWidth="1"
            />
            <path
              d={`M12,${42 + scarfWave * 0.65} L15,${46 + scarfWave * 0.65}`}
              stroke="#FBBF24"
              strokeWidth="2.1"
              strokeLinecap="round"
            />

            {/* Chubby lower belly */}
            <ellipse cx="32" cy="54" rx="16.5" ry="15" fill="url(#xmasBodyGrad)" stroke="#64748B" strokeWidth="1.4" />
            {/* Coal buttons */}
            <circle cx="38" cy="50" r="1.9" fill="#1E293B" />
            <circle cx="39.5" cy="57.5" r="1.9" fill="#1E293B" />

            {/* Cozy scarf collar */}
            <rect x="20" y="35" width="24" height="7" rx="3.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1" />
            <line x1="27" y1="35.5" x2="27" y2="41.5" stroke="#FBBF24" strokeWidth="2.2" />
            <line x1="35" y1="35.5" x2="35" y2="41.5" stroke="#FBBF24" strokeWidth="2.2" />

            {/* Head */}
            <circle cx="33" cy="25" r="12.8" fill="url(#xmasBodyGrad)" stroke="#64748B" strokeWidth="1.4" />

            {/* Rosy cute cheeks */}
            <ellipse cx="31" cy="28.2" rx="2.6" ry="1.5" fill="#FB7185" opacity="0.55" />
            <ellipse cx="42.5" cy="27.8" rx="2.1" ry="1.3" fill="#FB7185" opacity="0.55" />

            {/* Eyes */}
            {isHappy ? (
              <g stroke="#1E293B" strokeWidth="1.7" strokeLinecap="round" fill="none">
                <path d="M32.5,23.2 Q34.5,20.5 36.5,23.2" />
                <path d="M39.5,23 Q41.2,20.5 43,23" />
              </g>
            ) : isBlinking ? (
              <g stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round">
                <line x1="32.8" y1="22.8" x2="36.2" y2="22.8" />
                <line x1="39.5" y1="22.6" x2="42.5" y2="22.6" />
              </g>
            ) : (
              <g>
                <circle cx="34.5" cy="22.6" r="1.75" fill="#0F172A" />
                <circle cx="35.1" cy="22" r="0.6" fill="#FFFFFF" />
                <circle cx="41" cy="22.4" r="1.65" fill="#0F172A" />
                <circle cx="41.5" cy="21.8" r="0.55" fill="#FFFFFF" />
              </g>
            )}

            {/* Carrot Nose */}
            <polygon points="39,24.5 49.5,26 39,27.8" fill="#F97316" stroke="#C2410C" strokeWidth="0.8" />

            {/* Sweet Smile */}
            <path d="M34.5,29.8 Q38.2,32.2 41.2,29.6" fill="none" stroke="#1E293B" strokeWidth="1.35" strokeLinecap="round" />

            {/* Cute Knitted Santa Hat */}
            <path d="M21,17 Q26,5 37,7 Q43,9 43.5,16.5 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.1" />
            <path d="M24,11 Q17,12 15.5,17.5" fill="none" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="20" y="14.5" width="24.5" height="5" rx="2.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
            <circle cx="14.8" cy="18.2" r="3.4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />

            {/* Branch Arms reaching forward to push snowball */}
            <path
              d={`M39,45 Q49,${45 + armPush * 0.6} 56,${48 + armPush}`}
              fill="none"
              stroke="#78350F"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d={`M52,${47 + armPush * 0.8} L55,${44 + armPush}`}
              fill="none"
              stroke="#78350F"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
