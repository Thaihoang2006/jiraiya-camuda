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
    <section id="view-source-repositories" className="view-section">
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🐙</span> <span>{t('repos_heading')}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('repos_subtitle')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openModal('link-repo')}>
          {t('repos_btn_link')}
        </button>
      </div>

      <div
        style={{
          padding: '10px 14px',
          background: 'rgba(37,99,235,0.06)',
          borderRadius: 8,
          fontSize: 12,
          color: 'var(--color-royal)',
          marginBottom: 16,
          border: '1px solid rgba(37,99,235,0.2)',
        }}
      >
        📌{' '}
        {isEn
          ? 'Integration note: Repository stats, feature branches, and Pull Requests are synchronized per project workspace.'
          : 'Lưu ý tích hợp: Các thông số kho mã nguồn, nhánh tính năng và Pull Requests được quản lý đồng bộ theo phạm vi từng dự án Jiraiya.'}
      </div>

      <div className="courses-grid">
        {projectRepos.map((repo) => {
          const repoPrs = pullRequests.filter((pr) => pr.repoId === repo.id);
          const repoCommits = commits.filter((c) => c.repoId === repo.id);
          return (
            <div key={repo.id} className="course-card">
              <div className="course-card-header">
                <span className="course-code">{repo.provider}</span>
                <span className="badge badge-blue">{repoPrs.length || repo.openPrs} PR</span>
              </div>

              <h3 className="course-name">{repo.name}</h3>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 12 }}>
                {repo.description || `${repo.mainLanguage || 'Git'} · ${repo.defaultBranch}`}
              </p>

              <div className="course-meta" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span>
                  Branch: <code>{repo.defaultBranch}</code>
                </span>
                <span>{repoCommits.length || repo.commitsCount || 0} commits</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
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
