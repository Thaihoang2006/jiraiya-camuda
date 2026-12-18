import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import {
  cleanSprintName,
  getWorkflowStageLabel,
  isTaskAssignee,
  normalizeWorkflowStage,
  resolveAssigneeDisplay,
  STAGES,
} from '../utils/workflow';

const STAGE_LIST = [STAGES.TODO, STAGES.DOING, STAGES.TESTING, STAGES.DONE];

export default function ReportsPage() {
  const { activeProject, tasks, sprints, members, projects, selectedProjectId, showToast } = useApp();
  const { isEn, t } = useLanguage();
  const [sprintFilter, setSprintFilter] = useState('ALL');

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === selectedProjectId),
    [sprints, selectedProjectId]
  );

  const projectMembers = useMemo(() => {
    const raw =
      Array.isArray(activeProject?.members) && activeProject.members.length > 0
        ? activeProject.members
        : members;
    return raw.filter((m) => String(m.status || 'ACTIVE').toUpperCase() !== 'PENDING');
  }, [activeProject, members]);

  const scopedTasks = useMemo(
    () =>
      sprintFilter === 'ALL'
        ? projectTasks
        : sprintFilter === 'BACKLOG'
          ? projectTasks.filter((t) => !t.sprintId)
          : projectTasks.filter((t) => t.sprintId === sprintFilter),
    [projectTasks, sprintFilter]
  );

  const committedSprintTasks = useMemo(() => {
    if (sprintFilter === 'ALL') {
      return projectTasks.filter((item) => Boolean(item.sprintId));
    }
    return scopedTasks;
  }, [projectTasks, scopedTasks, sprintFilter]);

  const committedTotalSp = committedSprintTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const committedDoneSp = committedSprintTasks
    .filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE)
    .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const doneTasks = scopedTasks.filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE);
  const completionRate = committedTotalSp > 0 ? Math.round((committedDoneSp / committedTotalSp) * 100) : 0;

  const completedSprints = projectSprints.filter((s) => s.status === 'COMPLETED');
  const completedSprintDoneSp = completedSprints.reduce((sum, sp) => {
    const spDone = projectTasks
      .filter((t) => t.sprintId === sp.id && normalizeWorkflowStage(t.status) === STAGES.DONE)
      .reduce((acc, t) => acc + (Number(t.storyPoints) || 0), 0);
    return sum + spDone;
  }, 0);
  const avgVelocity = completedSprints.length > 0 ? Math.round(completedSprintDoneSp / completedSprints.length) : 0;

  const activeSprint =
    (sprintFilter !== 'ALL' && sprintFilter !== 'BACKLOG'
      ? projectSprints.find((s) => s.id === sprintFilter)
      : null) ||
    projectSprints.find((s) => s.status === 'ACTIVE') ||
    projectSprints[0];
  const activeSprintTasks = activeSprint ? projectTasks.filter((item) => item.sprintId === activeSprint.id) : [];
  const activeTotalSp = activeSprintTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const activeDoneSp = activeSprintTasks
    .filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE)
    .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);

  const handleExportExcel = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      [isEn ? 'Report Project' : 'Báo cáo dự án', activeProject?.name || selectedProjectId || '—'],
      [isEn ? 'Scope' : 'Phạm vi', sprintFilter === 'ALL' ? (isEn ? 'All project' : 'Toàn dự án') : cleanSprintName(activeSprint?.name || sprintFilter)],
      [t('reports_avg_velocity'), `${avgVelocity} SP/Sprint`],
      [t('reports_commit_rate'), `${completionRate}% (${committedDoneSp}/${committedTotalSp} SP)`],
      [t('reports_resolved_title'), String(doneTasks.length)],
      [],
      [isEn ? 'Key' : 'Mã', isEn ? 'Title' : 'Tiêu đề', isEn ? 'Type' : 'Loại', isEn ? 'Status' : 'Trạng thái', isEn ? 'Assignee' : 'Người phụ trách', 'Story Points', isEn ? 'Due Date' : 'Hạn'],
      ...scopedTasks.map((item) => [
        item.id,
        item.title,
        item.type,
        getWorkflowStageLabel(normalizeWorkflowStage(item.status), isEn),
        resolveAssigneeDisplay(item.assignee, projectMembers, projects, item.projectId),
        item.storyPoints || 0,
        item.dueDate || '',
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jiraiya-report-${selectedProjectId || 'project'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(isEn ? 'Downloaded Excel/CSV report' : 'Đã tải xuống báo cáo Excel (CSV)', 'success');
  };

  const handleExportPdf = () => {
    showToast(isEn ? 'Opening Print / Save PDF dialog...' : 'Đang mở hộp thoại In / Lưu file PDF...', 'info');
    window.setTimeout(() => {
      window.print();
    }, 120);
  };

  return (
    <section id="view-reports" className="view-section">
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{t('reports_heading')}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('reports_subtitle')}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            aria-label={isEn ? 'Filter by Sprint' : 'Lọc theo Sprint'}
            className="form-control"
            value={sprintFilter}
            onChange={(e) => setSprintFilter(e.target.value)}
            style={{ width: 'auto', minWidth: 165, padding: '6px 10px', fontSize: 13 }}
          >
            <option value="ALL">{isEn ? 'All Sprints & Backlog' : 'Tất cả chu kỳ & Công việc'}</option>
            {projectSprints.map((s) => (
              <option key={s.id} value={s.id}>
                {cleanSprintName(s.name)}
              </option>
            ))}
            <option value="BACKLOG">{isEn ? 'No Sprint' : 'Chưa vào Sprint'}</option>
          </select>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExportPdf}
          >
            {t('reports_btn_pdf')}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExportExcel}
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
            <span>{t('reports_commit_rate')}</span>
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
            <span>{t('reports_resolved_title')}</span>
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
      <div className="reports-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <span>{t('reports_velocity_chart_title')}</span>
            <span style={{ fontSize: 11.5, fontWeight: 500, color: 'var(--text-muted)' }}>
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
            <em>
              {isEn
                ? 'Daily remaining Story Points: ideal linear burn vs current remaining workload.'
                : 'Biểu đồ khối lượng điểm SP còn lại theo từng ngày: đường lý tưởng (nét đứt) và thực tế (nét liền).'}
            </em>
          </div>

          <div style={{ fontSize: 13.5, marginBottom: 10 }}>
            <strong>{activeSprint ? cleanSprintName(activeSprint.name) : 'Sprint'}</strong>:{' '}
            {activeDoneSp} SP {isEn ? 'completed' : 'hoàn thành'} / {Math.max(0, activeTotalSp - activeDoneSp)} SP{' '}
            {isEn ? 'remaining' : 'còn lại'}
          </div>
          {(() => {
            if (!activeSprint) {
              return (
                <div style={{ padding: 14, borderRadius: 8, background: '#F8FAFC', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  {isEn
                    ? 'No Sprint available yet. Create and start a Sprint to view the daily Burndown chart.'
                    : 'Chưa có chu kỳ Sprint nào. Hãy tạo và bắt đầu Sprint để xem biểu đồ Burndown theo ngày.'}
                </div>
              );
            }
            const startMs = Date.parse(activeSprint.startDate);
            const endMs = Date.parse(activeSprint.endDate);
            const hasValidDates = Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs;
            if (!hasValidDates || activeTotalSp <= 0) {
              return (
                <div style={{ padding: 14, borderRadius: 8, background: '#F8FAFC', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  {isEn
                    ? 'Not enough Sprint date or Story Point data yet to render the daily Burndown chart.'
                    : 'Sprint chưa đủ điều kiện hiển thị biểu đồ Burndown theo ngày (cần ngày bắt đầu/kết thúc và công việc có SP).'}
                </div>
              );
            }
            const totalDays = Math.max(1, Math.round((endMs - startMs) / 86400000));
            const todayMs = Date.parse(new Date().toISOString().slice(0, 10));
            const elapsedRatio = Math.max(0, Math.min(1, (todayMs - startMs) / Math.max(86400000, endMs - startMs)));
            const remainingSp = Math.max(0, activeTotalSp - activeDoneSp);
            const w = 360;
            const h = 150;
            const padL = 32;
            const padR = 14;
            const padT = 14;
            const padB = 26;
            const plotW = w - padL - padR;
            const plotH = h - padT - padB;
            const xEnd = padL + plotW;
            const yTop = padT;
            const yBot = padT + plotH;
            const actualX = padL + plotW * elapsedRatio;
            const actualY = yTop + plotH * (1 - remainingSp / activeTotalSp);
            return (
              <div>
                <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label={t('reports_burndown_title')}>
                  <line x1={padL} y1={yTop} x2={padL} y2={yBot} stroke="#CBD5E1" strokeWidth="1" />
                  <line x1={padL} y1={yBot} x2={xEnd} y2={yBot} stroke="#CBD5E1" strokeWidth="1" />
                  <line x1={padL} y1={yTop} x2={xEnd} y2={yBot} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
                  <polyline
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={`${padL},${yTop} ${actualX.toFixed(1)},${actualY.toFixed(1)}`}
                  />
                  <circle cx={padL} cy={yTop} r="3.5" fill="#2563EB" />
                  <circle cx={actualX} cy={actualY} r="4" fill="#16A34A" />
                  <text x={padL - 6} y={yTop + 4} textAnchor="end" fontSize="10" fill="#64748B">{activeTotalSp}</text>
                  <text x={padL - 6} y={yBot + 3} textAnchor="end" fontSize="10" fill="#64748B">0</text>
                  <text x={padL} y={h - 6} textAnchor="start" fontSize="10" fill="#64748B">{activeSprint.startDate}</text>
                  <text x={xEnd} y={h - 6} textAnchor="end" fontSize="10" fill="#64748B">{activeSprint.endDate} ({totalDays}d)</text>
                </svg>
                <div style={{ display: 'flex', gap: 14, fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  <span>--- {isEn ? 'Ideal' : 'Lý tưởng'}</span>
                  <span style={{ color: '#2563EB', fontWeight: 600 }}>— {isEn ? 'Actual remaining' : 'Thực tế còn lại'} ({remainingSp} SP)</span>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* 5-Stage Breakdown Card */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>{t('reports_breakdown_title')}</h3>
        <div className="reports-stages-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
          {STAGE_LIST.map((stage) => {
            const count = scopedTasks.filter((item) => normalizeWorkflowStage(item.status) === stage).length;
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
              {projectMembers.map((m) => {
                const mTasks = scopedTasks.filter((item) => isTaskAssignee(item, { email: m.email, name: m.name }));
                const done = mTasks.filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE).length;
                const sp = mTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
                const roleUpper = String(m.role || 'MEMBER').toUpperCase();
                return (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600 }}>{m.name}</td>
                    <td>{roleUpper === 'LEADER' ? t('role_leader') : roleUpper === 'DEPUTY' ? t('role_deputy') : t('role_member')}</td>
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
