import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject, cleanSprintName, getInitials, getUserProjectRole, isTaskAssignee, normalizeWorkflowStage, resolveAssigneeDisplay } from '../utils/workflow';

export default function DashboardPage() {
  const {
    session,
    activeProject,
    projects,
    members,
    selectedProjectId,
    setSelectedProjectId,
    tasks,
    sprints,
    repositories,
    commits,
    notifications,
    navigate,
    openDrawer,
    openModal,
    openNotificationTarget,
  } = useApp();
  const { isEn, t } = useLanguage();

  const filteredTasks = useMemo(
    () => (selectedProjectId ? tasks.filter((item) => item.projectId === selectedProjectId) : tasks),
    [tasks, selectedProjectId]
  );

  const projectSprints = useMemo(
    () => (selectedProjectId ? sprints.filter((s) => s.projectId === selectedProjectId) : sprints),
    [sprints, selectedProjectId]
  );

  const activeSprint = useMemo(
    () => projectSprints.find((s) => s.status === 'ACTIVE') || projectSprints[0] || null,
    [projectSprints]
  );

  const sprintTasks = useMemo(
    () => (activeSprint ? filteredTasks.filter((item) => item.sprintId === activeSprint.id) : []),
    [filteredTasks, activeSprint]
  );

  const sprintTotalSP = sprintTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const sprintDoneSP = sprintTasks
    .filter((item) => normalizeWorkflowStage(item.status) === 'DONE')
    .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const sprintPercent = sprintTotalSP > 0 ? Math.round((sprintDoneSP / sprintTotalSP) * 100) : 0;

  const today = new Date().toISOString().split('T')[0];
  const uncompletedTasks = filteredTasks.filter((item) => normalizeWorkflowStage(item.status) !== 'DONE');
  const overdueTasks = uncompletedTasks.filter((item) => item.dueDate && item.dueDate < today);
  const highPriorityTasks = uncompletedTasks.filter(
    (item) => String(item.priority || '').toUpperCase() === 'CRITICAL' || String(item.priority || '').toUpperCase() === 'HIGH'
  );
  const attentionCount = new Set([...overdueTasks.map((x) => x.id), ...highPriorityTasks.map((x) => x.id)]).size;

  const myTasks = uncompletedTasks.filter((item) => isTaskAssignee(item, session));

  const reviewTasks = filteredTasks.filter((item) => {
    const st = normalizeWorkflowStage(item.status);
    return st === 'IN_REVIEW' || st === 'TESTING';
  });

  const projectRepos = useMemo(
    () => (selectedProjectId ? repositories.filter((r) => r.projectId === selectedProjectId) : repositories),
    [repositories, selectedProjectId]
  );

  const workloadByMember = useMemo(() => {
    const map = new Map();
    uncompletedTasks.forEach((item) => {
      const name = item.assignee
        ? resolveAssigneeDisplay(item.assignee, members, projects, item.projectId)
        : isEn
          ? 'Unassigned'
          : 'Chưa giao';
      map.set(name, (map.get(name) || 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [uncompletedTasks, members, projects, isEn]);

  const maxWorkload = Math.max(1, ...workloadByMember.map(([, count]) => count));

  return (
    <section id="view-dashboard" className="view-section">
      <div className="page-header" style={{ marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-royal)', textTransform: 'uppercase', marginBottom: 4 }}>
            Jiraiya / <span>{t('nav_dashboard')}</span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 600, color: 'var(--text-heading)', margin: '4px 0 6px' }}>
            {t('nav_dashboard')}
          </h1>
          <p style={{ color: '#6B7A8C', fontSize: 13.5, margin: 0 }}>{t('workspace_overview_title')}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{t('dash_subtitle')}</p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {canManageProject(activeProject, session) && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={projects.length === 0}
              title={
                projects.length === 0
                  ? isEn
                    ? 'Please create or join a project first'
                    : 'Bạn cần tạo hoặc tham gia dự án trước'
                  : undefined
              }
              onClick={() => openModal('create-task')}
            >
              + {t('btn_create_issue_top')}
            </button>
          )}
        </div>
      </div>

      {projects.length === 0 && (
        <div
          className="card"
          role="alert"
          style={{
            padding: '12px 16px',
            marginBottom: 16,
            border: '1px solid rgba(217, 119, 6, 0.38)',
            background: 'rgba(254, 243, 199, 0.45)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 13.5, fontWeight: 600, color: '#92400E' }}>
            {isEn
              ? 'You have no projects yet. Create or join a project before creating tasks.'
              : 'Bạn chưa có dự án nào. Vui lòng tạo hoặc tham gia dự án trước khi tạo công việc.'}
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal('create-project')}>
            + {isEn ? 'Create Project' : 'Tạo dự án'}
          </button>
        </div>
      )}

      {/* 4 Summary Stat Cards */}
      <div
        className="stats-row"
        style={!activeSprint ? { gridTemplateColumns: 'repeat(2, 1fr)' } : undefined}
      >
        <div className="stat-box" style={{ cursor: 'pointer' }} onClick={() => navigate('projects')}>
          <div className="stat-box-title">
            <span>{t('active_projects_stat')}</span>
          </div>
          <div className="stat-box-number" style={{ color: '#1E293B' }}>
            {projects.length}
          </div>
          <div className="stat-box-hint" style={{ color: '#64748B' }}>
            {projects.length} {isEn ? 'active projects' : 'dự án trong nhóm'}
          </div>
        </div>

        {activeSprint && (
          <>
            <div className="stat-box" style={{ cursor: 'pointer' }} onClick={() => navigate('sprint-board')}>
              <div className="stat-box-title">
                <span>{t('sprint_completion_stat')}</span>
              </div>
              <div className="stat-box-number" style={{ color: '#1E293B' }}>
                {sprintDoneSP} / {sprintTotalSP} <small style={{ fontSize: 14 }}>SP</small>
              </div>
              <div className="stat-box-hint" style={{ color: '#64748B' }}>
                {sprintTasks.length} {isEn ? 'sprint issues' : 'công việc trong Sprint'}
              </div>
            </div>

            <div className="stat-box" style={{ cursor: 'pointer' }} onClick={() => navigate('sprints')}>
              <div className="stat-box-title">
                <span>{t('sprint_progress_stat')}</span>
              </div>
              <div className="stat-box-number" style={{ color: '#1E293B' }}>
                {sprintPercent}%
              </div>
              <div className="stat-box-hint" style={{ color: '#64748B' }}>
                {`${cleanSprintName(activeSprint.name)} · ${activeSprint.endDate}`}
              </div>
            </div>
          </>
        )}

        <div className="stat-box" style={{ cursor: 'pointer' }} onClick={() => navigate('issues')}>
          <div className="stat-box-title">
            <span>{t('attention_issues_stat')}</span>
          </div>
          <div className="stat-box-number" style={{ color: '#EF4444' }}>
            {attentionCount}
          </div>
          <div className="stat-box-hint" style={{ color: '#64748B' }}>
            {isEn
              ? `${overdueTasks.length} overdue · ${highPriorityTasks.length} high priority`
              : `${overdueTasks.length} quá hạn · ${highPriorityTasks.length} ưu tiên cao`}
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid (8 cols / 4 cols) */}
      <div className="sw-dashboard-grid">
        <div className="sw-col-8">
          {/* Active Sprint Box (chỉ hiển thị khi có Sprint) */}
          {activeSprint && (
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#1E293B' }}>
                    {cleanSprintName(activeSprint.name)}
                  </h3>
                  <span
                    className="badge"
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      background:
                        activeSprint.status === 'ACTIVE'
                          ? '#FEF3C7'
                          : activeSprint.status === 'COMPLETED'
                            ? '#DCFCE7'
                            : '#EFF6FF',
                      color:
                        activeSprint.status === 'ACTIVE'
                          ? '#B45309'
                          : activeSprint.status === 'COMPLETED'
                            ? '#15803D'
                            : '#1D4ED8',
                      border:
                        activeSprint.status === 'ACTIVE'
                          ? '1px solid #FCD34D'
                          : activeSprint.status === 'COMPLETED'
                            ? '1px solid #86EFAC'
                            : '1px solid #BFDBFE',
                    }}
                  >
                    {activeSprint.status === 'ACTIVE'
                      ? t('sprint_active')
                      : activeSprint.status === 'COMPLETED'
                        ? isEn
                          ? 'Completed'
                          : 'Đã hoàn thành'
                        : isEn
                          ? 'Planned'
                          : 'Kế hoạch'}
                  </span>
                </div>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => navigate('sprint-board')}>
                  {t('btn_open_sprint_board')}
                </button>
              </div>

              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 12 }}>
                <strong>{isEn ? 'Goal:' : 'Mục tiêu:'}</strong> {activeSprint.goal || '—'}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4, fontWeight: 600 }}>
                <span>
                  {t('dash_sp_progress')}:{' '}
                  <strong>
                    {sprintDoneSP} / {sprintTotalSP} SP ({sprintPercent}%)
                  </strong>
                </span>
                <span style={{ color: 'var(--color-royal)' }}>
                  {sprintTasks.length} {isEn ? 'Issues' : 'công việc'}
                </span>
              </div>

              <div style={{ height: 8, background: 'var(--border-color)', borderRadius: 4, overflow: 'hidden', marginBottom: 6 }}>
                <div
                  style={{
                    width: `${sprintPercent}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #3B82F6, #10B981)',
                    borderRadius: 4,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          )}

          {/* Joined Projects (List View) */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>{t('joined_projects_title')}</h3>
              <span
                style={{ fontSize: 12, color: 'var(--color-royal)', cursor: 'pointer', fontWeight: 600 }}
                onClick={() => navigate('projects')}
              >
                {t('btn_view_all_projects')}
              </span>
            </div>

            {projects.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 18, color: 'var(--text-muted)', fontSize: 13 }}>
                {isEn ? 'You have not joined any projects yet.' : 'Bạn chưa tham gia dự án nào.'}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{isEn ? 'Code' : 'Mã'}</th>
                      <th>{isEn ? 'Project' : 'Tên dự án'}</th>
                      <th>{isEn ? 'Role' : 'Vai trò'}</th>
                      <th>{isEn ? 'Progress' : 'Tiến độ'}</th>
                      <th>{isEn ? 'Due' : 'Hạn nộp'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => {
                      const pTasks = tasks.filter((item) => item.projectId === p.id);
                      const done = pTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DONE').length;
                      const pct = pTasks.length > 0 ? Math.round((done / pTasks.length) * 100) : 0;
                      const isSelected = p.id === selectedProjectId;
                      const role = getUserProjectRole(p, session);
                      const roleLabel =
                        role === 'LEADER'
                          ? t('role_leader')
                          : role === 'DEPUTY'
                            ? t('role_deputy')
                            : t('role_member');
                      return (
                        <tr
                          key={p.id}
                          onClick={() => {
                            setSelectedProjectId(p.id);
                            navigate('project-detail', p.id);
                          }}
                          style={{
                            cursor: 'pointer',
                            background: isSelected ? 'rgba(37, 99, 235, 0.05)' : undefined,
                          }}
                        >
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <span className="project-code-tag">{p.courseCode || p.id}</span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{p.name}</div>
                            {p.courseName && (
                              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{p.courseName}</div>
                            )}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <span
                              className={`project-role-badge ${
                                role === 'LEADER' ? 'role-leader' : role === 'DEPUTY' ? 'role-deputy' : 'role-member'
                              }`}
                            >
                              {roleLabel}
                            </span>
                          </td>
                          <td style={{ minWidth: 95, width: 110 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 600, marginBottom: 3 }}>
                              <span style={{ color: 'var(--color-royal)' }}>{pct}%</span>
                              <span style={{ color: 'var(--text-muted)' }}>
                                {done}/{pTasks.length}
                              </span>
                            </div>
                            <div className="progress-bar-track" style={{ height: 5 }}>
                              <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                            {p.dueDate || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* My Assigned Issues */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{t('dash_my_assigned_issues')}</span>
              </h3>
              <span
                style={{ fontSize: 12, color: 'var(--color-royal)', cursor: 'pointer', fontWeight: 600 }}
                onClick={() => navigate('issues')}
              >
                {t('btn_view_all_issues')}
              </span>
            </div>

            {myTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>
                {isEn ? 'No open issues assigned to you right now.' : 'Bạn không có Issue nào cần xử lý lúc này.'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {myTasks.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openDrawer(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: 'var(--bg-page)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                      <span className={`issue-type-badge issue-type-${String(item.type || 'task').toLowerCase()}`}>
                        {item.type}
                      </span>
                      <span className="issue-key">{item.id}</span>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: 'var(--text-title)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.title}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                      <span className="story-points-badge">{item.storyPoints || 3} SP</span>
                      <span
                        style={{
                          fontSize: 11.5,
                          color: item.dueDate < today ? '#DC2626' : 'var(--text-muted)',
                          fontWeight: 600,
                        }}
                      >
                        {item.dueDate || ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Awaiting Review & QA (Zero Camunda Jargon) */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{t('dash_awaiting_review')}</span>
              </h3>
              <span className="workflow-badge-in-review">{reviewTasks.length} tasks</span>
            </div>

            {reviewTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12.5 }}>
                {isEn ? 'No tasks awaiting review or QA right now.' : 'Không có công việc nào đang chờ duyệt hoặc kiểm thử.'}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {reviewTasks.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openDrawer(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: '#FFFBEB',
                      border: '1px solid #FDE68A',
                      borderRadius: 8,
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <span className="issue-key">{item.id}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#92400E' }}>{item.title}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDrawer(item.id);
                      }}
                    >
                      {isEn ? 'Review' : 'Duyệt ngay'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 4 Columns */}
        <div className="sw-col-4">
          {/* Recent Activities */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h4 style={{ margin: 0, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{t('recent_activities_title')}</span>
              </h4>
              <span
                style={{ fontSize: 11, color: 'var(--color-royal)', cursor: 'pointer', fontWeight: 600 }}
                onClick={() => navigate('notifications')}
              >
                {t('btn_activity_log')}
              </span>
            </div>

            {notifications.slice(0, 4).map((n) => (
              <div
                key={n.id}
                onClick={() => openNotificationTarget(n)}
                style={{
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border-subtle)',
                  cursor: n.targetId ? 'pointer' : 'default',
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-heading)' }}>
                  {isEn && n.titleEn ? n.titleEn : n.title}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  {isEn && n.messageEn ? n.messageEn : n.message}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>
                  {isEn && n.timeEn ? n.timeEn : n.time}
                </div>
              </div>
            ))}
          </div>

          {/* Git Repos */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h4 style={{ margin: 0, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{t('dash_git_repos')}</span>
              </h4>
              <span
                style={{ fontSize: 11.5, color: 'var(--color-royal)', cursor: 'pointer', fontWeight: 600 }}
                onClick={() => navigate('repositories')}
              >
                {t('btn_view_repos')}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {projectRepos.map((repo) => (
                <div
                  key={repo.id}
                  onClick={() => navigate('repo-detail', repo.id)}
                  style={{
                    padding: '9px 12px',
                    background: 'var(--bg-page)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 8,
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-royal)' }}>{repo.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {repo.provider} · {repo.defaultBranch}
                    </div>
                  </div>
                  <span className="badge badge-blue">{repo.openPrs} PR</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Commits */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h4 style={{ margin: 0, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{t('dash_recent_commits')}</span>
              </h4>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>main branch</span>
            </div>
            {commits.slice(0, 4).map((c) => (
              <div key={c.sha} className="git-commit-item" style={{ padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                  <code className="git-commit-hash">{c.sha}</code>
                  <span style={{ color: 'var(--text-muted)' }}>{c.time}</span>
                </div>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-title)', marginTop: 2 }}>{c.message}</div>
              </div>
            ))}
          </div>

          {/* Team Workload */}
          <div className="card">
            <h4 style={{ margin: '0 0 12px 0', fontSize: 14 }}>{t('dash_team_workload')}</h4>
            {workloadByMember.map(([name, count]) => (
              <div key={name} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: 'var(--color-royal)',
                        color: '#FFF',
                        fontSize: 9.5,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {getInitials(name)}
                    </span>
                    <span>{name}</span>
                  </span>
                  <strong>{count}</strong>
                </div>
                <div className="progress-bar-track" style={{ height: 5 }}>
                  <div className="progress-bar-fill" style={{ width: `${Math.round((count / maxWorkload) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
