import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject, cleanSprintName, normalizeWorkflowStage } from '../utils/workflow';

export default function SprintsPage() {
  const {
    session,
    activeProject,
    projects,
    sprints,
    tasks,
    selectedProjectId,
    setSelectedSprintId,
    startSprint,
    deleteSprint,
    navigate,
    openModal,
    openDrawer,
  } = useApp();
  const { isEn, t } = useLanguage();
  const canManage = canManageProject(activeProject, session);

  const [cycleFilter, setCycleFilter] = useState('all'); // 'all' | 'active' | 'future' | 'completed'
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'
  const [expandedIds, setExpandedIds] = useState(() => new Set(['SPR-02']));

  const allSprints = useMemo(
    () => sprints.filter((sp) => sp.projectId === selectedProjectId),
    [sprints, selectedProjectId]
  );

  const projTasks = useMemo(
    () => tasks.filter((item) => item.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const activeSprint = allSprints.find((sp) => sp.status === 'ACTIVE') || null;
  const activeSprintIsRunning = activeSprint?.status === 'ACTIVE';
  const activeSprintIsDone = activeSprint?.status === 'COMPLETED';
  const metricSprint = activeSprint || allSprints[0] || null;
  const activeTasks = metricSprint ? projTasks.filter((item) => item.sprintId === metricSprint.id) : [];
  const activeCommittedSP = activeTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const activeDoneTasks = activeTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DONE');
  const activeDoneSP = activeDoneTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const activePct = activeCommittedSP > 0 ? Math.round((activeDoneSP / activeCommittedSP) * 100) : 0;
  const backlogCount = projTasks.filter((item) => !item.sprintId).length;

  const displaySprints = useMemo(() => {
    if (cycleFilter === 'active') return allSprints.filter((sp) => sp.status === 'ACTIVE');
    if (cycleFilter === 'future') return allSprints.filter((sp) => sp.status === 'FUTURE' || sp.status === 'PLANNED' || !sp.status);
    if (cycleFilter === 'completed') return allSprints.filter((sp) => sp.status === 'COMPLETED');
    return allSprints;
  }, [allSprints, cycleFilter]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const groups = [
    { key: 'ACTIVE', label: isEn ? 'Active' : 'Đang diễn ra', color: '#D97706', items: displaySprints.filter((sp) => sp.status === 'ACTIVE') },
    { key: 'FUTURE', label: isEn ? 'Upcoming' : 'Sắp tới', color: '#3B82F6', items: displaySprints.filter((sp) => sp.status === 'FUTURE' || sp.status === 'PLANNED' || !sp.status) },
    { key: 'COMPLETED', label: isEn ? 'Completed' : 'Đã hoàn thành', color: '#10B981', items: displaySprints.filter((sp) => sp.status === 'COMPLETED') },
  ];

  return (
    <section id="view-sprints" className="view-section">
      <div className="page-header" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ display: 'inline-flex', alignItems: 'center', gap: 8, margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--text-heading)' }}>
            <span>{t('nav_sprints')}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '4px 0 0' }}>{t('sprints_subtitle')}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('backlog')} style={{ fontSize: 13 }}>
            {t('sprints_btn_backlog')}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('sprint-board')} style={{ fontSize: 13 }}>
            {t('sprints_btn_board')}
          </button>
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={() => openModal('create-sprint')} style={{ fontSize: 13, fontWeight: 600 }}>
              {t('sprints_btn_create')}
            </button>
          )}
        </div>
      </div>

      {/* Sub-nav & View Switcher */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: 10,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 18 }}>
          {[
            { id: 'all', label: t('sprints_tab_all'), count: allSprints.length },
            { id: 'active', label: t('sprints_tab_active'), count: allSprints.filter((s) => s.status === 'ACTIVE').length },
            { id: 'future', label: t('sprints_tab_upcoming'), count: allSprints.filter((s) => s.status === 'FUTURE' || s.status === 'PLANNED' || !s.status).length },
            { id: 'completed', label: t('sprints_tab_completed'), count: allSprints.filter((s) => s.status === 'COMPLETED').length },
          ].map((tabItem) => {
            const active = cycleFilter === tabItem.id;
            return (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => setCycleFilter(tabItem.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  color: active ? 'var(--color-royal)' : 'var(--text-muted)',
                  borderBottom: active ? '2px solid var(--color-royal)' : '2px solid transparent',
                  paddingBottom: 8,
                  cursor: 'pointer',
                }}
              >
                {tabItem.label} ({tabItem.count})
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => setViewMode('table')}
            style={{
              fontSize: 12,
              fontWeight: 600,
              background: viewMode === 'table' ? 'var(--color-royal)' : '#FFFFFF',
              color: viewMode === 'table' ? '#FFFFFF' : '#475569',
              borderColor: viewMode === 'table' ? 'var(--color-royal)' : '#CBD5E1',
            }}
          >
            {t('sprints_view_table')}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => setViewMode('cards')}
            style={{
              fontSize: 12,
              fontWeight: 600,
              background: viewMode === 'cards' ? 'var(--color-royal)' : '#FFFFFF',
              color: viewMode === 'cards' ? '#FFFFFF' : '#475569',
              borderColor: viewMode === 'cards' ? 'var(--color-royal)' : '#CBD5E1',
            }}
          >
            {t('sprints_view_cards')}
          </button>
        </div>
      </div>

      {projects.length === 0 && (
        <div
          className="auth-error-alert"
          role="alert"
          style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}
        >
          <span>
            {isEn
              ? 'You need to create or join a project before planning Sprints.'
              : 'Bạn cần tạo hoặc tham gia dự án trước khi lập kế hoạch Sprint.'}
          </span>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => navigate('projects')}>
            {isEn ? 'Go to Projects' : 'Đi tới Dự án'}
          </button>
        </div>
      )}

      {/* 4 Compact Metrics */}
      <div id="sprints-planning-metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 18 }}>
        <div className="card" style={{ padding: '12px 16px', border: '1px solid var(--border-color)', borderRadius: 8 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('sprints_metric_active')}</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
            {activeSprint ? cleanSprintName(activeSprint.name) : isEn ? 'None' : 'Chưa có'}
          </div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: activeSprintIsRunning ? '#D97706' : activeSprintIsDone ? '#10B981' : '#64748B',
              marginTop: 2,
            }}
          >
            {activeSprintIsRunning
              ? `● ${t('sprint_active')}`
              : activeSprintIsDone
                ? `✓ ${isEn ? 'Completed' : 'Đã hoàn thành'}`
                : activeSprint
                  ? `○ ${isEn ? 'Planned (Not started)' : 'Kế hoạch (Chưa bắt đầu)'}`
                  : `— ${isEn ? 'No Sprint yet' : 'Chưa có Sprint'}`}
          </div>
        </div>
        <div className="card" style={{ padding: '12px 16px', border: '1px solid var(--border-color)', borderRadius: 8 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('sprints_metric_committed')}</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>{activeCommittedSP} SP</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{t('sprints_metric_committed_sub')}</div>
        </div>
        <div className="card" style={{ padding: '12px 16px', border: '1px solid var(--border-color)', borderRadius: 8 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('sprints_metric_completion')}</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
            {activePct}% ({activeDoneTasks.length}/{activeTasks.length})
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{t('sprints_metric_completion_sub')}</div>
        </div>
        <div className="card" style={{ padding: '12px 16px', border: '1px solid var(--border-color)', borderRadius: 8 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('sprints_metric_backlog')}</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
            {backlogCount} {isEn ? 'Issues' : 'việc'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{t('sprints_metric_backlog_sub')}</div>
        </div>
      </div>

      {/* Table or Cards View */}
      {viewMode === 'table' ? (
        <div className="table-responsive" style={{ background: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 8, overflowX: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#F8FAFC', color: '#64748B', fontSize: 11.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <th style={{ padding: '10px 10px' }}>{isEn ? 'Name' : 'Tên Sprint'}</th>
                <th style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>{isEn ? 'Dates' : 'Thời gian'}</th>
                <th style={{ padding: '10px 6px', whiteSpace: 'nowrap' }}>{isEn ? 'Issues' : 'Việc'}</th>
                <th style={{ padding: '10px 8px', minWidth: 95 }}>{isEn ? 'Progress' : 'Tiến độ'}</th>
                <th style={{ padding: '10px 10px', textAlign: 'right', whiteSpace: 'nowrap' }}>{isEn ? 'Actions' : 'Thao tác'}</th>
              </tr>
            </thead>
            <tbody>
              {displaySprints.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
                    {isEn
                      ? 'No Sprints in this view yet.'
                      : 'Chưa có chu kỳ nào trong mục này.'}
                  </td>
                </tr>
              ) : (
                groups.map((grp) => {
                if (grp.items.length === 0) return null;
                return (
                  <React.Fragment key={grp.key}>
                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid var(--border-color)' }}>
                      <td colSpan={5} style={{ padding: '8px 16px', fontWeight: 700, fontSize: 12, color: '#475569' }}>
                        <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: grp.color, marginRight: 8 }} />
                        {grp.label}{' '}
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: 11 }}>{grp.items.length}</span>
                      </td>
                    </tr>

                    {grp.items.map((sp) => {
                      const spTasks = projTasks.filter((item) => item.sprintId === sp.id);
                      const totalSP = spTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
                      const doneSP = spTasks
                        .filter((item) => normalizeWorkflowStage(item.status) === 'DONE')
                        .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
                      const pct = totalSP > 0 ? Math.round((doneSP / totalSP) * 100) : sp.status === 'COMPLETED' ? 100 : 0;
                      const expanded = expandedIds.has(sp.id);

                      let lengthStr = '14d';
                      if (sp.startDate && sp.endDate) {
                        const diff = Math.round((new Date(sp.endDate) - new Date(sp.startDate)) / (1000 * 60 * 60 * 24)) + 1;
                        if (diff > 0) lengthStr = `${diff}d`;
                      }

                      return (
                        <React.Fragment key={sp.id}>
                          <tr style={{ borderBottom: '1px solid var(--border-color)', cursor: 'pointer' }}>
                            <td style={{ padding: '10px 10px' }} onClick={() => toggleExpand(sp.id)}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={{ fontSize: 10, color: 'var(--text-muted)', transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }}>▶</span>
                                <div style={{ minWidth: 0 }}>
                                  <span style={{ fontWeight: 600, color: '#0F172A', fontSize: 13 }}>{cleanSprintName(sp.name)}</span>
                                  {sp.goal && (
                                    <p style={{ margin: '2px 0 0', fontSize: 11.5, color: 'var(--text-muted)', maxWidth: 190, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {sp.goal}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '10px 8px', color: '#475569', fontSize: 12, whiteSpace: 'nowrap' }}>
                              <div>{sp.startDate} – {sp.endDate}</div>
                              <div style={{ fontSize: 11, color: '#94A3B8' }}>{lengthStr}</div>
                            </td>
                            <td style={{ padding: '10px 6px', color: '#0F172A', fontSize: 12.5, fontWeight: 600 }}>{spTasks.length}</td>
                            <td style={{ padding: '10px 8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <div style={{ flex: 1, minWidth: 36, height: 6, background: '#E2E8F0', borderRadius: 3, overflow: 'hidden' }}>
                                  <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? '#10B981' : '#3B82F6', borderRadius: 3 }} />
                                </div>
                                <span style={{ fontSize: 11, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }}>
                                  {doneSP}/{totalSP} ({pct}%)
                                </span>
                              </div>
                            </td>
                            <td style={{ padding: '10px 10px', textAlign: 'right' }}>
                              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4, flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
                                {sp.status === 'ACTIVE' && (
                                  <>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-subtle"
                                      style={{ padding: '4px 8px', fontSize: 11.5 }}
                                      onClick={() => {
                                        setSelectedSprintId(sp.id);
                                        navigate('sprint-board');
                                      }}
                                    >
                                      Board →
                                    </button>
                                    {canManage && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-secondary"
                                        style={{ color: '#15803D', padding: '4px 8px', fontSize: 11.5 }}
                                        onClick={() => openModal('complete-sprint', sp)}
                                      >
                                        ✓ {isEn ? 'Complete' : 'Đóng'}
                                      </button>
                                    )}
                                  </>
                                )}
                                {(sp.status === 'FUTURE' || sp.status === 'PLANNED' || !sp.status) && canManage && (
                                  <button type="button" className="btn btn-sm btn-secondary" style={{ padding: '4px 8px', fontSize: 11.5 }} onClick={() => startSprint(sp.id)}>
                                    ▶ {isEn ? 'Start' : 'Bắt đầu'}
                                  </button>
                                )}
                                {sp.status === 'COMPLETED' && (
                                  <button type="button" className="btn btn-sm btn-subtle" style={{ padding: '4px 8px', fontSize: 11.5 }} onClick={() => navigate('reports')}>
                                    {t('nav_reports')}
                                  </button>
                                )}
                                {canManage && (
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-danger"
                                    style={{ padding: '4px 8px', fontSize: 11.5 }}
                                    onClick={() => {
                                      const ok = window.confirm(
                                        isEn
                                          ? `Delete sprint "${cleanSprintName(sp.name)}"? Tasks in this sprint will return to unassigned.`
                                          : `Bạn có chắc muốn xóa chu kỳ "${cleanSprintName(sp.name)}"? Các công việc trong chu kỳ sẽ chuyển về Chưa vào Sprint.`
                                      );
                                      if (ok) deleteSprint(sp.id);
                                    }}
                                  >
                                    {t('delete')}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>

                          {expanded && (
                            <tr style={{ background: '#F8FAFC' }}>
                              <td colSpan={5} style={{ padding: '12px 16px 16px 36px', borderBottom: '1px solid var(--border-color)' }}>
                                <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 8 }}>
                                  {isEn ? `Sprint issues (${spTasks.length})` : `Công việc trong Sprint (${spTasks.length})`}
                                </div>
                                {spTasks.map((item) => (
                                  <div
                                    key={item.id}
                                    onClick={() => openDrawer(item.id)}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      padding: '6px 10px',
                                      background: '#FFFFFF',
                                      border: '1px solid var(--border-color)',
                                      borderRadius: 6,
                                      marginBottom: 4,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                      <span className="issue-key">{item.id}</span>
                                      <span style={{ fontSize: 12.5, fontWeight: 500 }}>{item.title}</span>
                                    </div>
                                    <span className="story-points-badge">{item.storyPoints} SP</span>
                                  </div>
                                ))}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </React.Fragment>
                );
              })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {displaySprints.length === 0 ? (
            <div className="card" style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
              {isEn ? 'No Sprints in this view yet.' : 'Chưa có chu kỳ nào trong mục này.'}
            </div>
          ) : (
            displaySprints.map((sp) => {
            const spTasks = projTasks.filter((item) => item.sprintId === sp.id);
            const totalSP = spTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
            const doneSP = spTasks
              .filter((item) => normalizeWorkflowStage(item.status) === 'DONE')
              .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
            const pct = totalSP > 0 ? Math.round((doneSP / totalSP) * 100) : 0;

            return (
              <div key={sp.id} className="card sprint-card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{cleanSprintName(sp.name)}</h3>
                      <span className={`badge ${sp.status === 'ACTIVE' ? 'badge-green' : sp.status === 'COMPLETED' ? 'badge-gray' : 'badge-blue'}`}>
                        {sp.status === 'ACTIVE'
                          ? t('sprint_active')
                          : sp.status === 'COMPLETED'
                            ? isEn
                              ? 'Completed'
                              : 'Đã hoàn thành'
                            : isEn
                              ? 'Planned'
                              : 'Kế hoạch'}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                      {sp.startDate} – {sp.endDate} · {spTasks.length} {isEn ? 'Issues' : 'công việc'} · {totalSP} SP
                    </div>
                    {sp.goal && <p style={{ fontSize: 13, marginTop: 8 }}>{sp.goal}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        setSelectedSprintId(sp.id);
                        navigate('sprint-board');
                      }}
                    >
                      {isEn ? 'Board →' : 'Bảng Sprint →'}
                    </button>
                    {canManage && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => {
                          const ok = window.confirm(
                            isEn
                              ? `Delete sprint "${cleanSprintName(sp.name)}"? Tasks in this sprint will return to unassigned.`
                              : `Bạn có chắc muốn xóa chu kỳ "${cleanSprintName(sp.name)}"? Các công việc trong chu kỳ sẽ chuyển về Chưa vào Sprint.`
                          );
                          if (ok) deleteSprint(sp.id);
                        }}
                      >
                        {t('delete')}
                      </button>
                    )}
                  </div>
                </div>
                <div style={{ marginTop: 12 }}>
                  <div style={{ height: 7, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--color-royal)' }} />
                  </div>
                </div>
              </div>
            );
            })
          )}
        </div>
      )}
    </section>
  );
}
