import React from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import ThemePopover from '../components/ThemePopover';

export default function LoginPage() {
  const { loginWithGoogle } = useApp();
  const { lang, toggleLanguage, t } = useLanguage();

  return (
    <div id="auth-screen" className="auth-wrapper">
      <div className="auth-banner">
        <div>
          <div className="auth-banner-header">
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
              }}
            >
              Jirai<span style={{ color: '#93C5FD' }}>ya</span>
            </span>
          </div>

          <div className="auth-banner-content" style={{ marginTop: 48 }}>
            <h2 className="auth-banner-headline">{t('login_headline')}</h2>
            <p className="auth-banner-subheadline" style={{ marginTop: 14 }}>
              {t('login_subheadline')}
            </p>

            <span className="auth-badge-tag" style={{ marginTop: 22 }}>
              {t('login_badge')}
            </span>

            <ul className="auth-features-list">
              <li>
                <span className="check-icon">✓</span>
                <span>{t('login_feature_1')}</span>
              </li>
              <li>
                <span className="check-icon">✓</span>
                <span>{t('login_feature_2')}</span>
              </li>
              <li>
                <span className="check-icon">✓</span>
                <span>{t('login_feature_3')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div style={{ fontSize: 12.5, opacity: 0.72 }}>
          © 2026 Jiraiya Platform. All rights reserved.
        </div>
      </div>

      <div className="auth-form-side" style={{ position: 'relative' }}>
        <div className="auth-form-card" style={{ maxWidth: 440, width: '100%' }}>
          <div className="auth-form-header">
            <div
              style={{
                fontSize: 11.5,
                fontWeight: 800,
                letterSpacing: '0.06em',
                color: 'var(--color-royal)',
                marginBottom: 8,
              }}
            >
              {t('login_workspace_tag')}
            </div>
            <h2 className="auth-card-title">{t('login_card_title')}</h2>
            <p className="auth-card-subtitle">{t('login_card_subtitle')}</p>
          </div>

          <button
            type="button"
            id="btn-google-login"
            onClick={loginWithGoogle}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              padding: '13px 18px',
              borderRadius: 10,
              border: '1.5px solid var(--border-color)',
              background: '#FFFFFF',
              color: '#0F172A',
              fontSize: 15,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.06)',
              transition: 'all 0.16s ease',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{t('login_google_btn')}</span>
          </button>

          <p
            style={{
              marginTop: 18,
              textAlign: 'center',
              fontSize: 12.5,
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <span>🔒</span>
            <span>{t('login_security_note')}</span>
          </p>
        </div>

        {/* Bottom Corner Controls: Language + Theme Palette */}
        <div
          style={{
            position: 'absolute',
            bottom: 22,
            left: 28,
            right: 28,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={toggleLanguage}
            style={{ fontWeight: 700 }}
          >
            {lang === 'vi' ? 'VI · Tiếng Việt' : 'EN · English'}
          </button>

          <ThemePopover align="right" />
        </div>
      </div>
    </div>
  );
}
