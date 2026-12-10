import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { getWorkflowStageLabel, normalizeWorkflowStage } from '../utils/workflow';

export default function BacklogPage() {
  const {
    session,
    projects = [],
    activeProject,
    sprints,
    epics,
    tasks,
    selectedProjectId,
    updateTask,
    openModal,
    openDrawer,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [selectedEpicId, setSelectedEpicId] = useState('ALL');
  const [search, setSearch] = useState('');
  const [leaderScope, setLeaderScope] = useState('MINE');

  const isProjectLeader = useMemo(() => {
    if (!activeProject) return false;
    if (String(activeProject.myRole || '').toUpperCase() === 'LEADER') return true;
    const email = String(session?.email || '').trim().toLowerCase();
    const leaderUser = String(activeProject.leaderUsername || '').trim().toLowerCase();
    if (email && leaderUser && email === leaderUser) return true;
    return (activeProject.members || []).some(
      (m) => String(m.email || '').trim().toLowerCase() === email && String(m.role || '').toUpperCase() === 'LEADER'
    );
  }, [activeProject, session]);

  const isAssignedToMe = (item) => {
    const assignee = String(item.assignee || '').trim().toLowerCase();
    const myEmail = String(session?.email || '').trim().toLowerCase();
    const myName = String(session?.name || '').trim().toLowerCase();
    return Boolean(assignee && ((myEmail && assignee === myEmail) || (myName && assignee === myName)));
  };

  const projectEpics = useMemo(
    () => epics.filter((e) => e.projectId === selectedProjectId),
    [epics, selectedProjectId]
  );

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === selectedProjectId && s.status !== 'COMPLETED'),
    [sprints, selectedProjectId]
  );

  const baseProjectTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((item) => {
      if (item.projectId !== selectedProjectId) return false;
      if (selectedEpicId !== 'ALL' && item.epicId !== selectedEpicId) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, selectedProjectId, selectedEpicId, search]);

  const personalCount = useMemo(
    () => baseProjectTasks.filter(isAssignedToMe).length,
    [baseProjectTasks, session]
  );
  const teamCount = baseProjectTasks.length - personalCount;

  const projectTasks = useMemo(() => {
    if (!isProjectLeader) return baseProjectTasks;
    if (leaderScope === 'MINE') return baseProjectTasks.filter(isAssignedToMe);
    if (leaderScope === 'TEAM') return baseProjectTasks.filter((item) => !isAssignedToMe(item));
    return baseProjectTasks;
  }, [baseProjectTasks, isProjectLeader, leaderScope, session]);

  const buckets = [
    ...projectSprints.map((s) => ({
      id: s.id,
      title: s.name,
      status: s.status,
      dates: `${s.startDate} → ${s.endDate}`,
      items: projectTasks.filter((item) => item.sprintId === s.id),
    })),
    {
      id: '',
      title: isEn ? 'Unscheduled Backlog' : 'Công việc chưa vào Sprint',
      status: 'BACKLOG',
      dates: '',
      items: projectTasks.filter((item) => !item.sprintId),
    },
  ];

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)' }}>
            {t('backlog_title')}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
            {isEn ? 'Plan epics, refine issues, and assign work into sprints.' : 'Quản lý Epic, sắp xếp danh sách công việc và phân bổ vào các chu kỳ Sprint.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={projects.length === 0}
            title={
              projects.length === 0
                ? isEn
                  ? 'Please create or join a project first'
                  : 'Bạn cần tạo hoặc tham gia dự án trước'
                : undefined
            }
            onClick={() => openModal('create-epic')}
          >
            + Epic
          </button>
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
            {t('btn_create_issue')}
          </button>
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

      <div className="backlog-toolbar-container" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div className="backlog-primary-toolbar">
          <div className="backlog-search-wrap">
            <span className="backlog-search-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('search_placeholder')}
            />
          </div>
        </div>

        {isProjectLeader && (
          <div className="table-tabs" style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`tab-btn ${leaderScope === 'MINE' ? 'active' : ''}`}
              onClick={() => setLeaderScope('MINE')}
            >
              {isEn ? `My Tasks (${personalCount})` : `Công việc cá nhân (${personalCount})`}
            </button>
            <button
              type="button"
              className={`tab-btn ${leaderScope === 'TEAM' ? 'active' : ''}`}
              onClick={() => setLeaderScope('TEAM')}
            >
              {isEn ? `Team Tasks (${teamCount})` : `Công việc của các thành viên (${teamCount})`}
            </button>
            <button
              type="button"
              className={`tab-btn ${leaderScope === 'ALL' ? 'active' : ''}`}
              onClick={() => setLeaderScope('ALL')}
            >
              {isEn ? `All (${baseProjectTasks.length})` : `Tất cả (${baseProjectTasks.length})`}
            </button>
          </div>
        )}
      </div>

      <div className="backlog-layout">
        {/* Epics Panel */}
        <div className="epic-panel" id="backlog-epic-sidebar">
          <div className="epic-panel-header">
            <strong style={{ fontSize: 13.5 }}>EPICS</strong>
            <button type="button" className="btn btn-subtle btn-sm" onClick={() => openModal('create-epic')}>
              +
            </button>
          </div>
          <div className="epic-list">
            <div
              className={`epic-item-card ${selectedEpicId === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedEpicId('ALL')}
            >
              <strong style={{ fontSize: 13 }}>{isEn ? 'All Epics' : 'Tất cả Epic'}</strong>
            </div>
            {projectEpics.map((ep) => (
              <div
                key={ep.id}
                className={`epic-item-card ${selectedEpicId === ep.id ? 'active' : ''}`}
                onClick={() => setSelectedEpicId(ep.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: ep.color || '#7C3AED',
                      flexShrink: 0,
                    }}
                  />
                  <strong style={{ fontSize: 13 }}>{ep.name}</strong>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>{ep.summary}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sprint & Backlog Buckets */}
        <div className="backlog-content" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {buckets.map((bucket) => (
            <div key={bucket.id || 'backlog'} className="sprint-container-box">
              <div className="sprint-header">
                <div className="sprint-header-left">
                  <span className="sprint-header-title">{bucket.title}</span>
                  <span className="badge badge-gray">{bucket.items.length}</span>
                  {bucket.dates && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{bucket.dates}</span>}
                </div>
                <div className="sprint-header-right">
                  <span className={`badge ${bucket.status === 'ACTIVE' ? 'badge-green' : 'badge-blue'}`}>
                    {bucket.status === 'ACTIVE'
                      ? isEn
                        ? 'Active'
                        : 'Đang diễn ra'
                      : bucket.status === 'BACKLOG'
                        ? isEn
                          ? 'Backlog'
                          : 'Chưa vào Sprint'
                        : isEn
                          ? 'Planned'
                          : 'Kế hoạch'}
                  </span>
                </div>
              </div>

              <div className="sprint-issue-list">
                {bucket.items.map((item) => {
                  const stage = normalizeWorkflowStage(item.status);
                  return (
                    <div key={item.id} className="backlog-issue-row">
                      <div className="backlog-row-left" onClick={() => openDrawer(item.id)} style={{ cursor: 'pointer' }}>
                        <span className={`issue-type-badge issue-type-${String(item.type || 'task').toLowerCase()}`}>
                          {item.type}
                        </span>
                        <span className="issue-key">{item.id}</span>
                        <span className="backlog-row-title">{item.title}</span>
                      </div>

                      <div className="backlog-row-right">
                        <span
                          className={`badge ${
                            stage === 'DONE'
                              ? 'badge-green'
                              : stage === 'REWORK' || stage === 'BLOCKED'
                                ? 'badge-red'
                                : 'badge-blue'
                          }`}
                        >
                          {getWorkflowStageLabel(stage, isEn)}
                        </span>
                        <select
                          className="form-control"
                          value={item.sprintId || ''}
                          onChange={(e) => updateTask(item.id, { sprintId: e.target.value })}
                          style={{ width: 130, fontSize: 12, padding: '4px 8px' }}
                          aria-label="Move to sprint"
                        >
                          <option value="">{isEn ? 'No Sprint' : 'Chưa vào Sprint'}</option>
                          {projectSprints.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <span className="story-points-badge">{item.storyPoints || 3} SP</span>
                      </div>
                    </div>
                  );
                })}
                {bucket.items.length === 0 && (
                  <div style={{ padding: 16, textAlign: 'center', fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {isEn ? 'No issues in this container.' : 'Chưa có công việc nào.'}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
