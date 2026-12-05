import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

export default function RepositoryDetailPage() {
  const {
    route,
    repositories,
    commits,
    pullRequests,
    navigate,
    openDrawer,
    openModal,
  } = useApp();
  const { isEn, t } = useLanguage();

  const repo = useMemo(
    () => repositories.find((r) => r.id === route.param) || repositories[0],
    [repositories, route.param]
  );

  if (!repo) return null;

  const repoCommits = commits.filter((c) => c.repoId === repo.id);
  const repoPrs = pullRequests.filter((pr) => pr.repoId === repo.id);

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <button type="button" className="btn btn-subtle btn-sm" onClick={() => navigate('repositories')}>
            ← {t('repos_title')}
          </button>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginTop: 4 }}>
            {repo.name}
          </h1>
          {repo.url && (
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>{repo.url}</div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openModal('edit-repo', repo)}>
            {isEn ? 'Edit URL' : 'Sửa liên kết'}
          </button>
          {repo.url && (
            <a href={repo.url} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
              {isEn ? 'Open on GitHub ↗' : 'Mở trên GitHub ↗'}
            </a>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div className="card" style={{ padding: 18 }}>
          <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 12 }}>
            {isEn ? 'Pull Requests' : 'Yêu cầu gộp nhánh'} ({repoPrs.length})
          </h3>
          {repoPrs.map((pr) => (
            <div
              key={pr.id}
              style={{
                padding: '10px 12px',
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                marginBottom: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>
                  #{pr.number} · {pr.title}
                </strong>
                <span className={`badge ${pr.status === 'MERGED' ? 'badge-purple' : 'badge-green'}`}>
                  {pr.status}
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                <code>{pr.sourceBranch}</code> ➔ <code>{pr.targetBranch}</code> · {pr.author}
              </div>
              {pr.taskId && (
                <button
                  type="button"
                  className="btn btn-subtle btn-sm"
                  style={{ marginTop: 6, color: 'var(--color-royal)' }}
                  onClick={() => openDrawer(pr.taskId)}
                >
                  {pr.taskId}
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 12 }}>
            {t('git_recent_commits')} ({repoCommits.length})
          </h3>
          {repoCommits.map((c) => (
            <div key={c.sha} className="git-commit-item" style={{ padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <code className="git-commit-hash">{c.sha}</code>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{c.time}</span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>{c.message}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                {c.author} · <code>{c.branch}</code>
                {c.taskId && (
                  <button
                    type="button"
                    className="btn btn-subtle btn-sm"
                    style={{ marginLeft: 8, padding: '1px 6px', fontSize: 11 }}
                    onClick={() => openDrawer(c.taskId)}
                  >
                    {c.taskId}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
