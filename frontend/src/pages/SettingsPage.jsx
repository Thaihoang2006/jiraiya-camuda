import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { THEME_OPTIONS, useTheme } from '../context/ThemeContext';
import { getInitials, getUserProjectRole } from '../utils/workflow';

export default function SettingsPage() {
  const {
    session,
    setSession,
    logout,
    projects,
    showToast,
  } = useApp();
  const { lang, isEn, setLanguage, t } = useLanguage();
  const { theme, setTheme, ambientEnabled, toggleAmbient } = useTheme();

  const [name, setName] = useState(session?.name || '');
  const [email, setEmail] = useState(session?.email || '');
  const [jobTitle, setJobTitle] = useState(session?.jobTitle || (isEn ? 'Member' : 'Thành viên'));
  const [phone, setPhone] = useState(session?.phone || '');
  const [bio, setBio] = useState(session?.bio || '');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    setName(session?.name || '');
    setEmail(session?.email || '');
    setJobTitle(session?.jobTitle || (isEn ? 'Member' : 'Thành viên'));
    setPhone(session?.phone || '');
    setBio(session?.bio || '');
  }, [session, isEn]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileError('');
    if (!name.trim() || !email.trim()) {
      const msg = isEn
        ? 'Full name and email cannot be empty or whitespace only.'
        : 'Họ tên và email không được để trống hoặc chỉ chứa khoảng trắng.';
      setProfileError(msg);
      showToast(msg, 'error');
      return;
    }
    setSession((prev) => {
      const updated = {
        ...(prev || {}),
        name: name.trim(),
        email: email.trim(),
        jobTitle,
        phone: phone.trim(),
        bio: bio.trim(),
      };
      try {
        localStorage.setItem('jiraiya_session_v1', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    showToast(isEn ? 'Profile updated' : 'Đã lưu thông tin cá nhân', 'success');
  };

  return (
    <section id="view-settings" className="view-section">
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{t('nav_settings')}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('settings_subtitle')}</p>
        </div>
      </div>

      <div className="settings-main-grid">
        {/* Left Column: Profile & Google Security */}
        <div className="settings-column">
          {/* 1. Personal Profile Card */}
          <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, borderBottom: '1px solid var(--border-color)', paddingBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
              {t('settings_profile_title')}
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: 0 }}>
              {t('settings_profile_desc')}
            </p>
          </div>
          <button type="button" className="btn btn-danger btn-sm" onClick={logout}>
            {t('nav_logout')}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 24, alignItems: 'start' }}>
          <div style={{ textAlign: 'center' }}>
            <div
              className="user-avatar-circle"
              style={{
                width: 80,
                height: 80,
                fontSize: 28,
                fontWeight: 700,
                margin: '0 auto 10px',
                background: 'var(--color-royal)',
                color: '#fff',
                boxShadow: '0 4px 12px rgba(37,59,115,0.2)',
              }}
            >
              {getInitials(name)}
            </div>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'block' }}>
              {isEn ? 'Avatar' : 'Ảnh đại diện'}
            </span>
          </div>

          <div>
            <form onSubmit={handleSaveProfile}>
              {profileError && (
                <div className="auth-error-alert" role="alert" style={{ marginBottom: 14 }}>
                  {profileError}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: 6 }}>
                    {isEn ? 'Full Name' : 'Họ và tên'} <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: 6 }}>
                    {isEn ? 'Contact Email' : 'Email liên hệ'} <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: 6 }}>
                    {isEn ? 'Role / Specialty' : 'Vị trí chuyên môn'}
                  </label>
                  <select className="form-control" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}>
                    <option value="Lập trình viên Frontend">Frontend Developer</option>
                    <option value="Lập trình viên Backend">Backend Developer</option>
                    <option value="Lập trình viên Fullstack">Fullstack Developer</option>
                    <option value="Kỹ sư kiểm thử">QA / Tester</option>
                    <option value="Kỹ sư DevOps / Hạ tầng">DevOps Engineer</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: 6 }}>
                    {isEn ? 'Phone / Handle' : 'Số điện thoại / Telegram'}
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-title)', display: 'block', marginBottom: 6 }}>
                  {isEn ? 'Short Bio' : 'Giới thiệu ngắn'}
                </label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={isEn ? 'Notes about your main responsibilities...' : 'Ghi chú về trách nhiệm chính hoặc kỹ năng của bạn...'}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: 13, fontWeight: 600 }}>
                  {t('settings_btn_save_profile')}
                </button>
              </div>
            </form>

            {/* Roles by Project */}
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px dashed var(--border-color)' }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-title)', margin: '0 0 10px 0' }}>
                {isEn ? 'Your Role Across Projects' : 'Vai trò của bạn theo từng Dự án'}
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
                {projects.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      padding: '10px 12px',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      background: 'var(--bg-page)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: 12.5, fontWeight: 600 }}>{p.name}</span>
                    {(() => {
                      const r = getUserProjectRole(p, session);
                      return (
                        <span className={`project-role-badge ${r === 'LEADER' ? 'role-leader' : r === 'DEPUTY' ? 'badge-purple' : 'role-member'}`}>
                          {r === 'LEADER' ? t('role_leader') : r === 'DEPUTY' ? t('role_deputy') : t('role_member')}
                        </span>
                      );
                    })()}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

          {/* 2. Authentication Method Card */}
          <div className="card" style={{ padding: '20px 24px' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
              {session?.provider === 'google'
                ? t('settings_google_title')
                : isEn
                  ? 'Account Authentication'
                  : 'Phương thức bảo mật tài khoản'}
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: 0 }}>
              {session?.provider === 'google'
                ? t('settings_google_desc')
                : isEn
                  ? 'Signed in with email/username & password protected by JWT Bearer token.'
                  : 'Phiên đăng nhập đang sử dụng tài khoản nội bộ (Email & Mật khẩu) với JWT Bearer token.'}
            </p>
          </div>
        </div>

        {/* Right Column: Theme Palette & Language right next to Profile */}
        <div className="settings-column">
          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{t('settings_themes_title')}</h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>{t('settings_themes_desc')}</p>

            <div className="theme-options-grid" style={{ minWidth: 0 }}>
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-option-btn ${theme === opt.id ? 'active' : ''}`}
                  onClick={() => setTheme(opt.id)}
                >
                  <span className="theme-color-preview" style={{ background: opt.swatch }} />
                  <span>{isEn ? opt.labelEn : opt.labelVi}</span>
                </button>
              ))}
            </div>

            <div className="ambient-toggle-row" style={{ marginTop: 14 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>{t('ambient_effects_label')}</span>
              <button
                type="button"
                className="ambient-toggle-btn"
                data-active={ambientEnabled ? 'true' : 'false'}
                onClick={toggleAmbient}
              >
                <span>{ambientEnabled ? t('ambient_on') : t('ambient_off')}</span>
              </button>
            </div>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{t('settings_lang_title')}</h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>{t('settings_lang_desc')}</p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn ${lang === 'vi' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLanguage('vi')}
              >
                Tiếng Việt
              </button>
              <button
                type="button"
                className={`btn ${lang === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLanguage('en')}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
