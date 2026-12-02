import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { normalizeWorkflowStage } from '../utils/workflow';

export default function SprintsPage() {
  const {
    sprints,
    tasks,
    selectedProjectId,
    setSelectedSprintId,
    startSprint,
    navigate,
    openModal,
  } = useApp();
  const { isEn, t } = useLanguage();

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === selectedProjectId),
    [sprints, selectedProjectId]
  );

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-royal)', letterSpacing: '0.05em', marginBottom: 4 }}>
            {selectedProjectId} &gt; {t('nav_sprints').toUpperCase()}
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
            {t('sprints_title')}
          </h1>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{t('sprints_subtitle')}</p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openModal('create-sprint')}
        >
          {t('btn_create_sprint')}
        </button>
      </div>

      <div id="sprints-list-container" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {projectSprints.map((sprint) => {
          const sprintTasks = tasks.filter((item) => item.sprintId === sprint.id);
          const doneCount = sprintTasks.filter((item) => normalizeWorkflowStage(item.status) === 'DONE').length;
          const totalSp = sprintTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
          const pct = sprintTasks.length > 0 ? Math.round((doneCount / sprintTasks.length) * 100) : 0;

          return (
            <div key={sprint.id} className="card sprint-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h3 style={{ fontSize: 16.5, fontWeight: 700, color: 'var(--text-title)' }}>
                      {sprint.name}
                    </h3>
                    <span
                      className={`badge ${
                        sprint.status === 'ACTIVE'
                          ? 'badge-green'
                          : sprint.status === 'COMPLETED'
                            ? 'badge-gray'
                            : 'badge-blue'
                      }`}
                    >
                      {sprint.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                    📅 {sprint.startDate} → {sprint.endDate} · {sprintTasks.length} {isEn ? 'issues' : 'công việc'} · {totalSp} SP
                  </div>
                  {sprint.goal && (
                    <p style={{ fontSize: 13, color: 'var(--text-body)', marginTop: 8 }}>
                      {isEn ? 'Goal' : 'Mục tiêu'}: {sprint.goal}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {sprint.status === 'PLANNED' && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => startSprint(sprint.id)}
                    >
                      ▶ {t('sprint_start_btn')}
                    </button>
                  )}
                  {sprint.status === 'ACTIVE' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openModal('complete-sprint', sprint)}
                    >
                      ✓ {t('sprint_complete_btn')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSelectedSprintId(sprint.id);
                      navigate('sprint-board');
                    }}
                  >
                    📌 {t('nav_sprint_board')} →
                  </button>
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span>
                    {doneCount}/{sprintTasks.length} {isEn ? 'Done' : 'Hoàn thành'}
                  </span>
                  <strong>{pct}%</strong>
                </div>
                <div style={{ height: 7, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: 'var(--color-royal)' }} />
                </div>
              </div>
            </div>
          );
        })}

        {projectSprints.length === 0 && (
          <div className="card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
            {isEn ? 'No sprints yet for this project.' : 'Chưa có chu kỳ Sprint nào cho dự án này.'}
          </div>
        )}
      </div>
    </section>
  );
}
