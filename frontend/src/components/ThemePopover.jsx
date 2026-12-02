import React, { useEffect, useRef, useState } from 'react';
import { THEME_OPTIONS, useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export default function ThemePopover({ align = 'right' }) {
  const { theme, setTheme, ambientEnabled, toggleAmbient } = useTheme();
  const { isEn, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef(null);
  const containerRef = useRef(null);
  const lastHoverOpenRef = useRef(0);

  const cancelScheduledClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 220);
  };

  useEffect(() => {
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      cancelScheduledClose();
    };
  }, []);

  const menuAlignStyle = {
    position: 'absolute',
    bottom: 'calc(100% + 10px)',
    right: align === 'left' ? 'auto' : 0,
    left: align === 'left' ? 0 : 'auto',
    zIndex: 2500,
    opacity: open ? 1 : 0,
    visibility: open ? 'visible' : 'hidden',
    pointerEvents: open ? 'auto' : 'none',
    transform: open ? 'translateY(0) scale(1)' : 'translateY(8px) scale(0.97)',
  };

  return (
    <div
      ref={containerRef}
      className={`theme-popover-container ${open ? 'is-open' : ''}`}
      onMouseEnter={() => {
        cancelScheduledClose();
        if (!open) {
          lastHoverOpenRef.current = Date.now();
          setOpen(true);
        }
      }}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        className={`btn-theme-trigger ${open ? 'active' : ''}`}
        aria-label={t('theme_picker_title')}
        aria-expanded={open}
        title={t('theme_picker_title')}
        onClick={(e) => {
          e.stopPropagation();
          cancelScheduledClose();
          if (open && Date.now() - lastHoverOpenRef.current < 350) {
            return;
          }
          setOpen((prev) => !prev);
        }}
        style={{
          background: '#FFFFFF',
          borderColor: 'var(--border-color)',
          color: 'var(--color-royal)',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" />
          <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
          <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" />
          <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
      </button>

      {open && (
        <div
          className="theme-popover-menu show"
          style={menuAlignStyle}
          onMouseEnter={cancelScheduledClose}
          onMouseLeave={scheduleClose}
        >
          <div className="theme-popover-header">
            <h4 className="theme-popover-title">
              <span>🎨</span>
              <span>{t('theme_picker_title')}</span>
            </h4>
            <span className="theme-popover-subtitle">{t('theme_count_label')}</span>
          </div>

          <div className="theme-options-grid">
            {THEME_OPTIONS.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-option-btn ${active ? 'active' : ''}`}
                  data-theme={opt.id}
                  onClick={() => setTheme(opt.id)}
                >
                  <span className="theme-color-preview" style={{ backgroundColor: opt.swatch }} />
                  <span>{isEn ? opt.labelEn : opt.labelVi}</span>
                </button>
              );
            })}
          </div>

          <div className="ambient-toggle-row">
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
              {t('ambient_effects_label')}
            </span>
            <button
              type="button"
              className="ambient-toggle-btn"
              data-active={ambientEnabled ? 'true' : 'false'}
              onClick={toggleAmbient}
            >
              <span>{ambientEnabled ? '✨' : '⏸'}</span>
              <span>{ambientEnabled ? t('ambient_on') : t('ambient_off')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
