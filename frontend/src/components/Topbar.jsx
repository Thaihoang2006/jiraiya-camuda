import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { THEME_OPTIONS, useTheme } from '../context/ThemeContext';
import { canManageProject, getInitials } from '../utils/workflow';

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
  'create-task': 'btn_create_issue_top',
  workflow: 'nav_workflow',
  repositories: 'nav_repositories',
  'repo-detail': 'nav_repositories',
  reports: 'nav_reports',
  members: 'nav_members',
  notifications: 'nav_notifications',
  settings: 'nav_settings',
  'my-tasks': 'nav_tasks',
};

export default function Topbar() {
  const {
    session,
    logout,
    route,
    navigate,
    activeProject,
    projects,
    selectedProjectId,
    setSelectedProjectId,
    notifications,
    invitations = [],
    respondToInvitation,
    markNotificationRead,
    markAllNotificationsRead,
    openNotificationTarget,
    setMobileSidebarOpen,
    openModal,
    openDrawer,
  } = useApp();
  const { lang, isEn, setLanguage, t } = useLanguage();
  const { theme, setTheme, ambientEnabled, toggleAmbient } = useTheme();

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState('all');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [quickSearchText, setQuickSearchText] = useState('');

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

  useEffect(() => {
    setNotifOpen(false);
    setUserMenuOpen(false);
  }, [route.tab, route.param]);

  const pendingInviteProjIds = new Set((invitations || []).map((inv) => String(inv.projectId)));
  const visibleNotifications = notifications.filter((n) => {
    if (
      String(n.targetType || '').toUpperCase() === 'PROJECT' &&
      pendingInviteProjIds.has(String(n.targetId)) &&
      (String(n.title || '').toLowerCase().includes('lời mời') ||
        String(n.titleEn || '').toLowerCase().includes('invitation'))
    ) {
      return false;
    }
    return true;
  });
  const unreadCount = visibleNotifications.filter((n) => n.unread).length + invitations.length;
  const filteredNotifications = visibleNotifications.filter((n) => {
    if (notifTab === 'unread') return Boolean(n.unread);
    if (notifTab === 'action') return n.type === 'warning';
    return true;
  });
  const showInvitations = notifTab !== 'unread' ? invitations : invitations;
  const pageTitle = t(TAB_TITLE_KEYS[route.tab] || 'nav_dashboard');
  const userName = session?.name || 'Thái Hoàng Nguyễn';
  const shortName = userName.split(/\s+/).slice(-2).join(' ');
  const userEmail = session?.email || 'thaihoang2006@gmail.com';

  return (
    <header className="top-navbar app-topbar">
      <div className="navbar-breadcrumb">
        <button
          className="sidebar-toggle-btn"
          id="sidebar-toggle-btn"
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Toggle navigation"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="project-context-wrapper">
          <select
            id="global-project-context-select"
            className="project-context-select"
            value={selectedProjectId || ''}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            aria-label="Select project"
          >
            {projects.length === 0 && (
              <option value="">{isEn ? '-- Select a project --' : '-- Chọn dự án --'}</option>
            )}
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} · {p.name}
              </option>
            ))}
          </select>
        </div>
        <span>/</span>
        <span className="current" id="breadcrumb-current">
          {pageTitle}
        </span>
      </div>

      <div className="navbar-actions">
        {/* Global Search Trigger */}
        <div
          className="search-wrapper"
          onClick={() => openModal('global-search', { initialQuery: quickSearchText })}
          style={{ cursor: 'pointer', position: 'relative' }}
        >
          <span className="search-icon-inside" style={{ display: 'inline-flex', alignItems: 'center' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            id="global-search-input"
            className="form-control"
            value={quickSearchText}
            placeholder={t('search_placeholder')}
            onChange={(e) => setQuickSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                openModal('global-search', { initialQuery: quickSearchText });
              }
            }}
            style={{ cursor: 'text', paddingRight: 54 }}
          />
          <kbd
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              fontSize: 10,
              padding: '2px 5px',
              borderRadius: 4,
              background: 'rgba(0,0,0,0.06)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border-subtle)',
              pointerEvents: 'none',
            }}
          >
            Ctrl K
          </kbd>
        </div>

        {/* Quick Create Button */}
        {canManageProject(activeProject, session) && (
          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={projects.length === 0}
            title={
              projects.length === 0
                ? isEn
                  ? 'Please create or join a project first'
                  : 'Bạn cần tạo hoặc tham gia dự án trước'
                : undefined
            }
            onClick={() => openModal('create-task')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            <span>+</span>
            <span className="topbar-create-label">{t('btn_create_issue_top')}</span>
          </button>
        )}

        {/* Segmented Language Switcher matching original */}
        <div
          className="lang-toggle-topbar"
          style={{
            display: 'inline-flex',
            background: '#F1F5F9',
            borderRadius: 6,
            padding: 2,
            border: '1px solid #E2E8F0',
          }}
        >
          <button
            type="button"
            className={`lang-btn ${lang === 'vi' ? 'active' : ''}`}
            data-lang="vi"
            onClick={() => setLanguage('vi')}
            style={{
              border: 'none',
              background: lang === 'vi' ? '#FFFFFF' : 'transparent',
              color: lang === 'vi' ? 'var(--color-royal)' : '#64748B',
              padding: '3px 8px',
              fontSize: 11.5,
              fontWeight: 600,
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            VI
          </button>
          <button
            type="button"
            className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
            data-lang="en"
            onClick={() => setLanguage('en')}
            style={{
              border: 'none',
              background: lang === 'en' ? '#FFFFFF' : 'transparent',
              color: lang === 'en' ? 'var(--color-royal)' : '#64748B',
              padding: '3px 8px',
              fontSize: 11.5,
              fontWeight: 600,
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            EN
          </button>
        </div>

        {/* Notification Bell & Popover */}
        <div className="topbar-bell-btn-wrap" ref={notifRef} style={{ position: 'relative' }}>
          <button
            className="topbar-bell-btn"
            id="topbar-bell-btn"
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setUserMenuOpen(false);
            }}
            aria-label={t('notifications_title')}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              padding: '6px 10px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-midnight)',
              borderRadius: 6,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && (
              <span id="topbar-unread-badge" className="topbar-bell-badge">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div id="notification-popover" className="notification-popover">
              <div className="notif-popover-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h4 style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: 'var(--color-midnight)' }}>
                    {t('notifications_title')}
                  </h4>
                  {unreadCount > 0 && (
                    <span
                      className="badge"
                      style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', fontSize: 11, fontWeight: 700 }}
                    >
                      {unreadCount} {isEn ? 'new' : 'mới'}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  style={{ fontSize: 11.5, color: 'var(--color-royal)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600 }}
                >
                  {t('mark_all_read')}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 6, padding: '8px 14px', borderBottom: '1px solid var(--border-color)' }}>
                {[
                  { id: 'all', label: isEn ? 'All' : 'Tất cả' },
                  { id: 'action', label: isEn ? 'Action' : 'Cần xử lý' },
                  { id: 'unread', label: isEn ? 'Unread' : 'Chưa đọc' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setNotifTab(tab.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: 'none',
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: notifTab === tab.id ? 'var(--color-royal)' : 'var(--bg-subtle, rgba(148,163,184,0.14))',
                      color: notifTab === tab.id ? '#FFFFFF' : 'var(--text-muted)',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="notif-popover-list">
                {showInvitations.map((inv) => (
                  <div key={`inv-${inv.projectId}-${inv.memberId}`} className="notif-popover-item unread" style={{ cursor: 'default' }}>
                    <div className="notif-popover-item-content">
                      <div className="notif-popover-item-title">
                        {isEn ? `Project invitation: ${inv.projectName}` : `Lời mời vào dự án: ${inv.projectName}`}
                      </div>
                      <div className="notif-popover-item-desc">
                        {isEn
                          ? `Leader: ${inv.leaderName || inv.leaderUsername}`
                          : `Trưởng nhóm: ${inv.leaderName || inv.leaderUsername}`}
                      </div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ padding: '3px 10px', fontSize: 11.5 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            respondToInvitation(inv.projectId, inv.memberId, true);
                          }}
                        >
                          {isEn ? 'Accept' : 'Đồng ý'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '3px 10px', fontSize: 11.5 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            respondToInvitation(inv.projectId, inv.memberId, false);
                          }}
                        >
                          {isEn ? 'Decline' : 'Từ chối'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredNotifications.slice(0, 8).map((n) => (
                  <div
                    key={n.id}
                    className={`notif-popover-item ${n.unread ? 'unread' : ''}`}
                    onClick={() => {
                      setNotifOpen(false);
                      openNotificationTarget(n);
                    }}
                  >
                    <div className="notif-popover-item-content">
                      <div className="notif-popover-item-title">
                        {isEn && n.titleEn ? n.titleEn : n.title}
                      </div>
                      <div className="notif-popover-item-desc">
                        {isEn && n.messageEn ? n.messageEn : n.message}
                      </div>
                      <div className="notif-popover-item-time">{isEn && n.timeEn ? n.timeEn : n.time}</div>
                    </div>
                  </div>
                ))}
                {filteredNotifications.length === 0 && showInvitations.length === 0 && (
                  <div style={{ padding: 18, textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {t('empty_notifications')}
                  </div>
                )}
              </div>

              <div className="notif-popover-footer">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('notifications');
                  }}
                  style={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: 'var(--color-royal)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    width: '100%',
                    padding: '6px 0',
                  }}
                >
                  {t('view_all_notifications')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div
          className="user-profile-menu"
          ref={userRef}
          onClick={() => {
            setUserMenuOpen((o) => !o);
            setNotifOpen(false);
          }}
          style={{
            position: 'relative',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 8px',
            borderRadius: 6,
          }}
        >
          <div
            className="user-avatar-circle"
            style={{
              width: 32,
              height: 32,
              fontSize: 13,
              fontWeight: 700,
              background: 'var(--color-royal)',
              color: '#fff',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              overflow: 'hidden',
            }}
          >
            {session?.avatar ? (
              <img
                src={session.avatar}
                alt={userName}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: '50%' }}
              />
            ) : (
              getInitials(userName)
            )}
          </div>
          <div className="user-name-role" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <h5 style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: 'var(--text-title)', whiteSpace: 'nowrap' }}>
              {shortName}
            </h5>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ color: 'var(--text-muted)' }}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>

          {userMenuOpen && (
            <div
              className="user-profile-dropdown"
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                background: '#FFFFFF',
                border: '1px solid var(--border-subtle)',
                borderRadius: 8,
                boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                width: 276,
                zIndex: 1200,
                overflow: 'hidden',
              }}
            >
              <div
                style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer' }}
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('settings');
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--color-midnight)' }}>{userName}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{userEmail}</div>
              </div>

              <div
                style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer' }}
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('settings');
                }}
              >
                <div style={{ fontSize: 12.5, color: 'var(--color-midnight)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>{t('nav_settings')}</span>
                </div>
              </div>

              <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    marginBottom: 8,
                  }}
                >
                  {t('theme_picker_title')}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {THEME_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      title={isEn ? opt.labelEn : opt.labelVi}
                      onClick={() => setTheme(opt.id)}
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: opt.swatch,
                        border: '2px solid #FFF',
                        boxShadow: theme === opt.id ? '0 0 0 2px var(--color-royal)' : '0 0 0 1px #CBD5E1',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
                <div className="ambient-toggle-row" style={{ marginTop: 8, paddingTop: 8 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-title)' }}>
                    {t('ambient_effects_label')}
                  </span>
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

              <div
                onClick={logout}
                style={{
                  padding: '10px 14px',
                  cursor: 'pointer',
                  color: '#DC2626',
                  fontSize: 12.5,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>{t('nav_logout')}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
