import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import ThemePopover from '../components/ThemePopover';

export default function LoginPage() {
  const { loginWithGoogle, loginWithCredentials, registerAccount } = useApp();
  const { lang, setLanguage, isEn, t } = useLanguage();

  const [showLocalAuth, setShowLocalAuth] = useState(false);
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setErrorMsg(t('auth_err_required'));
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setErrorMsg(t('auth_err_required'));
        return;
      }
      if (password.length < 6) {
        setErrorMsg(t('auth_err_password_short'));
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(t('auth_err_password_mismatch'));
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await loginWithCredentials(cleanUser, password);
      } else {
        await registerAccount({
          username: cleanUser,
          password,
          fullName: fullName.trim(),
          studentId: studentId.trim(),
          department: department.trim(),
          role: 'STUDENT',
        });
      }
    } catch (err) {
      setErrorMsg(err?.message || t('auth_err_required'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="auth-screen" className="auth-wrapper" style={{ display: 'flex' }}>
      {/* Left Banner */}
      <div className="auth-banner">
        <div className="auth-banner-header">
          <div className="brand-logo-jiraiya auth-logo">
            <span className="logo-jirai">Jirai</span>
            <span className="logo-ya">ya</span>
          </div>
        </div>

        <div className="auth-banner-content" style={{ margin: 'auto 0' }}>
          <h1
            className="auth-banner-headline"
            style={{ fontSize: 28, fontWeight: 600, color: '#FFFFFF', lineHeight: 1.35, margin: '0 0 14px 0' }}
          >
            {t('login_banner_headline')}
          </h1>
          <p
            className="auth-banner-subheadline"
            style={{ fontSize: 15, color: '#B8C7D6', lineHeight: 1.5, margin: '0 0 24px 0' }}
          >
            {t('login_banner_subheadline')}
          </p>

          <div>
            <span
              className="auth-badge-tag"
              style={{
                display: 'inline-block',
                padding: '6px 16px',
                border: '1px solid rgba(83, 109, 168, 0.45)',
                background: 'rgba(83, 109, 168, 0.2)',
                color: '#FFFFFF',
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {t('login_banner_tag')}
            </span>
          </div>

          <ul className="auth-features-list">
            <li>
              <span className="check-icon">✓</span>
              <span>{t('feature_backlog_sprint')}</span>
            </li>
            <li>
              <span className="check-icon">✓</span>
              <span>{t('feature_git_workflow')}</span>
            </li>
            <li>
              <span className="check-icon">✓</span>
              <span>{t('feature_burndown_reports')}</span>
            </li>
          </ul>
        </div>

        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
          © 2026 Jiraiya Platform. All rights reserved.
        </div>
      </div>

      {/* Right Form: Local Account + Google OAuth2 */}
      <div className="auth-form-side">
        <div className="auth-form-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%' }}>
          <div className="auth-form-header" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--color-royal)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                }}
              >
                {t('login_workspace_kicker')}
              </span>
            </div>
            <h2 className="auth-card-title">
              {showLocalAuth && mode === 'register' ? t('register_title') : t('login_title')}
            </h2>
            <p className="auth-card-subtitle">
              {showLocalAuth && mode === 'register' ? t('register_desc') : t('login_desc')}
            </p>
          </div>

          <button
            type="button"
            id="btn-google-login"
            className="btn btn-google-login"
            onClick={loginWithGoogle}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              width: '100%',
              padding: '13px 16px',
              borderRadius: 10,
              border: '1.5px solid var(--color-royal)',
              background: '#FFFFFF',
              color: '#0F172A',
              fontWeight: 700,
              fontSize: 14.5,
              textDecoration: 'none',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.14)',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
              marginBottom: 8,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>{t('btn_google_login')}</span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(37, 99, 235, 0.1)',
                color: 'var(--color-royal)',
              }}
            >
              {isEn ? 'Recommended' : 'Khuyên dùng'}
            </span>
          </button>

          <div className="auth-divider">{t('auth_or_divider')}</div>

          <button
            type="button"
            id="btn-toggle-local-auth"
            onClick={() => {
              setShowLocalAuth((prev) => !prev);
              setErrorMsg('');
            }}
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: 8,
              border: '1px solid #E2E8F0',
              background: showLocalAuth ? '#F8FAFC' : 'transparent',
              color: '#475569',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              marginBottom: showLocalAuth ? 14 : 0,
              transition: 'all 0.15s ease',
            }}
          >
            <span>
              {isEn
                ? 'Sign in / Register with email & password'
                : 'Đăng nhập / Đăng ký bằng tài khoản nội bộ'}
            </span>
            <span style={{ fontSize: 11 }}>{showLocalAuth ? '▴' : '▾'}</span>
          </button>

          {showLocalAuth && (
            <>
              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  id="tab-auth-login"
                  className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
                  onClick={() => switchMode('login')}
                >
                  {t('auth_tab_login')}
                </button>
                <button
                  type="button"
                  id="tab-auth-register"
                  className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
                  onClick={() => switchMode('register')}
                >
                  {t('auth_tab_register')}
                </button>
              </div>

              {errorMsg && (
                <div className="auth-error-alert" role="alert">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {mode === 'register' && (
                  <div>
                    <label className="auth-field-label" htmlFor="auth-fullname">
                      {t('auth_fullname_label')} *
                    </label>
                    <input
                      id="auth-fullname"
                      type="text"
                      className="auth-input-field"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t('auth_fullname_placeholder')}
                      autoComplete="name"
                    />
                  </div>
                )}

                <div>
                  <label className="auth-field-label" htmlFor="auth-username">
                    {t('auth_username_label')} *
                  </label>
                  <input
                    id="auth-username"
                    type="text"
                    className="auth-input-field"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t('auth_username_placeholder')}
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label className="auth-field-label" htmlFor="auth-password">
                    {t('auth_password_label')} *
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    className="auth-input-field"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth_password_placeholder')}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                </div>

                {mode === 'register' && (
                  <>
                    <div>
                      <label className="auth-field-label" htmlFor="auth-confirm-password">
                        {t('auth_confirm_password_label')} *
                      </label>
                      <input
                        id="auth-confirm-password"
                        type="password"
                        className="auth-input-field"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={t('auth_confirm_password_placeholder')}
                        autoComplete="new-password"
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div>
                        <label className="auth-field-label" htmlFor="auth-student-id">
                          {t('auth_student_id_label')}
                        </label>
                        <input
                          id="auth-student-id"
                          type="text"
                          className="auth-input-field"
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          placeholder={t('auth_student_id_placeholder')}
                        />
                      </div>
                      <div>
                        <label className="auth-field-label" htmlFor="auth-department">
                          {t('auth_department_label')}
                        </label>
                        <input
                          id="auth-department"
                          type="text"
                          className="auth-input-field"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                          placeholder={t('auth_department_placeholder')}
                        />
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  id="btn-auth-submit"
                  className="auth-submit-btn"
                  disabled={submitting}
                  style={{ marginTop: 4 }}
                >
                  {submitting
                    ? t('auth_submitting')
                    : mode === 'login'
                      ? t('auth_btn_login')
                      : t('auth_btn_register')}
                </button>
              </form>
            </>
          )}

          <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 14 }}>
            {t('security_note')}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 20,
            borderTop: '1px solid var(--border-color)',
            marginTop: 'auto',
          }}
        >
          <div className="lang-toggle">
            <button
              type="button"
              className={`lang-btn ${lang === 'vi' ? 'active' : ''}`}
              data-lang="vi"
              onClick={() => setLanguage('vi')}
            >
              VI
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              data-lang="en"
              onClick={() => setLanguage('en')}
            >
              EN
            </button>
          </div>

          <ThemePopover align="right" />
        </div>
      </div>
    </div>
  );
}
