import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { THEME_OPTIONS, useTheme } from '../context/ThemeContext';
import { getInitials } from '../utils/workflow';

const TAB_TITLE_KEYS = {
  dashboard: 'nav_dashboard',
  projects: 'nav_projects',
  'project-detail': 'nav_projects',
  initiatives: 'nav_initiatives',
  sprints: 'nav_sprints',
  backlog: 'nav_backlog',
  'sprint-board': 'nav_sprint_board',
  issues: 'nav_issues',
  'issue-detail': 'nav_issues',
  'create-task': 'btn_create_issue',
  workflow: 'nav_workflow',
  repositories: 'nav_repositories',
  'repo-detail': 'nav_repositories',
  reports: 'nav_reports',
  members: 'nav_members',
  notifications: 'nav_notifications',
  settings: 'nav_settings',
  'my-tasks': 'nav_my_tasks',
};

export default function Topbar() {
  const {
    session,
    logout,
    route,
    navigate,
    projects,
    selectedProjectId,
    setSelectedProjectId,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setMobileSidebarOpen,
    openModal,
    openDrawer,
  } = useApp();
  const { lang, isEn, toggleLanguage, t } = useLanguage();
  const { theme, setTheme, ambientEnabled, toggleAmbient } = useTheme();

  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const notifRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openModal('global-search');
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openModal]);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const pageTitle = t(TAB_TITLE_KEYS[route.tab] || 'nav_dashboard');
  const userName = session?.name || 'Thái Hoàng Nguyễn';
  const userEmail = session?.email || 'thaihoang2006@gmail.com';

  return (
    <header className="top-navbar app-topbar">
      <div className="navbar-breadcrumb" style={{ minWidth: 0 }}>
        <button
          type="button"
          className="sidebar-toggle-btn"
          aria-label="Open menu"
          onClick={() => setMobileSidebarOpen(true)}
        >
          ☰
        </button>

        <div className="project-context-wrapper">
          <span>⚡</span>
          <select
            className="project-context-select"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            aria-label="Select project"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} · {p.name}
              </option>
            ))}
          </select>
        </div>

        <span>/</span>
        <span className="current" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {pageTitle}
        </span>
      </div>

      <div className="navbar-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => openModal('global-search')}
          style={{ gap: 8, padding: '6px 12px', color: 'var(--text-muted)' }}
        >
          <span>🔍</span>
          <span>{t('search_placeholder')}</span>
          <kbd
            style={{
              fontSize: 10.5,
              background: '#F1F5F9',
              padding: '1px 5px',
              borderRadius: 4,
              border: '1px solid #CBD5E1',
            }}
          >
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => openModal('create-task')}
        >
          {t('btn_create_issue')}
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={toggleLanguage}
          title="Switch VI / EN"
          style={{ fontWeight: 700, minWidth: 46 }}
        >
          {lang === 'vi' ? 'VI' : 'EN'}
        </button>

        {/* Notifications Bell */}
        <div className="topbar-bell-btn-wrap" ref={notifRef}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            aria-label={t('nav_notifications')}
            onClick={() => {
              setNotifOpen((o) => !o);
              setUserMenuOpen(false);
            }}
            style={{ position: 'relative', padding: '6px 10px' }}
          >
            <span>🔔</span>
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  background: '#EF4444',
                  color: '#FFFFFF',
                  fontSize: 10,
                  fontWeight: 700,
                  minWidth: 16,
                  height: 16,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="notification-popover">
              <div className="notif-popover-header">
                <strong style={{ fontSize: 13 }}>{t('nav_notifications')}</strong>
                <button
                  type="button"
                  className="btn btn-subtle btn-sm"
                  onClick={markAllNotificationsRead}
                  style={{ fontSize: 11.5 }}
                >
                  {t('mark_all_read')}
                </button>
              </div>
              <div className="notif-popover-list">
                {notifications.slice(0, 6).map((n) => (
                  <div
                    key={n.id}
                    className={`notif-popover-item ${n.unread ? 'unread' : ''}`}
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.targetId) {
                        openDrawer(n.targetId);
                        setNotifOpen(false);
                      }
                    }}
                  >
                    <div className="notif-popover-item-content">
                      <div className="notif-popover-item-title">
                        {isEn && n.titleEn ? n.titleEn : n.title}
                      </div>
                      <div className="notif-popover-item-desc">
                        {isEn && n.messageEn ? n.messageEn : n.message}
                      </div>
                      <div className="notif-popover-item-time">{n.time}</div>
                    </div>
                  </div>
                ))}
                {notifications.length === 0 && (
                  <div style={{ padding: 20, textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {t('empty_notifications')}
                  </div>
                )}
              </div>
              <div className="notif-popover-footer">
                <button
                  type="button"
                  className="btn btn-subtle btn-sm"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('notifications');
                  }}
                >
                  {isEn ? 'View all notifications →' : 'Xem tất cả thông báo →'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div
          className="user-profile-menu"
          ref={userRef}
          onClick={() => {
            setUserMenuOpen((o) => !o);
            setNotifOpen(false);
          }}
        >
          <div className="user-avatar-circle">{getInitials(userName)}</div>
          <div className="user-name-role">
            <h5>{userName}</h5>
            <p>{isEn ? 'Workspace' : 'Nhóm dự án'}</p>
          </div>

          {userMenuOpen && (
            <div className="user-dropdown-menu" onClick={(e) => e.stopPropagation()}>
              <div className="user-dropdown-header">
                <div className="user-dropdown-name">{userName}</div>
                <div className="user-dropdown-email">{userEmail}</div>
              </div>

              <div className="user-dropdown-section-label">
                {t('theme_picker_title')} ({THEME_OPTIONS.length})
              </div>
              <div className="user-theme-dots">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`user-theme-dot ${theme === opt.id ? 'active' : ''}`}
                    style={{ backgroundColor: opt.swatch }}
                    title={isEn ? opt.labelEn : opt.labelVi}
                    onClick={() => setTheme(opt.id)}
                  />
                ))}
              </div>

              <button
                type="button"
                className="user-dropdown-action"
                onClick={toggleAmbient}
              >
                <span>✨ {t('ambient_effects_label')}</span>
                <strong style={{ fontSize: 11.5, color: 'var(--color-royal)' }}>
                  {ambientEnabled ? t('ambient_on') : t('ambient_off')}
                </strong>
              </button>

              <button
                type="button"
                className="user-dropdown-action"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('settings');
                }}
              >
                <span>⚙️ {t('nav_settings')}</span>
              </button>

              <button
                type="button"
                className="user-dropdown-action"
                onClick={logout}
                style={{ color: '#DC2626' }}
              >
                <span>🚪 {t('logout')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
