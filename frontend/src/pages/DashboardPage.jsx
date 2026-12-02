import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { getWorkflowStageLabel, normalizeWorkflowStage } from '../utils/workflow';

export default function DashboardPage() {
  const {
    activeProject,
    selectedProjectId,
    tasks,
    sprints,
    repositories,
    notifications,
    navigate,
    openDrawer,
    openModal,
  } = useApp();
  const { isEn, t } = useLanguage();

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const stats = useMemo(() => {
    const total = projectTasks.length;
    const doing = projectTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DOING').length;
    const reviewOrQa = projectTasks.filter((item) => {
      const st = normalizeWorkflowStage(item.status);
      return st === 'IN_REVIEW' || st === 'TESTING';
    }).length;
    const done = projectTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DONE').length;
    const totalSp = projectTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
    const doneSp = projectTasks
      .filter((item) => normalizeWorkflowStage(item.status) === 'DONE')
      .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
    return { total, doing, reviewOrQa, done, totalSp, doneSp };
  }, [projectTasks]);

  const activeSprint = useMemo(
    () =>
      sprints.find((s) => s.projectId === selectedProjectId && s.status === 'ACTIVE') ||
      sprints.find((s) => s.projectId === selectedProjectId),
    [sprints, selectedProjectId]
  );

  const pendingApprovals = useMemo(
    () =>
      projectTasks.filter((item) => {
        const st = normalizeWorkflowStage(item.status);
        return st === 'IN_REVIEW' || st === 'TESTING';
      }),
    [projectTasks]
  );

  const projectRepos = useMemo(
    () => repositories.filter((r) => r.projectId === selectedProjectId),
    [repositories, selectedProjectId]
  );

  const pct = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <section className="view-section">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-royal)', letterSpacing: '0.05em', marginBottom: 4 }}>
            {activeProject
              ? activeProject.courseName?.startsWith(activeProject.courseCode)
                ? activeProject.courseName
                : `${activeProject.courseCode} · ${activeProject.courseName}`
              : 'JIRAIYA'}
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
            {t('dash_title')} · {activeProject?.name || ''}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{t('dash_subtitle')}</p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('sprint-board')}>
            📌 {t('nav_sprint_board')}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => openModal('create-task')}>
            {t('btn_create_issue')}
          </button>
        </div>
      </div>

      {/* 4 KPI Stat Boxes */}
      <div className="stats-row" style={{ marginBottom: 22 }}>
        <div className="stat-box clickable-stat-card" onClick={() => navigate('issues')}>
          <div className="stat-box-title">{t('stat_total_tasks')}</div>
          <div className="stat-box-number">{stats.total}</div>
          <div className="stat-box-hint">{stats.totalSp} Story Points</div>
        </div>

        <div className="stat-box clickable-stat-card" onClick={() => navigate('sprint-board')}>
          <div className="stat-box-title">{t('stat_in_progress')}</div>
          <div className="stat-box-number" style={{ color: 'var(--color-royal)' }}>
            {stats.doing}
          </div>
          <div className="stat-box-hint">{isEn ? 'Active on Sprint Board' : 'Đang triển khai trên bảng'}</div>
        </div>

        <div className="stat-box clickable-stat-card" onClick={() => navigate('workflow')}>
          <div className="stat-box-title">{t('stat_pending_review')}</div>
          <div className="stat-box-number" style={{ color: '#D97706' }}>
            {stats.reviewOrQa}
          </div>
          <div className="stat-box-hint">{isEn ? 'Awaiting review / QA' : 'Cần duyệt hoặc kiểm thử'}</div>
        </div>

        <div className="stat-box clickable-stat-card" onClick={() => navigate('reports')}>
          <div className="stat-box-title">{t('stat_completed')}</div>
          <div className="stat-box-number" style={{ color: '#16A34A' }}>
            {stats.done}
          </div>
          <div className="stat-box-hint">
            {pct}% ({stats.doneSp} SP)
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: 18 }}>
        {/* Left: Active Sprint & Pending Approvals */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div>
                <h3 style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--text-title)' }}>
                  🔄 {activeSprint ? activeSprint.name : isEn ? 'Current Sprint' : 'Chu kỳ hiện tại'}
                </h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  {activeSprint?.goal || (isEn ? 'Active delivery cycle' : 'Chu kỳ bàn giao hiện tại')}
                </p>
              </div>
              <span className="badge badge-green">{activeSprint?.status || 'ACTIVE'}</span>
            </div>

            <div style={{ margin: '12px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
                <span>{isEn ? 'Completion Progress' : 'Tiến độ hoàn thành'}</span>
                <strong>{pct}%</strong>
              </div>
              <div style={{ height: 8, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: 'var(--color-royal)',
                    borderRadius: 999,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('backlog')}>
                {t('nav_backlog')}
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('sprint-board')}>
                {t('nav_sprint_board')} →
              </button>
            </div>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--text-title)' }}>
                ⚡ {isEn ? 'Pending Review & QA Queue' : 'Hàng đợi Phê duyệt & Kiểm thử'}
              </h3>
              <button type="button" className="btn btn-subtle btn-sm" onClick={() => navigate('workflow')}>
                {isEn ? 'Open Inbox →' : 'Mở hộp duyệt →'}
              </button>
            </div>

            {pendingApprovals.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {isEn ? 'All items in review/QA are cleared!' : 'Không có công việc nào đang chờ duyệt hoặc kiểm thử.'}
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {pendingApprovals.slice(0, 4).map((item) => {
                  const stage = normalizeWorkflowStage(item.status);
                  return (
                    <div
                      key={item.id}
                      onClick={() => openDrawer(item.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '10px 12px',
                        border: '1px solid var(--border-color)',
                        borderRadius: 8,
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="issue-key">{item.id}</span>
                          <strong style={{ fontSize: 13, color: 'var(--text-title)' }}>{item.title}</strong>
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                          {item.assignee} {item.branchName ? `· ⎇ ${item.branchName}` : ''}
                        </div>
                      </div>
                      <span className={`badge ${stage === 'IN_REVIEW' ? 'badge-yellow' : 'badge-purple'}`}>
                        {getWorkflowStageLabel(stage, isEn)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Linked Git Repos & Recent Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--text-title)' }}>
                💻 {t('nav_repositories')}
              </h3>
              <button type="button" className="btn btn-subtle btn-sm" onClick={() => navigate('repositories')}>
                {isEn ? 'All' : 'Tất cả'} →
              </button>
            </div>
            {projectRepos.map((repo) => (
              <div
                key={repo.id}
                onClick={() => navigate('repo-detail', repo.id)}
                style={{
                  padding: '10px 12px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  marginBottom: 8,
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-royal)' }}>{repo.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {repo.provider} · {repo.defaultBranch} · {repo.lastSync}
                  </div>
                </div>
                <span className="badge badge-blue">{repo.openPrs} PR</span>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--text-title)' }}>
                🔔 {isEn ? 'Recent Activity' : 'Hoạt động gần đây'}
              </h3>
              <button type="button" className="btn btn-subtle btn-sm" onClick={() => navigate('notifications')}>
                {isEn ? 'More' : 'Xem thêm'} →
              </button>
            </div>
            {notifications.slice(0, 4).map((n) => (
              <div
                key={n.id}
                onClick={() => n.targetId && openDrawer(n.targetId)}
                style={{
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border-subtle)',
                  cursor: n.targetId ? 'pointer' : 'default',
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-title)' }}>
                  {isEn && n.titleEn ? n.titleEn : n.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {isEn && n.messageEn ? n.messageEn : n.message}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
