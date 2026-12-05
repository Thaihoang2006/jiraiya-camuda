import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { normalizeWorkflowStage } from '../utils/workflow';

export default function ProjectsPage() {
  const {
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
          <button type="button" className="btn btn-secondary" onClick={() => openModal('create-course')}>
            {t('btn_add_course')}
          </button>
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

        <input
          type="text"
          className="form-control"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('search_projects_placeholder')}
          style={{ width: 280, padding: '6px 12px', fontSize: 13 }}
        />
      </div>

      {/* Projects Grid */}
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
      ) : (
      <div className="projects-grid" id="projects-grid-container" style={{ marginBottom: 24 }}>
        {filteredProjects.map((p) => {
          const pTasks = tasks.filter((item) => item.projectId === p.id);
          const doneCount = pTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DONE').length;
          const pct = pTasks.length > 0 ? Math.round((doneCount / pTasks.length) * 100) : p.progress || 0;
          const isLeader = p.myRole === 'LEADER';

          return (
            <div key={p.id} className="project-card">
              <div className="project-card-header">
                <span className="project-code-tag">{p.courseCode || p.id}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={`project-role-badge ${isLeader ? 'role-leader' : 'role-member'}`}>
                    {isLeader ? t('role_leader') : t('role_member')}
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
                  <button type="button" className="btn btn-sm btn-subtle" onClick={() => openModal('edit-project', p)}>
                    {t('edit')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-subtle"
                    style={{ color: '#DC2626' }}
                    onClick={() => deleteProject(p.id)}
                  >
                    {t('delete')}
                  </button>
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

      {/* Courses List */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15.5, fontWeight: 700, color: 'var(--text-heading)', marginBottom: 12 }}>
          {isEn ? 'Academic Courses' : 'Danh sách môn học'} ({courses.length})
        </h3>
        {courses.length === 0 ? (
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)', margin: 0 }}>
            {isEn
              ? 'No courses yet. Click "+ Add Course" to create one.'
              : 'Chưa có môn học nào. Nhấn "+ Thêm môn học" để tạo mới.'}
          </p>
        ) : (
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
        )}
      </div>
    </section>
  );
}
