import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject, formatPriorityLabel, getWorkflowStageLabel, isTaskAssignee, normalizeWorkflowStage, resolveAssigneeDisplay, STAGES } from '../utils/workflow';

export default function IssuesPage({ onlyMine = false }) {
  const {
    session,
    activeProject,
    projects = [],
    members = [],
    tasks,
    selectedProjectId,
    deleteTask,
    openDrawer,
    openModal,
    navigate,
  } = useApp();
  const { isEn, t } = useLanguage();
  const canManage = canManageProject(activeProject, session);

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((item) => {
      if (item.projectId !== selectedProjectId) return false;
      if (onlyMine && !isTaskAssignee(item, session)) {
        return false;
      }
      const st = normalizeWorkflowStage(item.status);
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tasks, selectedProjectId, onlyMine, session, statusFilter, search]);

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)' }}>
            {onlyMine ? t('nav_my_tasks') : t('nav_issues')}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
            {filtered.length} {isEn ? 'matching issues' : 'công việc phù hợp'}
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={projects.length === 0}
            title={
              projects.length === 0
                ? isEn
                  ? 'Please create or join a project first'
                  : 'Bạn cần tạo hoặc tham gia dự án trước'
                : undefined
            }
            onClick={() => openModal('create-task')}
          >
            {t('btn_create_issue')}
          </button>
        )}
      </div>

      {projects.length === 0 && (
        <div
          className="card"
          role="alert"
          style={{
            padding: '12px 16px',
            marginBottom: 16,
            border: '1px solid rgba(217, 119, 6, 0.38)',
            background: 'rgba(254, 243, 199, 0.45)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 13.5, fontWeight: 600, color: '#92400E' }}>
            {isEn
              ? 'You have no projects yet. Create or join a project before creating tasks.'
              : 'Bạn chưa có dự án nào. Vui lòng tạo hoặc tham gia dự án trước khi tạo công việc.'}
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal('create-project')}>
            + {isEn ? 'Create Project' : 'Tạo dự án'}
          </button>
        </div>
      )}

      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div className="table-tabs" style={{ marginBottom: 0 }}>
            {[
              { id: 'ALL', label: isEn ? 'All' : 'Tất cả' },
              { id: STAGES.TODO, label: getWorkflowStageLabel(STAGES.TODO, isEn) },
              { id: STAGES.DOING, label: getWorkflowStageLabel(STAGES.DOING, isEn) },
              { id: STAGES.IN_REVIEW, label: getWorkflowStageLabel(STAGES.IN_REVIEW, isEn) },
              { id: STAGES.TESTING, label: getWorkflowStageLabel(STAGES.TESTING, isEn) },
              { id: STAGES.DONE, label: getWorkflowStageLabel(STAGES.DONE, isEn) },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`tab-btn ${statusFilter === item.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="form-control"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('search_placeholder')}
            style={{ width: 240 }}
          />
        </div>

        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>{t('col_key')}</th>
                <th>{t('col_type')}</th>
                <th>{t('col_title')}</th>
                <th>{t('col_status')}</th>
                <th>{t('col_priority')}</th>
                <th>{t('col_assignee')}</th>
                <th>{t('col_points')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => {
                const st = normalizeWorkflowStage(task.status);
                return (
                  <tr key={task.id} onClick={() => openDrawer(task.id)} style={{ cursor: 'pointer' }}>
                    <td>
                      <span className="issue-key">{task.id}</span>
                    </td>
                    <td>
                      <span className={`issue-type-badge issue-type-${String(task.type || 'task').toLowerCase()}`}>
                        {task.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{task.title}</td>
                    <td>
                      <span className="badge badge-blue">{getWorkflowStageLabel(st, isEn)}</span>
                    </td>
                    <td>{formatPriorityLabel(task.priority, isEn)}</td>
                    <td>{resolveAssigneeDisplay(task.assignee, members, projects, task.projectId)}</td>
                    <td>{task.storyPoints} SP</td>
                    <td onClick={(e) => e.stopPropagation()} style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      {canManage && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          style={{ padding: '4px 8px', fontSize: 11.5 }}
                          onClick={() => {
                            const ok = window.confirm(
                              isEn ? `Delete task ${task.id}?` : `Bạn có chắc muốn xóa công việc ${task.id}?`
                            );
                            if (ok) deleteTask(task.id);
                          }}
                        >
                          {t('delete')}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-subtle btn-sm"
                        onClick={() => navigate('issue-detail', task.id)}
                      >
                        ↗
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
