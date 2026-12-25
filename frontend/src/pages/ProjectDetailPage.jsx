import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import {
  canManageProject,
  getWorkflowStageLabel,
  isProjectLeaderOwner,
  normalizeWorkflowStage,
  resolveAssigneeDisplay,
} from '../utils/workflow';

export default function ProjectDetailPage() {
  const {
    session,
    route,
    projects,
    selectedProjectId,
    setSelectedProjectId,
    tasks,
    sprints,
    repositories,
    members,
    navigate,
    openDrawer,
    openModal,
    updateProjectMemberRole,
    removeProjectMember,
  } = useApp();
  const { isEn, t } = useLanguage();
  const [memberMenu, setMemberMenu] = useState(null); // { id, top, right }

  useEffect(() => {
    if (!memberMenu) return undefined;
    const handleClose = () => setMemberMenu(null);
    document.addEventListener('click', handleClose);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);
    return () => {
      document.removeEventListener('click', handleClose);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
    };
  }, [memberMenu]);

  const projectId = route.param || selectedProjectId;
  const project = useMemo(
    () => projects.find((p) => p.id === projectId) || projects[0],
    [projects, projectId]
  );

  useEffect(() => {
    if (route.param) {
      setSelectedProjectId(route.param);
    }
  }, [route.param, setSelectedProjectId]);

  if (!project) return null;

  const projectTasks = tasks.filter((item) => item.projectId === project.id);
  const projectSprints = sprints.filter((s) => s.projectId === project.id);
  const projectRepos = repositories.filter((r) => r.projectId === project.id);
  const projectMembers =
    Array.isArray(project.members) && project.members.length > 0 ? project.members : members;
  const isOwner = isProjectLeaderOwner(project, session);
  const canManage = canManageProject(project, session);

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <button type="button" className="btn btn-subtle btn-sm" onClick={() => navigate('projects')} style={{ marginBottom: 6 }}>
            ← {t('projects_title')}
          </button>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)' }}>
            {project.courseCode} · {project.name}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', marginTop: 4 }}>{project.description}</p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSelectedProjectId(project.id);
              navigate('sprint-board');
            }}
          >
            {t('nav_sprint_board')}
          </button>
          {canManage && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openModal('create-task', { projectId: project.id })}
            >
              {t('btn_create_issue')}
            </button>
          )}
        </div>
      </div>

      <div className="stats-row" style={{ marginBottom: 20 }}>
        <div className="stat-box">
          <div className="stat-box-title">{isEn ? 'Category' : 'Lĩnh vực / Danh mục'}</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>{project.courseName || '—'}</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-title">{t('role_leader')}</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>{project.leaderName}</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-title">{t('nav_sprints')}</div>
          <div className="stat-box-number">{projectSprints.length}</div>
        </div>
        <div className="stat-box">
          <div className="stat-box-title">{t('nav_issues')}</div>
          <div className="stat-box-number">{projectTasks.length}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 20 }}>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>
              {t('nav_members')} ({project.memberCount || projectMembers.length})
            </h3>
            {canManage && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => openModal('add-member', { projectId: project.id })}
              >
                {isEn ? '+ Add Member' : '+ Thêm thành viên'}
              </button>
            )}
          </div>
          {projectMembers.map((m) => {
            const isSelf =
              session?.email &&
              String(m.email || '').toLowerCase() === String(session.email).toLowerCase();
            const isPending = String(m.status || '').toUpperCase() === 'PENDING';
            const roleUpper = String(m.role || 'MEMBER').toUpperCase();
            const roleBadgeClass =
              roleUpper === 'LEADER' ? 'badge-blue' : roleUpper === 'DEPUTY' ? 'badge-purple' : 'badge-gray';
            const roleLabel =
              roleUpper === 'LEADER' ? t('role_leader') : roleUpper === 'DEPUTY' ? t('role_deputy') : t('role_member');
            const canToggleDeputy = isOwner && !isSelf && !isPending && roleUpper !== 'LEADER';
            const canTransferLeader = isOwner && !isSelf && !isPending && roleUpper !== 'LEADER';
            const canRemoveMember =
              canManage && !isSelf && roleUpper !== 'LEADER' && (isOwner || roleUpper !== 'DEPUTY');
            const hasActions = canToggleDeputy || canTransferLeader || canRemoveMember;
            const menuOpen = memberMenu?.id === m.id;
            return (
              <div
                key={m.id}
                onClick={(e) => {
                  if (!hasActions) return;
                  e.stopPropagation();
                  if (menuOpen) {
                    setMemberMenu(null);
                    return;
                  }
                  const rect = e.currentTarget.getBoundingClientRect();
                  const openAbove = rect.bottom + 150 > window.innerHeight && rect.top > 150;
                  setMemberMenu({
                    id: m.id,
                    top: openAbove ? rect.top - 4 : rect.bottom + 4,
                    openAbove,
                    right: Math.max(12, window.innerWidth - rect.right),
                  });
                }}
                title={hasActions ? (isEn ? 'Click to manage member' : 'Nhấn để thao tác với thành viên') : undefined}
                style={{
                  position: 'relative',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  padding: '9px 8px',
                  borderBottom: '1px solid var(--border-subtle)',
                  borderRadius: 6,
                  fontSize: 13,
                  gap: 8,
                  cursor: hasActions ? 'pointer' : 'default',
                  background: menuOpen ? 'rgba(37, 99, 235, 0.06)' : undefined,
                }}
              >
                <span>
                  <strong>{m.name}</strong> <span style={{ color: 'var(--text-muted)' }}>({m.email})</span>
                </span>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                  {isPending && (
                    <span className="badge badge-yellow">
                      {isEn ? 'Pending' : 'Chờ xác nhận'}
                    </span>
                  )}
                  <span className={`badge ${roleBadgeClass}`}>{roleLabel}</span>
                  {hasActions && (
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>▾</span>
                  )}
                </div>

                {menuOpen && hasActions &&
                  createPortal(
                    <div
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'fixed',
                        top: memberMenu.top,
                        right: memberMenu.right,
                        transform: memberMenu.openAbove ? 'translateY(-100%)' : undefined,
                        zIndex: 9999,
                        minWidth: 195,
                        background: '#FFFFFF',
                        border: '1px solid var(--border-color)',
                        borderRadius: 8,
                        boxShadow: '0 12px 28px rgba(15, 23, 42, 0.18)',
                        padding: 6,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      {canToggleDeputy && (
                        <button
                          type="button"
                          className="btn btn-sm btn-subtle"
                          style={{ justifyContent: 'flex-start', textAlign: 'left', fontSize: 12.5 }}
                          onClick={() => {
                            setMemberMenu(null);
                            updateProjectMemberRole(project.id, m.id, roleUpper === 'DEPUTY' ? 'MEMBER' : 'DEPUTY');
                          }}
                        >
                          {roleUpper === 'DEPUTY'
                            ? isEn
                              ? 'Revoke Deputy'
                              : 'Thu hồi Phó dự án'
                            : isEn
                              ? 'Make Deputy Lead'
                              : 'Cấp Phó dự án'}
                        </button>
                      )}
                      {canTransferLeader && (
                        <button
                          type="button"
                          className="btn btn-sm btn-subtle"
                          style={{ justifyContent: 'flex-start', textAlign: 'left', fontSize: 12.5, color: 'var(--color-royal)' }}
                          onClick={() => {
                            setMemberMenu(null);
                            const ok = window.confirm(
                              isEn
                                ? `Transfer Project Owner role to "${m.name || m.email}"? You will become a regular member.`
                                : `Bạn có chắc muốn chuyển quyền Chủ dự án cho "${m.name || m.email}"?`
                            );
                            if (ok) updateProjectMemberRole(project.id, m.id, 'LEADER');
                          }}
                        >
                          {isEn ? 'Transfer Owner' : 'Đổi chủ dự án'}
                        </button>
                      )}
                      {canRemoveMember && (
                        <button
                          type="button"
                          className="btn btn-sm btn-subtle"
                          style={{ justifyContent: 'flex-start', textAlign: 'left', fontSize: 12.5, color: '#DC2626' }}
                          onClick={() => {
                            setMemberMenu(null);
                            const ok = window.confirm(
                              isEn
                                ? `Remove "${m.name || m.email}" from this project?`
                                : `Bạn có chắc muốn kick "${m.name || m.email}" khỏi dự án?`
                            );
                            if (ok) removeProjectMember(project.id, m.id);
                          }}
                        >
                          {isEn ? 'Kick from project' : 'Kick khỏi dự án'}
                        </button>
                      )}
                    </div>,
                    document.body
                  )}
              </div>
            );
          })}
        </div>

        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>{t('nav_repositories')}</h3>
            {canManage && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => openModal('link-repo', { projectId: project.id })}
              >
                {t('repos_btn_link')}
              </button>
            )}
          </div>
          {projectRepos.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '12px 0' }}>
              {isEn ? 'No resource links added yet.' : 'Chưa có tài nguyên hoặc liên kết nào.'}
            </div>
          ) : (
            projectRepos.map((repo) => (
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
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <strong style={{ color: 'var(--color-royal)' }}>{repo.name}</strong>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, wordBreak: 'break-all' }}>
                    {repo.provider} · {repo.defaultBranch}
                    {repo.url ? ` · ${repo.url}` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                  {repo.url && (
                    <a href={repo.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-secondary">
                      {isEn ? 'Open ↗' : 'Mở link ↗'}
                    </a>
                  )}
                  {canManage && (
                    <button
                      type="button"
                      className="btn btn-sm btn-subtle"
                      onClick={() => openModal('edit-repo', repo)}
                    >
                      {isEn ? 'Edit' : 'Sửa'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 18 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>{t('nav_issues')}</h3>
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>{t('col_key')}</th>
                <th>{t('col_title')}</th>
                <th>{t('col_status')}</th>
                <th>{t('col_assignee')}</th>
                <th>{t('col_points')}</th>
              </tr>
            </thead>
            <tbody>
              {projectTasks.map((task) => (
                <tr key={task.id} onClick={() => openDrawer(task.id)} style={{ cursor: 'pointer' }}>
                  <td>
                    <span className="issue-key">{task.id}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{task.title}</td>
                  <td>
                    <span className="badge badge-blue">
                      {getWorkflowStageLabel(normalizeWorkflowStage(task.status), isEn)}
                    </span>
                  </td>
                  <td>{resolveAssigneeDisplay(task.assignee, projectMembers, projects, project.id)}</td>
                  <td>{task.storyPoints} SP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
