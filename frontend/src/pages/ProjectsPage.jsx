import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { normalizeWorkflowStage } from '../utils/workflow';

export default function ProjectsPage() {
  const {
    projects,
    courses,
    tasks,
    setSelectedProjectId,
    navigate,
    openModal,
    deleteProject,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.courseCode.toLowerCase().includes(q) ||
          p.courseName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [projects, statusFilter, search]);

  return (
    <section className="view-section">
      <div
        className="page-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-royal)', letterSpacing: '0.05em', marginBottom: 4 }}>
            JIRAIYA / {t('nav_projects').toUpperCase()}
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
            {t('projects_title')}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{t('projects_subtitle')}</p>
        </div>

        {/* Distinct button names & theme-consistent colors */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => openModal('create-course')}
          >
            {t('btn_add_course')}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openModal('create-project')}
          >
            {t('btn_create_project_new')}
          </button>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div
        className="table-toolbar"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div className="table-tabs">
          {[
            { id: 'ALL', label: t('filter_all_projects') },
            { id: 'IN_PROGRESS', label: t('filter_in_progress') },
            { id: 'PLANNED', label: t('filter_planned') },
            { id: 'COMPLETED', label: t('filter_done') },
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

        <input
          type="text"
          className="form-control"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isEn ? 'Search project or course code...' : 'Tìm theo tên dự án, mã môn học...'}
          style={{ maxWidth: 280 }}
        />
      </div>

      {/* Projects Grid */}
      <div className="projects-grid" style={{ marginBottom: 28 }}>
        {filteredProjects.map((proj) => {
          const pTasks = tasks.filter((item) => item.projectId === proj.id);
          const doneCount = pTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DONE').length;
          const pct = pTasks.length > 0 ? Math.round((doneCount / pTasks.length) * 100) : 0;

          return (
            <div key={proj.id} className="project-card">
              <div className="project-card-header">
                <span className="project-code-tag">{proj.courseCode}</span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span className={`project-role-badge ${proj.myRole === 'LEADER' ? 'leader' : 'member'}`}>
                    {proj.myRole === 'LEADER' ? t('role_leader') : t('role_member')}
                  </span>
                  <span className="badge badge-gray">
                    {proj.status === 'IN_PROGRESS' ? t('filter_in_progress') : proj.status}
                  </span>
                </div>
              </div>

              <h3 className="project-card-title">{proj.name}</h3>
              <div className="project-card-course">{proj.courseName}</div>
              <p className="project-card-desc">{proj.description}</p>

              <div style={{ margin: '12px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span>
                    {isEn ? 'Progress' : 'Tiến độ'}: <strong>{pct}%</strong>
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {doneCount}/{pTasks.length} {isEn ? 'tasks' : 'nhiệm vụ'} · {proj.memberCount || 5} {isEn ? 'members' : 'TV'}
                  </span>
                </div>
                <div style={{ height: 6, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--color-royal)' }} />
                </div>
              </div>

              <div className="project-card-footer">
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openModal('edit-project', proj)}
                  >
                    ✏️ {t('edit')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-subtle btn-sm"
                    style={{ color: '#DC2626' }}
                    onClick={() => deleteProject(proj.id)}
                  >
                    🗑 {t('delete')}
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSelectedProjectId(proj.id);
                    navigate('project-detail', proj.id);
                  }}
                >
                  {t('enter_project')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Courses List */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-title)', marginBottom: 12 }}>
          📚 {isEn ? 'Academic Courses' : 'Danh sách môn học'} ({courses.length})
        </h3>
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>{isEn ? 'Code' : 'Mã môn'}</th>
                <th>{isEn ? 'Course Name' : 'Tên môn học'}</th>
                <th>{isEn ? 'Instructor' : 'Giảng viên'}</th>
                <th>{isEn ? 'Semester' : 'Học kỳ'}</th>
                <th>{isEn ? 'Credits' : 'Tín chỉ'}</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span className="issue-key">{c.code}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{c.name}</td>
                  <td>{c.teacher || c.instructor}</td>
                  <td>{c.semester}</td>
                  <td>{c.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
