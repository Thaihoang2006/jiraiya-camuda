import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { getWorkflowStageLabel, normalizeWorkflowStage, STAGES } from '../utils/workflow';

const STAGE_LIST = [STAGES.TODO, STAGES.DOING, STAGES.IN_REVIEW, STAGES.TESTING, STAGES.DONE];

export default function ReportsPage() {
  const { tasks, sprints, members, selectedProjectId } = useApp();
  const { isEn, t } = useLanguage();

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === selectedProjectId),
    [sprints, selectedProjectId]
  );

  const stageCounts = STAGE_LIST.map((stage) => ({
    stage,
    label: getWorkflowStageLabel(stage, isEn),
    count: projectTasks.filter((item) => normalizeWorkflowStage(item.status) === stage).length,
  }));

  const maxCount = Math.max(1, ...stageCounts.map((s) => s.count));

  return (
    <section className="view-section">
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
          {t('reports_title')}
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
          {isEn ? 'Sprint velocity, stage distribution, and team workload metrics.' : 'Thống kê tiến độ chu kỳ Sprint, phân bổ trạng thái và khối lượng theo thành viên.'}
        </p>
      </div>

      <div className="reports-grid" style={{ marginBottom: 20 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 14 }}>
            📊 {isEn ? 'Issue Distribution by Stage' : 'Phân bổ công việc theo bước'}
          </h3>
          {stageCounts.map((row) => (
            <div key={row.stage} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                <span>{row.label}</span>
                <strong>{row.count}</strong>
              </div>
              <div style={{ height: 10, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.round((row.count / maxCount) * 100)}%`,
                    height: '100%',
                    background: 'var(--color-royal)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 14 }}>
            ⚡ {isEn ? 'Sprint Velocity (Story Points)' : 'Tốc độ hoàn thành Sprint (SP)'}
          </h3>
          {projectSprints.map((s) => {
            const sTasks = projectTasks.filter((item) => item.sprintId === s.id);
            const totalSp = sTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
            const doneSp = sTasks
              .filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE)
              .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
            const pct = totalSp > 0 ? Math.round((doneSp / totalSp) * 100) : 0;

            return (
              <div key={s.id} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                  <span>{s.name}</span>
                  <strong>
                    {doneSp}/{totalSp} SP ({pct}%)
                  </strong>
                </div>
                <div style={{ height: 10, background: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: '#16A34A' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 12 }}>
          👥 {isEn ? 'Team Workload' : 'Khối lượng công việc theo thành viên'}
        </h3>
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>{isEn ? 'Member' : 'Thành viên'}</th>
                <th>{isEn ? 'Role' : 'Vai trò'}</th>
                <th>{isEn ? 'Assigned Issues' : 'Số việc được giao'}</th>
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
