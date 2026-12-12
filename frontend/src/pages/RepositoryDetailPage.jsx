import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject, getWorkflowStageLabel, normalizeWorkflowStage, resolveAssigneeDisplay } from '../utils/workflow';

const STAGE_BADGE_MAP = {
  DONE: 'badge-green',
  TESTING: 'badge-purple',
  IN_REVIEW: 'badge-yellow',
  DOING: 'badge-blue',
  REWORK: 'badge-red',
  BLOCKED: 'badge-red',
  TODO: 'badge-gray',
};

export default function RepositoryDetailPage() {
  const {
    session,
    route,
    repositories,
    projects,
    members = [],
    tasks,
    navigate,
    openDrawer,
    openModal,
    deleteRepository,
    showToast,
  } = useApp();
  const { isEn, t } = useLanguage();

  const repo = useMemo(
    () => repositories.find((r) => r.id === route.param),
    [repositories, route.param]
  );

  const project = useMemo(
    () => (repo ? projects.find((p) => p.id === repo.projectId) : null),
    [projects, repo]
  );
  const canManage = canManageProject(project, session);

  const projectTasks = useMemo(() => {
    if (!repo) return [];
    const list = tasks.filter((item) => item.projectId === repo.projectId);
    const repoUrl = (repo.url || '').trim().toLowerCase();
    return [...list].sort((a, b) => {
      const aLinked = repoUrl && (a.prUrl || '').toLowerCase().includes(repoUrl) ? 1 : 0;
      const bLinked = repoUrl && (b.prUrl || '').toLowerCase().includes(repoUrl) ? 1 : 0;
      return bLinked - aLinked;
    });
  }, [tasks, repo]);

  if (!repo) {
    return (
      <section className="view-section">
        <div className="card" style={{ padding: 24, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 12 }}>
            {isEn ? 'Resource link not found or already removed.' : 'Không tìm thấy tài nguyên hoặc liên kết đã bị gỡ.'}
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('repositories')}>
            ← {t('repos_title')}
          </button>
        </div>
      </section>
    );
  }

  const handleCopyUrl = async () => {
    if (!repo.url) return;
    try {
      await navigator.clipboard.writeText(repo.url);
      showToast(isEn ? 'Copied URL to clipboard.' : 'Đã sao chép đường dẫn.', 'success');
    } catch {
      showToast(isEn ? 'Cannot copy URL automatically.' : 'Không thể sao chép tự động.', 'error');
    }
  };

  const handleDelete = async () => {
    await deleteRepository(repo.id);
    navigate('repositories');
  };

  return (
    <section className="view-section">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div style={{ minWidth: 0, flex: '1 1 280px' }}>
          <button type="button" className="btn btn-subtle btn-sm" onClick={() => navigate('repositories')}>
            ← {t('repos_title')}
          </button>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginTop: 6 }}>
            {repo.name}
          </h1>
          {repo.url && (
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4, wordBreak: 'break-all' }}>
              {repo.url}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {canManage && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => openModal('edit-repo', repo)}>
              {isEn ? 'Edit Link' : 'Sửa liên kết'}
            </button>
          )}
          {repo.url && (
            <>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopyUrl}>
                {isEn ? 'Copy URL' : 'Sao chép URL'}
              </button>
              <a href={repo.url} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                {isEn ? 'Open Link ↗' : 'Mở liên kết ↗'}
              </a>
            </>
          )}
          {canManage && (
            <button
              type="button"
              className="btn btn-subtle btn-sm"
              style={{ color: '#DC2626' }}
              onClick={handleDelete}
            >
              {isEn ? 'Remove' : 'Gỡ bỏ'}
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
        <div className="card" style={{ padding: 18 }}>
          <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 14 }}>
            {isEn ? 'Resource Details' : 'Thông tin tài nguyên'}
          </h3>
          <div style={{ display: 'grid', gap: 12, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span style={{ color: 'var(--text-muted)' }}>{isEn ? 'Platform / Type' : 'Nền tảng / Loại'}</span>
              <span className="course-code">{repo.provider || 'Link'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span style={{ color: 'var(--text-muted)' }}>{isEn ? 'Tag / Section' : 'Nhãn / Phân mục'}</span>
              <code>{repo.defaultBranch || (isEn ? 'General' : 'Chung')}</code>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span style={{ color: 'var(--text-muted)' }}>{isEn ? 'Project' : 'Dự án'}</span>
              {project ? (
                <button
                  type="button"
                  className="btn btn-subtle btn-sm"
                  style={{ color: 'var(--color-royal)', padding: '2px 8px' }}
                  onClick={() => navigate('project-detail', project.id)}
                >
                  {project.name} →
                </button>
              ) : (
                <span>{repo.projectId}</span>
              )}
            </div>
            <div>
              <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{isEn ? 'URL' : 'Đường dẫn'}</div>
              {repo.url ? (
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--color-royal)', wordBreak: 'break-all', textDecoration: 'underline' }}
                >
                  {repo.url}
                </a>
              ) : (
                <span style={{ color: 'var(--text-muted)' }}>{isEn ? 'No URL set' : 'Chưa gắn đường dẫn'}</span>
              )}
            </div>
            {repo.description && (
              <div>
                <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>{isEn ? 'Notes' : 'Ghi chú'}</div>
                <div style={{ color: 'var(--text-body)' }}>{repo.description}</div>
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 8 }}>
            <h3 style={{ fontSize: 15.5, fontWeight: 700, margin: 0 }}>
              {isEn ? 'Project Tasks' : 'Công việc trong dự án'} ({projectTasks.length})
            </h3>
            {canManage && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => openModal('create-task', { projectId: repo.projectId })}
              >
                + {isEn ? 'New Task' : 'Tạo việc'}
              </button>
            )}
          </div>
          {projectTasks.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '12px 0' }}>
              {isEn ? 'No tasks in this project yet.' : 'Dự án này chưa có công việc nào.'}
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 8, maxHeight: 380, overflowY: 'auto' }}>
              {projectTasks.slice(0, 12).map((task) => {
                const stage = normalizeWorkflowStage(task.status);
                const badgeClass = STAGE_BADGE_MAP[stage] || 'badge-gray';
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => openDrawer(task.id)}
                    style={{
                      textAlign: 'left',
                      width: '100%',
                      padding: '10px 12px',
                      border: '1px solid var(--border-color)',
                      borderRadius: 8,
                      background: 'transparent',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 12.5, color: 'var(--color-royal)' }}>{task.id}</strong>
                      <span className={`badge ${badgeClass}`}>{getWorkflowStageLabel(stage, isEn)}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-title)', marginTop: 4 }}>
                      {task.title}
                    </div>
                    {task.assignee && (
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                        {isEn ? 'Assignee:' : 'Phụ trách:'}{' '}
                        {resolveAssigneeDisplay(task.assignee, members, projects, task.projectId)}
                      </div>
                    )}
                  </button>
                );
              })}
              {projectTasks.length > 12 && (
                <button
                  type="button"
                  className="btn btn-subtle btn-sm"
                  onClick={() => navigate('issues')}
                >
                  {isEn ? `View all ${projectTasks.length} tasks →` : `Xem tất cả ${projectTasks.length} công việc →`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
