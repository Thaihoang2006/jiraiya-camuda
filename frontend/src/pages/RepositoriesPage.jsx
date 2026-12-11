import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject } from '../utils/workflow';

export default function RepositoriesPage() {
  const {
    session,
    activeProject,
    repositories,
    selectedProjectId,
    navigate,
    openModal,
    deleteRepository,
  } = useApp();
  const { isEn, t } = useLanguage();
  const canManage = canManageProject(activeProject, session);

  const projectRepos = useMemo(
    () => repositories.filter((r) => r.projectId === selectedProjectId),
    [repositories, selectedProjectId]
  );

  return (
    <section id="view-source-repositories" className="view-section">
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{t('repos_heading')}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('repos_subtitle')}</p>
        </div>
        {canManage && (
          <button type="button" className="btn btn-primary" onClick={() => openModal('link-repo')}>
            {t('repos_btn_link')}
          </button>
        )}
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
        {isEn
          ? 'Shared links, documents, designs, reports, or repositories are organized per project workspace for any team or industry.'
          : 'Mọi liên kết tài liệu (Google Drive, Figma, Notion, Canva, GitHub, Website...) được quản lý đồng bộ theo từng dự án cho mọi ngành nghề.'}
      </div>

      <div className="courses-grid">
        {projectRepos.length === 0 ? (
          <div className="card" style={{ padding: 24, gridColumn: '1 / -1', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: 12 }}>
              {isEn
                ? 'No resources or links added to this project yet.'
                : 'Chưa có tài nguyên hoặc liên kết nào cho dự án này.'}
            </p>
            {canManage && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal('link-repo')}>
                {t('repos_btn_link')}
              </button>
            )}
          </div>
        ) : (
          projectRepos.map((repo) => {
            return (
              <div key={repo.id} className="course-card">
                <div className="course-card-header">
                  <span className="course-code">{repo.provider}</span>
                  {canManage && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-subtle btn-sm"
                        style={{ padding: '2px 7px' }}
                        title={isEn ? 'Edit resource link' : 'Chỉnh sửa'}
                        onClick={() => openModal('edit-repo', repo)}
                      >
                        {isEn ? 'Edit' : 'Sửa'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-subtle btn-sm"
                        style={{ color: '#DC2626', padding: '2px 7px' }}
                        title={isEn ? 'Remove resource link' : 'Gỡ liên kết'}
                        onClick={() => deleteRepository(repo.id)}
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="course-name">{repo.name}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 12, wordBreak: 'break-all' }}>
                  {repo.url || repo.description || `${repo.mainLanguage || 'Git'} · ${repo.defaultBranch}`}
                </p>

                <div className="course-meta" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span>
                    {isEn ? 'Tag:' : 'Nhãn:'} <code>{repo.defaultBranch || 'general'}</code>
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  {repo.url ? (
                    <a href={repo.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                      {isEn ? 'Open Link ↗' : 'Mở liên kết ↗'}
                    </a>
                  ) : canManage ? (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openModal('edit-repo', repo)}
                    >
                      {isEn ? 'Add URL' : 'Gắn URL'}
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate('repo-detail', repo.id)}
                  >
                    {isEn ? 'Details →' : 'Chi tiết →'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
