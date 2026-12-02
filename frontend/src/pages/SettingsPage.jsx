import React from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { THEME_OPTIONS, useTheme } from '../context/ThemeContext';

export default function SettingsPage() {
  const {
    session,
    logout,
    activeProject,
    projectSettings,
    updateProjectSettings,
  } = useApp();
  const { lang, isEn, setLanguage, t } = useLanguage();
  const { theme, setTheme, ambientEnabled, toggleAmbient } = useTheme();

  return (
    <section className="view-section">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
          {t('nav_settings')}
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
          {isEn
            ? 'Customize theme palette, background effects, language, and project workflow rules.'
            : 'Tùy chỉnh giao diện, hiệu ứng nền, ngôn ngữ và quy tắc làm việc của dự án.'}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)', gap: 18 }}>
        {/* Left: Theme & Ambient & Language */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 6 }}>
              🎨 {t('theme_picker_title')} ({THEME_OPTIONS.length})
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>
              {isEn
                ? 'Classic Blue stays clean & static. Other palettes feature subtle ambient effects behind text and cards.'
                : 'Xanh Dương (Gốc) giữ nguyên tĩnh gọn. Các màu còn lại có hiệu ứng nhẹ chạy phía sau nền chữ.'}
            </p>

            <div className="theme-options-grid" style={{ minWidth: 0 }}>
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`theme-option-btn ${active ? 'active' : ''}`}
                    onClick={() => setTheme(opt.id)}
                  >
                    <span className="theme-color-preview" style={{ backgroundColor: opt.swatch }} />
                    <span>{isEn ? opt.labelEn : opt.labelVi}</span>
                  </button>
                );
              })}
            </div>

            <div className="ambient-toggle-row" style={{ marginTop: 16 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{t('ambient_effects_label')}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {isEn
                    ? 'Toggle falling petals / leaves / snow overlay across non-blue themes.'
                    : 'Bật hoặc tắt hiệu ứng hoa anh đào, lá cây rơi trên giao diện.'}
                </div>
              </div>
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

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 12 }}>
              🌐 {isEn ? 'Display Language' : 'Ngôn ngữ hiển thị'}
            </h3>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className={`btn ${lang === 'vi' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLanguage('vi')}
              >
                🇻🇳 Tiếng Việt
              </button>
              <button
                type="button"
                className={`btn ${lang === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLanguage('en')}
              >
                🇬🇧 English
              </button>
            </div>
          </div>
        </div>

        {/* Right: Workflow Rules & Account */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 12 }}>
              ⚡ {isEn ? 'Project Workflow Rules' : 'Quy tắc quy trình'} · {activeProject?.id}
            </h3>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', cursor: 'pointer', borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  {isEn ? 'Enforce sequential 5-step transitions' : 'Bắt buộc đi tuần tự 5 bước'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {isEn ? 'Prevent jumping from To Do directly to Done.' : 'Ngăn kéo thẳng công việc từ Cần làm sang Hoàn thành.'}
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(projectSettings.autoAssignWorkflow)}
                onChange={(e) => updateProjectSettings({ autoAssignWorkflow: e.target.checked })}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', cursor: 'pointer' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  {isEn ? 'Show Git Pull Request check during review' : 'Hiển thị kiểm tra Pull Request khi duyệt'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {isEn ? 'Attach branch & commit history inside Quick Drawer.' : 'Đính kèm nhánh code và commit ngay trong khung xem nhanh.'}
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(projectSettings.requireGitPrBeforeReview)}
                onChange={(e) => updateProjectSettings({ requireGitPrBeforeReview: e.target.checked })}
              />
            </label>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 10 }}>
              👤 {isEn ? 'Signed-in Account' : 'Tài khoản Google đang đăng nhập'}
            </h3>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{session?.name}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>{session?.email}</div>
            <button type="button" className="btn btn-danger btn-sm" onClick={logout}>
              🚪 {t('logout')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
