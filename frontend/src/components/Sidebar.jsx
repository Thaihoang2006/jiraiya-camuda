import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials, normalizeWorkflowStage } from '../utils/workflow';

const XIANXIA_REALMS = [
  { min: 0, vi: 'Luyện Khí Kỳ', en: 'Qi Condensation' },
  { min: 15, vi: 'Trúc Cơ Kỳ', en: 'Foundation Realm' },
  { min: 40, vi: 'Kim Đan Kỳ', en: 'Golden Core' },
  { min: 80, vi: 'Nguyên Anh Kỳ', en: 'Nascent Soul' },
  { min: 140, vi: 'Hóa Thần Kỳ', en: 'Spirit Severing' },
  { min: 220, vi: 'Đại Thừa · Phi Thăng', en: 'Mahayana Ascension' },
];

const SIDEBAR_ITEMS = [
  {
    id: 'dashboard',
    labelKey: 'nav_dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" />
        <rect x="14" y="3" width="7" height="5" />
        <rect x="14" y="12" width="7" height="9" />
        <rect x="3" y="16" width="7" height="5" />
      </svg>
    ),
  },
  {
    id: 'projects',
    labelKey: 'nav_projects',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    id: 'initiatives',
    labelKey: 'nav_initiatives',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    ),
  },
  {
    id: 'sprints',
    labelKey: 'nav_sprints',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
      </svg>
    ),
  },
  {
    id: 'backlog',
    labelKey: 'nav_backlog',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" />
        <line x1="3" y1="18" x2="3.01" y2="18" />
      </svg>
    ),
  },
  {
    id: 'sprint-board',
    labelKey: 'nav_sprint_board',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18" />
        <path d="M15 3v18" />
      </svg>
    ),
  },
  {
    id: 'workflow',
    labelKey: 'nav_workflow',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
  {
    id: 'repositories',
    labelKey: 'nav_repositories',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    ),
  },
  {
    id: 'reports',
    labelKey: 'nav_reports',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const {
    session,
    route,
    navigate,
    tasks = [],
    activeProject,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    showToast,
  } = useApp();
  const { isEn, t } = useLanguage();
  const { theme, setXianxiaLevel } = useTheme();

  const elixirKey = `jiraiya_xianxia_elixir_${session?.username || 'guest'}`;
  const resetBaseKey = `jiraiya_xianxia_reset_${session?.username || 'guest'}`;
  const [elixirQi, setElixirQi] = useState(() => Number(localStorage.getItem(elixirKey) || 0));
  const [resetBaseSp, setResetBaseSp] = useState(() => Number(localStorage.getItem(resetBaseKey) || 0));

  useEffect(() => {
    setElixirQi(Number(localStorage.getItem(elixirKey) || 0));
    setResetBaseSp(Number(localStorage.getItem(resetBaseKey) || 0));
  }, [elixirKey, resetBaseKey]);

  const doneSp = useMemo(
    () =>
      tasks
        .filter((item) => normalizeWorkflowStage(item.status) === 'DONE')
        .reduce((sum, item) => sum + Number(item.storyPoints || 3), 0),
    [tasks]
  );

  const totalQi = Math.max(0, doneSp - resetBaseSp) + elixirQi;
  const realmIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < XIANXIA_REALMS.length; i++) {
      if (totalQi >= XIANXIA_REALMS[i].min) idx = i;
    }
    return idx;
  }, [totalQi]);

  useEffect(() => {
    setXianxiaLevel(realmIdx);
  }, [realmIdx, setXianxiaLevel]);

  const currentRealm = XIANXIA_REALMS[realmIdx];
  const nextRealm = XIANXIA_REALMS[realmIdx + 1] || null;
  const realmProgress = nextRealm
    ? Math.min(100, Math.round(((totalQi - currentRealm.min) / (nextRealm.min - currentRealm.min)) * 100))
    : 100;

  const prevRealmRef = useRef(realmIdx);
  useEffect(() => {
    if (theme === 'green' && realmIdx > prevRealmRef.current) {
      window.dispatchEvent(
        new CustomEvent('jiraiya-xianxia-breakthrough', {
          detail: {
            level: realmIdx,
            titleVi: currentRealm.vi,
            titleEn: currentRealm.en,
          },
        })
      );
      showToast?.(
        isEn
          ? `⚡ Realm Breakthrough! Entered ${currentRealm.en}`
          : `⚡ ĐỘT PHÁ CẢNH GIỚI! Đã bước vào ${currentRealm.vi}`,
        'success'
      );
    }
    prevRealmRef.current = realmIdx;
  }, [realmIdx, theme, currentRealm, isEn, showToast]);

  const handleConsumeElixir = () => {
    const next = elixirQi + 1;
    setElixirQi(next);
    localStorage.setItem(elixirKey, String(next));
  };

  const handleSwordForm = () => {
    window.dispatchEvent(
      new CustomEvent('jiraiya-xianxia-sword-rain', {
        detail: { level: realmIdx },
      })
    );
  };

  const handleResetCultivation = () => {
    setElixirQi(0);
    setResetBaseSp(doneSp);
    localStorage.setItem(elixirKey, '0');
    localStorage.setItem(resetBaseKey, String(doneSp));
    prevRealmRef.current = 0;
    setXianxiaLevel(0);
    showToast?.(
      isEn ? '↺ Cultivation reset to Qi Condensation.' : '↺ Đã tán công trọng tu về Luyện Khí Kỳ.',
      'info'
    );
  };

  const activeNavId =
    route.tab === 'project-detail'
      ? 'projects'
      : route.tab === 'issue-detail' || route.tab === 'create-task'
        ? 'backlog'
        : route.tab === 'repo-detail'
          ? 'repositories'
          : route.tab;

  const userName = session?.name || 'Thái Hoàng Nguyễn';

  return (
    <>
      <aside className={`app-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`} id="appSidebar">
        <div className="sidebar-header">
          <div className="brand-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div className="brand-logo-jiraiya" style={{ cursor: 'pointer' }} onClick={() => navigate('dashboard')}>
              <span className="logo-jirai">Jirai</span>
              <span className="logo-ya">ya</span>
            </div>
            <button
              type="button"
              className="sidebar-collapse-btn"
              id="btn-toggle-sidebar"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <path d="m14 9-3 3 3 3" />
              </svg>
            </button>
          </div>
        </div>

        <div className="sidebar-main">
          <ul className="sidebar-nav">
            <li className="nav-section-title">{t('nav_workspace')}</li>
            {SIDEBAR_ITEMS.map((item) => (
              <li
                key={item.id}
                className={`nav-item ${activeNavId === item.id ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{t(item.labelKey)}</span>
              </li>
            ))}
          </ul>
        </div>

        {theme === 'green' && !sidebarCollapsed && (
          <div className="xianxia-sect-card">
            <div className="xianxia-sect-header">
              <span>⛩️ {isEn ? 'Jade Sword Sect' : 'Thanh Ngọc Kiếm Tông'}</span>
              <span className="xianxia-realm-badge">{isEn ? currentRealm.en : currentRealm.vi}</span>
            </div>
            <div className="xianxia-sect-meta">
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activeProject?.name || (isEn ? 'Inner Sect' : 'Nội Môn')}
              </span>
              <span>
                {totalQi}
                {nextRealm ? `/${nextRealm.min}` : '+'} {isEn ? 'Qi' : 'Khí'}
              </span>
            </div>
            <div className="xianxia-qi-track">
              <div className="xianxia-qi-fill" style={{ width: `${realmProgress}%` }} />
            </div>
            <div className="xianxia-sect-actions">
              <button type="button" className="xianxia-mini-btn" onClick={handleConsumeElixir}>
                💊 {isEn ? 'Elixir +1' : 'Luyện Đan'}
              </button>
              <button type="button" className="xianxia-mini-btn" onClick={handleSwordForm}>
                ⚔️ {isEn ? 'Sword Rain' : 'Vạn Kiếm'}
              </button>
              <button
                type="button"
                className="xianxia-mini-btn xianxia-reset-btn"
                onClick={handleResetCultivation}
                title={isEn ? 'Reset level' : 'Reset cấp'}
              >
                ↺
              </button>
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          <div className="sidebar-user-card" onClick={() => navigate('settings')} style={{ cursor: 'pointer' }}>
            <div className="user-avatar" style={{ overflow: 'hidden' }}>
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
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{userName}</div>
            </div>
            <button
              type="button"
              className="sidebar-gear-btn"
              onClick={(e) => {
                e.stopPropagation();
                navigate('settings');
              }}
              aria-label={t('nav_settings')}
              title={t('nav_settings')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <div
        className={`sidebar-backdrop ${mobileSidebarOpen ? 'active' : ''}`}
        onClick={() => setMobileSidebarOpen(false)}
      />
    </>
  );
}
