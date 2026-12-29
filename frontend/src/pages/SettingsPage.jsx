import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { THEME_OPTIONS, useTheme } from '../context/ThemeContext';
import { getInitials } from '../utils/workflow';
import { api } from '../services/api';

export default function SettingsPage() {
  const {
    session,
    setSession,
    logout,
    showToast,
  } = useApp();
  const { lang, isEn, setLanguage, t } = useLanguage();
  const { theme, setTheme, ambientEnabled, toggleAmbient } = useTheme();

  const [name, setName] = useState(session?.name || '');
  const [email, setEmail] = useState(session?.email || '');
  const [jobTitle, setJobTitle] = useState(session?.jobTitle || (isEn ? 'Member' : 'Thành viên'));
  const [phone, setPhone] = useState(session?.phone || '');
  const [bio, setBio] = useState(session?.bio || '');
  const [avatarPreview, setAvatarPreview] = useState(session?.avatar || '');
  const [profileError, setProfileError] = useState('');
  const avatarInputRef = useRef(null);

  useEffect(() => {
    setName(session?.name || '');
    setEmail(session?.email || '');
    setJobTitle(session?.jobTitle || (isEn ? 'Member' : 'Thành viên'));
    setPhone(session?.phone || '');
    setBio(session?.bio || '');
    setAvatarPreview(session?.avatar || '');
  }, [session, isEn]);

  const updateAvatarInSession = async (nextAvatar) => {
    setAvatarPreview(nextAvatar || '');
    setSession((prev) => {
      const updated = {
        ...(prev || {}),
        avatar: nextAvatar || null,
      };
      try {
        localStorage.setItem('jiraiya_session_v1', JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
      return updated;
    });
    try {
      await api.updateAvatar(nextAvatar || '');
      return true;
    } catch (err) {
      showToast(
        err?.message || (isEn ? 'Failed to save avatar to server.' : 'Không thể lưu ảnh đại diện lên máy chủ.'),
        'error'
      );
      return false;
    }
  };

  const handleAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      showToast(isEn ? 'Please select an image file (PNG, JPG, WEBP).' : 'Vui lòng chọn tệp hình ảnh (PNG, JPG, WEBP).', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast(isEn ? 'Image size must be under 5MB.' : 'Dung lượng ảnh tối đa là 5MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        try {
          const maxSize = 256;
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
          const ok = await updateAvatarInSession(dataUrl);
          if (ok) showToast(isEn ? 'Avatar updated' : 'Đã cập nhật ảnh đại diện', 'success');
        } catch {
          const ok = await updateAvatarInSession(String(reader.result || ''));
          if (ok) showToast(isEn ? 'Avatar updated' : 'Đã cập nhật ảnh đại diện', 'success');
        }
      };
      img.onerror = () => {
        showToast(isEn ? 'Could not read image file.' : 'Không thể đọc tệp ảnh này.', 'error');
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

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

        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 24, alignItems: 'start' }}>
          <div style={{ textAlign: 'center' }}>
            <div
              className="user-avatar-circle"
              onClick={() => avatarInputRef.current?.click()}
              title={isEn ? 'Click to upload avatar' : 'Nhấn để tải ảnh đại diện'}
              style={{
                width: 84,
                height: 84,
                fontSize: 28,
                fontWeight: 700,
                margin: '0 auto 10px',
                background: 'var(--color-royal)',
                color: '#fff',
                boxShadow: '0 4px 12px rgba(37,59,115,0.2)',
                overflow: 'hidden',
                cursor: 'pointer',
              }}
            >
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={name || 'Avatar'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              ) : (
                getInitials(name)
              )}
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              style={{ display: 'none' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: 11.5, padding: '4px 10px' }}
                onClick={() => avatarInputRef.current?.click()}
              >
                {isEn ? 'Upload Photo' : 'Đổi ảnh'}
              </button>
              {avatarPreview && (
                <button
                  type="button"
                  className="btn btn-subtle btn-sm"
                  style={{ fontSize: 11, color: '#DC2626', padding: '2px 8px' }}
                  onClick={async () => {
                    const ok = await updateAvatarInSession(null);
                    if (ok) showToast(isEn ? 'Avatar removed' : 'Đã xóa ảnh đại diện', 'info');
                  }}
                >
                  {isEn ? 'Remove' : 'Xóa ảnh'}
                </button>
              )}
            </div>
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
                    {isEn ? 'Contact Email / Account' : 'Email / Tài khoản liên hệ'} <span style={{ color: '#DC2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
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
          </div>
        </div>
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
