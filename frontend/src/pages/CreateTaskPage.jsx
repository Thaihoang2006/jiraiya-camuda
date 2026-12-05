import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

export default function CreateTaskPage() {
  const {
    projects,
    sprints,
    members,
    selectedProjectId,
    selectedSprintId,
    addTask,
    navigate,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [form, setForm] = useState({
    projectId: selectedProjectId,
    title: '',
    type: 'TASK',
    priority: 'Medium',
    storyPoints: 3,
    assignee: members[0]?.email || members[0]?.name || '',
    sprintId: selectedSprintId,
    branchName: '',
    prUrl: '',
    description: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const created = await addTask(form);
    navigate('issue-detail', created.id);
  };

  return (
    <section className="view-section">
      <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 16 }}>
        {t('modal_create_task_title')}
      </h1>

      <form className="card" style={{ padding: 22, maxWidth: 680, display: 'grid', gap: 14 }} onSubmit={handleSubmit}>
        <div>
          <label className="form-label">{t('col_title')} *</label>
          <input
            type="text"
            required
            className="form-control"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label className="form-label">{isEn ? 'Project' : 'Dự án'}</label>
            <select
              className="form-control"
              value={form.projectId}
              onChange={(e) => setForm({ ...form, projectId: e.target.value })}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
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
          <button type="submit" className="btn btn-primary">
            {t('save')}
          </button>
        </div>
      </form>
    </section>
  );
}
