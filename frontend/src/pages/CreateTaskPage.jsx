import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject } from '../utils/workflow';

export default function CreateTaskPage() {
  const {
    session,
    projects,
    sprints,
    epics,
    repositories,
    members,
    selectedProjectId,
    selectedSprintId,
    addTask,
    navigate,
    showToast,
  } = useApp();
  const { isEn, t } = useLanguage();

  const defaultDueDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  const defaultProjectId = projects.some((p) => p.id === selectedProjectId) ? selectedProjectId : projects[0]?.id || '';
  const getActiveMembersForProject = (projId) => {
    const targetProj = projects.find((p) => p.id === projId);
    const list =
      Array.isArray(targetProj?.members) && targetProj.members.length > 0
        ? targetProj.members
        : members;
    return list.filter((m) => String(m.status || 'ACTIVE').toUpperCase() !== 'PENDING');
  };
  const initialActive = getActiveMembersForProject(defaultProjectId);
  const [form, setForm] = useState({
    projectId: defaultProjectId,
    title: '',
    type: 'TASK',
    priority: 'Medium',
    storyPoints: 3,
    dueDate: defaultDueDate,
    assignee: initialActive[0]?.email || initialActive[0]?.name || '',
    sprintId: selectedSprintId,
    epicId: '',
    repoId: '',
    branchName: '',
    prUrl: '',
    description: '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedProj = projects.find((p) => p.id === form.projectId) || null;
  const hasValidProject = Boolean(form.projectId) && Boolean(selectedProj);
  const canManage = canManageProject(selectedProj, session);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');
    if (!hasValidProject) {
      const msg =
        projects.length === 0
          ? isEn
            ? 'You need to create or join a project before creating a task.'
            : 'Bạn cần tạo hoặc tham gia dự án trước khi tạo công việc.'
          : isEn
            ? 'Please select a project for this task.'
            : 'Vui lòng chọn dự án cho công việc này.';
      setFormError(msg);
      showToast?.(msg, 'error');
      return;
    }
    if (!canManage) {
      const msg = isEn
        ? 'Only Project Owner or Deputy Lead can create new tasks.'
        : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền tạo công việc mới.';
      setFormError(msg);
      showToast?.(msg, 'error');
      return;
    }
    if (!form.title.trim()) {
      const msg = isEn
        ? 'Issue title cannot be empty or whitespace only.'
        : 'Tiêu đề công việc không được để trống hoặc chỉ chứa khoảng trắng.';
      setFormError(msg);
      showToast?.(msg, 'error');
      return;
    }
    setSubmitting(true);
    try {
      const created = await addTask({ ...form, title: form.title.trim() });
      navigate('issue-detail', created.id);
    } catch (err) {
      setFormError(err?.message || (isEn ? 'Could not create task.' : 'Không thể tạo công việc.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="view-section">
      <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 16 }}>
        {t('modal_create_task_title')}
      </h1>

      <form className="card" style={{ padding: 22, maxWidth: 680, display: 'grid', gap: 14 }} onSubmit={handleSubmit}>
        {projects.length === 0 && (
          <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
            {isEn
              ? 'You have no projects yet. Please create or join a project first before saving a task.'
              : 'Bạn chưa có dự án nào. Cần tạo hoặc tham gia một dự án trước khi lưu công việc.'}
          </div>
        )}
        {hasValidProject && !canManage && (
          <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
            {isEn
              ? 'You are a Member in this project. Only Project Owner or Deputy Lead can create new tasks.'
              : 'Bạn đang là Thành viên trong dự án này. Chỉ Chủ dự án hoặc Phó dự án mới được tạo công việc.'}
          </div>
        )}
        {formError && (
          <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
            {formError}
          </div>
        )}
        <div>
          <label className="form-label">{t('col_title')} *</label>
          <input
            type="text"
            required
            className="form-control"
            value={form.title}
            onChange={(e) => {
              setFormError('');
              setForm({ ...form, title: e.target.value });
            }}
          />
        </div>

        <div className="form-grid-responsive" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">{isEn ? 'Project' : 'Dự án'} *</label>
            <select
              className="form-control"
              value={form.projectId}
              onChange={(e) => {
                const nextPid = e.target.value;
                const nextActive = getActiveMembersForProject(nextPid);
                setFormError('');
                setForm({
                  ...form,
                  projectId: nextPid,
                  sprintId: '',
                  epicId: '',
                  assignee: nextActive[0]?.email || nextActive[0]?.name || '',
                });
              }}
            >
              <option value="">{isEn ? '-- Select a project --' : '-- Chọn dự án --'}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">{t('col_assignee')}</label>
            <select
              className="form-control"
              value={form.assignee}
              onChange={(e) => setForm({ ...form, assignee: e.target.value })}
            >
              {getActiveMembersForProject(form.projectId).map((m) => {
                const val = m.email || m.name;
                const label = m.email && m.email !== m.name ? `${m.name} (${m.email})` : m.name;
                return (
                  <option key={m.id} value={val}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">Sprint</label>
            <select
              className="form-control"
              value={form.sprintId}
              onChange={(e) => setForm({ ...form, sprintId: e.target.value })}
            >
              <option value="">Backlog</option>
              {sprints
                .filter((s) => s.projectId === form.projectId)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="form-grid-responsive" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">{t('col_type')}</label>
            <select
              className="form-control"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="STORY">STORY</option>
              <option value="TASK">TASK</option>
              <option value="BUG">BUG</option>
              <option value="SUBTASK">SUBTASK</option>
            </select>
          </div>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">{t('col_priority')}</label>
            <select
              className="form-control"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="Critical">{isEn ? 'Critical' : 'Khẩn cấp'}</option>
              <option value="High">{isEn ? 'High' : 'Cao'}</option>
              <option value="Medium">{isEn ? 'Medium' : 'Trung bình'}</option>
              <option value="Low">{isEn ? 'Low' : 'Thấp'}</option>
            </select>
          </div>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">{t('col_points')}</label>
            <input
              type="number"
              min={1}
              max={21}
              className="form-control"
              value={form.storyPoints}
              onChange={(e) => setForm({ ...form, storyPoints: Number(e.target.value) })}
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">{isEn ? 'Due Date' : 'Hạn'}</label>
            <input
              type="date"
              className="form-control"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-responsive" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">Epic</label>
            <select
              className="form-control"
              value={form.epicId}
              onChange={(e) => setForm({ ...form, epicId: e.target.value })}
            >
              <option value="">{isEn ? 'None' : 'Không gắn'}</option>
              {epics
                .filter((ep) => ep.projectId === form.projectId)
                .map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.name}
                  </option>
                ))}
            </select>
          </div>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">{isEn ? 'Resource' : 'Tài nguyên'}</label>
            <select
              className="form-control"
              value={form.repoId}
              onChange={(e) => setForm({ ...form, repoId: e.target.value })}
            >
              <option value="">{isEn ? 'None' : 'Chưa liên kết'}</option>
              {repositories
                .filter((r) => r.projectId === form.projectId)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
            </select>
          </div>
          <div style={{ minWidth: 0 }}>
            <label className="form-label">{isEn ? 'Source URL / Reference' : 'Link nguồn / Tham chiếu'}</label>
            <input
              type="text"
              className="form-control"
              value={form.prUrl}
              placeholder="https://github.com/..."
              onChange={(e) => setForm({ ...form, prUrl: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="form-label">{t('task_description')}</label>
          <textarea
            rows={4}
            className="form-control"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('issues')}>
            {t('cancel')}
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!hasValidProject || !canManage || submitting}
            title={
              !hasValidProject
                ? isEn
                  ? 'Select a project first'
                  : 'Vui lòng chọn dự án trước'
                : !canManage
                  ? isEn
                    ? 'Requires Owner or Deputy permission'
                    : 'Cần quyền Chủ/Phó dự án'
                  : undefined
            }
          >
            {submitting ? (isEn ? 'Saving...' : 'Đang lưu...') : t('save')}
          </button>
        </div>
      </form>
    </section>
  );
}
