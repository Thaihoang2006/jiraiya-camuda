import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject, getUserProjectRole, isProjectLeaderOwner, normalizeWorkflowStage } from '../utils/workflow';

export default function ProjectsPage() {
  const {
    session,
    projects,
    courses,
    tasks,
    invitations = [],
    respondToInvitation,
    setSelectedProjectId,
    navigate,
    openModal,
    deleteProject,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.courseCode.toLowerCase().includes(q) ||
          p.courseName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [projects, statusFilter, search]);

  return (
    <section id="view-courses" className="view-section">
      <div className="page-header">
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-royal)', textTransform: 'uppercase', marginBottom: 4 }}>
            Jiraiya / <span>{t('nav_projects')}</span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 600, color: 'var(--text-heading)', margin: '4px 0 6px' }}>
            {t('nav_projects')}
          </h1>
          <p style={{ color: '#6B7A8C', fontSize: 13.5, margin: 0 }}>{t('projects_subtitle')}</p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => openModal('create-project')}>
            {t('btn_create_project_new')}
          </button>
        </div>
      </div>

      {/* Filter Toolbar matching original */}
      {invitations.length > 0 && (
        <div className="card" style={{ padding: 16, marginBottom: 18, border: '1px solid rgba(37,99,235,0.28)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>
            {isEn ? 'Pending Project Invitations' : 'Lời mời tham gia dự án đang chờ'} ({invitations.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {invitations.map((inv) => (
              <div
                key={`proj-inv-${inv.projectId}-${inv.memberId}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border-color)',
                }}
              >
                <div>
                  <strong style={{ color: 'var(--color-royal)' }}>{inv.projectName}</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {isEn ? 'Leader' : 'Trưởng nhóm'}: {inv.leaderName || inv.leaderUsername}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => respondToInvitation(inv.projectId, inv.memberId, true)}
                  >
                    {isEn ? 'Accept' : 'Đồng ý'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => respondToInvitation(inv.projectId, inv.memberId, false)}
                  >
                    {isEn ? 'Decline' : 'Từ chối'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        className="card"
        style={{
          padding: '12px 18px',
          marginBottom: 20,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div className="table-tabs">
          {[
            { id: 'ALL', label: t('tab_all_projects') },
            { id: 'IN_PROGRESS', label: t('tab_in_progress') },
            { id: 'PLANNING', label: t('tab_planning') },
            { id: 'COMPLETED', label: t('tab_completed') },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${statusFilter === tab.id ? 'active' : ''}`}
              onClick={() => setStatusFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="view-mode-toggle-group">
            <button
              type="button"
              className={`view-mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <span>⊞</span> <span>{isEn ? 'Cards' : 'Thẻ'}</span>
            </button>
            <button
              type="button"
              className={`view-mode-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <span>☰</span> <span>{isEn ? 'List' : 'Danh sách'}</span>
            </button>
          </div>

          <input
            type="text"
            className="form-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('search_projects_placeholder')}
            style={{ width: 260, padding: '6px 12px', fontSize: 13 }}
          />
        </div>
      </div>

      {/* Projects Grid / List */}
      {filteredProjects.length === 0 ? (
        <div className="card" style={{ padding: 32, textAlign: 'center', marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-heading)', margin: '0 0 8px' }}>
            {t('projects_empty_title')}
          </h3>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: '0 0 16px' }}>
            {t('projects_empty_desc')}
          </p>
          <button type="button" className="btn btn-primary" onClick={() => openModal('create-project')}>
            {t('btn_create_project_new')}
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="card" style={{ padding: 16, marginBottom: 24 }}>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>{isEn ? 'Code' : 'Mã'}</th>
                  <th>{isEn ? 'Project Name' : 'Tên dự án'}</th>
                  <th>{isEn ? 'Role' : 'Vai trò'}</th>
                  <th>{t('col_status')}</th>
                  <th>{isEn ? 'Progress' : 'Tiến độ'}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((p) => {
                  const pTasks = tasks.filter((item) => item.projectId === p.id);
                  const doneCount = pTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DONE').length;
                  const pct = pTasks.length > 0 ? Math.round((doneCount / pTasks.length) * 100) : p.progress || 0;
                  const projRole = getUserProjectRole(p, session);
                  const isOwner = isProjectLeaderOwner(p, session);
                  const isDeputy = projRole === 'DEPUTY';
                  const statusLabel =
                    p.status === 'COMPLETED'
                      ? t('tab_completed')
                      : p.status === 'PLANNING'
                        ? t('tab_planning')
                        : t('tab_in_progress');

                  return (
                    <tr
                      key={p.id}
                      onClick={() => {
                        setSelectedProjectId(p.id);
                        navigate('project-detail', p.id);
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className="project-code-tag">{p.courseCode || p.id}</span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{p.name}</div>
                        {(p.courseName || p.description) && (
                          <div
                            style={{
                              fontSize: 11.5,
                              color: 'var(--text-muted)',
                              maxWidth: 230,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {p.courseName || p.description}
                          </div>
                        )}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span
                          className={`project-role-badge ${
                            projRole === 'LEADER' ? 'role-leader' : isDeputy ? 'role-deputy' : 'role-member'
                          }`}
                        >
                          {projRole === 'LEADER' ? t('role_leader') : isDeputy ? t('role_deputy') : t('role_member')}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span className="badge badge-status-inprogress" style={{ fontSize: 11 }}>
                          {statusLabel}
                        </span>
                      </td>
                      <td style={{ minWidth: 105, width: 115 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 600, marginBottom: 4 }}>
                          <span style={{ color: 'var(--color-royal)' }}>{pct}%</span>
                          <span style={{ color: 'var(--text-muted)' }}>
                            {doneCount}/{pTasks.length}
                          </span>
                        </div>
                        <div className="progress-bar-track" style={{ height: 5 }}>
                          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td onClick={(e) => e.stopPropagation()} style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {isOwner && (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-subtle"
                                style={{ padding: '4px 8px', fontSize: 11.5 }}
                                onClick={() => openModal('edit-project', p)}
                              >
                                {t('edit')}
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-subtle"
                                style={{ color: '#DC2626', padding: '4px 8px', fontSize: 11.5 }}
                                onClick={() => {
                                  const ok = window.confirm(
                                    isEn
                                      ? `Are you sure you want to delete project "${p.name}"?`
                                      : `Bạn có chắc muốn xóa dự án "${p.name}"?`
                                  );
                                  if (ok) deleteProject(p.id);
                                }}
                              >
                                {t('delete')}
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            style={{ padding: '4px 10px', fontSize: 11.5 }}
                            onClick={() => {
                              setSelectedProjectId(p.id);
                              navigate('project-detail', p.id);
                            }}
                          >
                            {t('enter_project')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
      <div className="projects-grid" id="projects-grid-container" style={{ marginBottom: 24 }}>
        {filteredProjects.map((p) => {
          const pTasks = tasks.filter((item) => item.projectId === p.id);
          const doneCount = pTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DONE').length;
          const pct = pTasks.length > 0 ? Math.round((doneCount / pTasks.length) * 100) : p.progress || 0;
          const projRole = getUserProjectRole(p, session);
          const isOwner = isProjectLeaderOwner(p, session);
          const isDeputy = projRole === 'DEPUTY';

          return (
            <div key={p.id} className="project-card">
              <div className="project-card-header">
                <span className="project-code-tag">{p.courseCode || p.id}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={`project-role-badge ${projRole === 'LEADER' ? 'role-leader' : isDeputy ? 'role-deputy' : 'role-member'}`}>
                    {projRole === 'LEADER' ? t('role_leader') : isDeputy ? t('role_deputy') : t('role_member')}
                  </span>
                  <span className="badge badge-status-inprogress" style={{ fontSize: 11 }}>
                    {p.status === 'COMPLETED'
                      ? t('tab_completed')
                      : p.status === 'PLANNING'
                        ? t('tab_planning')
                        : t('tab_in_progress')}
                  </span>
                </div>
              </div>

              <h3 className="project-card-title">{p.name}</h3>
              <div className="project-card-course">{p.courseName}</div>
              <p className="project-card-desc">{p.description}</p>

              <div style={{ marginTop: 12, marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, marginBottom: 5 }}>
                  <span style={{ color: 'var(--color-royal)' }}>
                    {isEn ? 'Progress' : 'Tiến độ'}: {pct}%
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {doneCount}/{pTasks.length} {isEn ? 'tasks' : 'nhiệm vụ'}
                  </span>
                </div>
                <div className="progress-bar-track" style={{ height: 6 }}>
                  <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="project-card-footer">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {isOwner && (
                    <>
                      <button type="button" className="btn btn-sm btn-subtle" onClick={() => openModal('edit-project', p)}>
                        {t('edit')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-subtle"
                        style={{ color: '#DC2626' }}
                        onClick={() => {
                          const ok = window.confirm(
                            isEn
                              ? `Are you sure you want to delete project "${p.name}"?`
                              : `Bạn có chắc muốn xóa dự án "${p.name}"?`
                          );
                          if (ok) deleteProject(p.id);
                        }}
                      >
                        {t('delete')}
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    setSelectedProjectId(p.id);
                    navigate('project-detail', p.id);
                  }}
                >
                  {t('enter_project')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </section>
  );
}
