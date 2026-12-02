import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

export default function RepositoriesPage() {
  const {
    repositories,
    pullRequests,
    commits,
    selectedProjectId,
    navigate,
    openModal,
  } = useApp();
  const { isEn, t } = useLanguage();

  const projectRepos = useMemo(
    () => repositories.filter((r) => r.projectId === selectedProjectId),
    [repositories, selectedProjectId]
  );

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
            {t('repos_title')}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
            {isEn
              ? 'Linked repositories, pull requests, and commit feeds for code review.'
              : 'Danh sách kho GitHub liên kết cùng Pull Request và lịch sử commit phục vụ review.'}
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={() => openModal('link-repo')}>
          + {isEn ? 'Link Repository' : 'Liên kết kho mới'}
        </button>
      </div>

      <div className="projects-grid">
        {projectRepos.map((repo) => {
          const repoPrs = pullRequests.filter((pr) => pr.repoId === repo.id);
          const repoCommits = commits.filter((c) => c.repoId === repo.id);
          return (
            <div key={repo.id} className="project-card">
              <div className="project-card-header">
                <span className="project-code-tag">{repo.provider}</span>
                <span className="badge badge-blue">{repoPrs.length || repo.openPrs} PR</span>
              </div>

              <h3 className="project-card-title">{repo.name}</h3>
              <div className="project-card-course">
                Branch: <code>{repo.defaultBranch}</code> · {repo.lastSync}
              </div>
              <p className="project-card-desc">
                {repoCommits.length} {isEn ? 'recent commits synced' : 'commit đồng bộ gần đây'}
              </p>

              <div className="project-card-footer">
                <a href={repo.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                  GitHub ↗
                </a>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('repo-detail', repo.id)}
                >
                  {isEn ? 'Inspect PR & Commits →' : 'Xem PR & Commit →'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
