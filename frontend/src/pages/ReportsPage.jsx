import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { cleanSprintName, getWorkflowStageLabel, normalizeWorkflowStage, STAGES } from '../utils/workflow';

const STAGE_LIST = [STAGES.TODO, STAGES.DOING, STAGES.IN_REVIEW, STAGES.TESTING, STAGES.DONE];

export default function ReportsPage() {
  const { tasks, sprints, members, selectedProjectId, showToast } = useApp();
  const { isEn, t } = useLanguage();

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === selectedProjectId),
    [sprints, selectedProjectId]
  );

  const totalSp = projectTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const doneTasks = projectTasks.filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE);
  const doneSp = doneTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const completionRate = totalSp > 0 ? Math.round((doneSp / totalSp) * 100) : 0;
  const avgVelocity = projectSprints.length > 0 ? Math.round(totalSp / projectSprints.length) : doneSp;

  const activeSprint = projectSprints.find((s) => s.status === 'ACTIVE') || projectSprints[0];
  const activeSprintTasks = activeSprint ? projectTasks.filter((item) => item.sprintId === activeSprint.id) : [];
  const activeTotalSp = activeSprintTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const activeDoneSp = activeSprintTasks
    .filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE)
    .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);

  return (
    <section id="view-reports" className="view-section">
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>📊</span> <span>{t('reports_heading')}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('reports_subtitle')}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => showToast(isEn ? 'Exported PDF report' : 'Đã xuất báo cáo PDF', 'success')}
          >
            {t('reports_btn_pdf')}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => showToast(isEn ? 'Exported Excel report' : 'Đã xuất báo cáo Excel', 'success')}
          >
            {t('reports_btn_excel')}
          </button>
        </div>
      </div>

      {/* 3 Summary Metrics */}
      <div className="stats-row" style={{ marginBottom: 20 }}>
        <div className="stat-box">
          <div className="stat-box-title">{t('reports_avg_velocity')}</div>
          <div className="stat-box-number" style={{ color: '#1E293B' }}>
            {avgVelocity} <small style={{ fontSize: 14 }}>SP/Sprint</small>
          </div>
          <div className="stat-box-hint" style={{ color: '#64748B' }}>
            {t('reports_avg_velocity_hint')}
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-box-title">
            <span>🎯</span> <span>{t('reports_commit_rate')}</span>
          </div>
          <div className="stat-box-number" style={{ color: '#1E293B' }}>
            {completionRate}%
          </div>
          <div className="stat-box-hint" style={{ color: '#64748B' }}>
            {t('reports_commit_rate_hint')}
          </div>
        </div>

        <div className="stat-box">
          <div className="stat-box-title">
            <span>✅</span> <span>{t('reports_resolved_title')}</span>
          </div>
          <div className="stat-box-number" style={{ color: '#1E293B' }}>
            {doneTasks.length}
          </div>
          <div className="stat-box-hint" style={{ color: '#64748B' }}>
            {t('reports_resolved_hint')}
          </div>
        </div>
      </div>

      {/* Velocity & Burndown Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>{t('reports_velocity_chart_title')}</span>
            <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)' }}>
              {t('reports_velocity_chart_sub')}
            </span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>
            {projectSprints.map((s) => {
              const sTasks = projectTasks.filter((item) => item.sprintId === s.id);
              const sTotal = sTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
              const sDone = sTasks
                .filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE)
                .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
              const pct = sTotal > 0 ? Math.round((sDone / sTotal) * 100) : 0;
              return (
                <div key={s.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>{cleanSprintName(s.name)}</span>
                    <span>
                      {sDone}/{sTotal} SP ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: 10, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--color-royal)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{t('reports_burndown_title')}</h3>
          <div
            style={{
              padding: '8px 12px',
              background: 'rgba(37,99,235,0.06)',
              borderRadius: 6,
              fontSize: 11.5,
              color: 'var(--color-royal)',
              marginBottom: 14,
              border: '1px solid rgba(37,99,235,0.2)',
            }}
          >
            ℹ️{' '}
            <em>
              {isEn
                ? 'Live Sprint capacity and remaining Story Points overview.'
                : 'Biểu diễn khối lượng Story Points đã hoàn thành và phần còn lại của Sprint hiện tại.'}
            </em>
          </div>

          <div style={{ fontSize: 13.5, marginBottom: 10 }}>
            <strong>{activeSprint ? cleanSprintName(activeSprint.name) : 'Sprint'}</strong>:{' '}
            {activeDoneSp} SP {isEn ? 'completed' : 'hoàn thành'} / {Math.max(0, activeTotalSp - activeDoneSp)} SP{' '}
            {isEn ? 'remaining' : 'còn lại'}
          </div>
          <div style={{ height: 12, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                width: `${activeTotalSp > 0 ? Math.round((activeDoneSp / activeTotalSp) * 100) : 0}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #3B82F6, #10B981)',
              }}
            />
          </div>
        </div>
      </div>

      {/* 5-Stage Breakdown Card */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{t('reports_breakdown_title')}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
          {STAGE_LIST.map((stage) => {
            const count = projectTasks.filter((item) => normalizeWorkflowStage(item.status) === stage).length;
            return (
              <div
                key={stage}
                style={{
                  padding: 14,
                  borderRadius: 8,
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-page)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-royal)' }}>{count}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginTop: 4 }}>
                  {getWorkflowStageLabel(stage, isEn)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team Workload Table */}
      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>
          {isEn ? 'Team Workload' : 'Khối lượng theo thành viên'}
        </h3>
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>{isEn ? 'Member' : 'Thành viên'}</th>
                <th>{isEn ? 'Role' : 'Vai trò'}</th>
                <th>{isEn ? 'Issues' : 'Số việc'}</th>
                <th>{isEn ? 'Completed' : 'Hoàn thành'}</th>
                <th>Story Points</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const mTasks = projectTasks.filter((item) => item.assignee === m.name);
                const done = mTasks.filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE).length;
                const sp = mTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
                return (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600 }}>{m.name}</td>
                    <td>{m.role === 'LEADER' ? t('role_leader') : t('role_member')}</td>
                    <td>{mTasks.length}</td>
                    <td>{done}</td>
                    <td>{sp} SP</td>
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
