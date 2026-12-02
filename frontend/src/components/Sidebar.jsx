import React from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { getInitials } from '../utils/workflow';

const NAV_GROUPS = [
  {
    sectionKey: 'nav_sec_workspace',
    items: [
      { id: 'dashboard', labelKey: 'nav_dashboard', icon: '📊' },
      { id: 'projects', labelKey: 'nav_projects', icon: '📁' },
      { id: 'initiatives', labelKey: 'nav_initiatives', icon: '🎯' },
    ],
  },
  {
    sectionKey: 'nav_sec_agile',
    items: [
      { id: 'sprints', labelKey: 'nav_sprints', icon: '🔄' },
      { id: 'backlog', labelKey: 'nav_backlog', icon: '📋' },
      { id: 'sprint-board', labelKey: 'nav_sprint_board', icon: '📌' },
      { id: 'issues', labelKey: 'nav_issues', icon: '🎫' },
      { id: 'my-tasks', labelKey: 'nav_my_tasks', icon: '✅' },
    ],
  },
  {
    sectionKey: 'nav_sec_delivery',
    items: [
      { id: 'workflow', labelKey: 'nav_workflow', icon: '⚡' },
      { id: 'repositories', labelKey: 'nav_repositories', icon: '💻' },
      { id: 'reports', labelKey: 'nav_reports', icon: '📈' },
      { id: 'members', labelKey: 'nav_members', icon: '👥' },
    ],
  },
];

export default function Sidebar() {
  const {
    session,
    route,
    navigate,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useApp();
  const { isEn, t } = useLanguage();

  const activeNavId =
    route.tab === 'project-detail'
      ? 'projects'
      : route.tab === 'issue-detail' || route.tab === 'create-task'
        ? 'issues'
        : route.tab === 'repo-detail'
          ? 'repositories'
          : route.tab;

  const userName = session?.name || 'Thái Hoàng Nguyễn';
  const roleLabel =
    session?.role === 'LEADER'
      ? isEn
        ? 'Team Lead'
        : 'Trưởng nhóm'
      : isEn
        ? 'Member'
        : 'Thành viên';

  return (
    <>
      {mobileSidebarOpen && (
        <div
          className="sidebar-backdrop active"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <aside className={`app-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div
            className="brand-box"
            role="button"
            tabIndex={0}
            onClick={() => navigate('dashboard')}
            onKeyDown={(e) => e.key === 'Enter' && navigate('dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
          >
            <span
              className="brand-logo-jiraiya"
              style={{
                fontSize: 21,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
              }}
            >
              <span className="logo-jirai">Jirai</span>
              <span className="logo-ya" style={{ color: '#93C5FD' }}>ya</span>
            </span>
          </div>

          <button
            type="button"
            className="sidebar-collapse-btn"
            aria-label="Toggle sidebar"
            onClick={() => setSidebarCollapsed((c) => !c)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              {sidebarCollapsed ? (
                <polyline points="9 18 15 12 9 6" />
              ) : (
                <polyline points="15 18 9 12 15 6" />
              )}
            </svg>
          </button>
        </div>

        <div className="sidebar-main">
          <nav className="sidebar-nav">
            {NAV_GROUPS.map((group) => (
              <div key={group.sectionKey} style={{ marginBottom: 14 }}>
                <div className="nav-section-title">{t(group.sectionKey)}</div>
                {group.items.map((item) => {
                  const isActive = activeNavId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => navigate(item.id)}
                      style={{ width: '100%', textAlign: 'left', border: 'none' }}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      <span>{t(item.labelKey)}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-divider" />
          <div
            className="sidebar-user-card"
            onClick={() => navigate('settings')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate('settings')}
          >
            <div className="user-avatar">{getInitials(userName)}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{userName}</div>
              <div className="sidebar-user-role">{roleLabel}</div>
            </div>
            <button
              type="button"
              className="sidebar-gear-btn sidebar-user-settings-btn"
              title={t('nav_settings')}
              onClick={(e) => {
                e.stopPropagation();
                navigate('settings');
              }}
            >
              ⚙️
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
