import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { getWorkflowStageLabel, normalizeWorkflowStage, STAGES } from '../utils/workflow';

export default function WorkflowPage() {
  const {
    tasks,
    selectedProjectId,
    transitionTaskStatus,
    openDrawer,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [inboxTab, setInboxTab] = useState('IN_REVIEW');

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const reviewQueue = projectTasks.filter((tItem) => normalizeWorkflowStage(tItem.status) === STAGES.IN_REVIEW);
  const qaQueue = projectTasks.filter((tItem) => normalizeWorkflowStage(tItem.status) === STAGES.TESTING);
  const reworkQueue = projectTasks.filter((tItem) => Boolean(tItem.reworkReason) && normalizeWorkflowStage(tItem.status) === STAGES.DOING);

  const visibleItems =
    inboxTab === 'IN_REVIEW'
      ? reviewQueue
      : inboxTab === 'TESTING'
        ? qaQueue
        : inboxTab === 'REWORK'
          ? reworkQueue
          : projectTasks;

  const pipelineSteps = [
    { num: 1, stage: STAGES.TODO, roleVi: 'Lập kế hoạch', roleEn: 'Planning' },
    { num: 2, stage: STAGES.DOING, roleVi: 'Lập trình viên', roleEn: 'Developer' },
    { num: 3, stage: STAGES.IN_REVIEW, roleVi: 'Trưởng nhóm', roleEn: 'Team Lead' },
    { num: 4, stage: STAGES.TESTING, roleVi: 'Kiểm thử QA', roleEn: 'QA Tester' },
    { num: 5, stage: STAGES.DONE, roleVi: 'Nghiệm thu', roleEn: 'Completed' },
  ];

  return (
    <section className="view-section">
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--color-royal)', letterSpacing: '0.05em', marginBottom: 4 }}>
          {selectedProjectId} &gt; {t('nav_workflow').toUpperCase()}
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', marginBottom: 4 }}>
          {t('workflow_title')}
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{t('workflow_subtitle')}</p>
      </div>

      {/* 5-Stage Sequential Pipeline Stepper */}
      <div className="workflow-stepper" style={{ marginBottom: 22 }}>
        {pipelineSteps.map((step) => {
          const count = projectTasks.filter((item) => normalizeWorkflowStage(item.status) === step.stage).length;
          return (
            <div key={step.stage} className="workflow-step-card">
              <div className="workflow-step-header">
                <span className="workflow-step-number">{step.num}</span>
                <span className="badge badge-blue">{count}</span>
              </div>
              <div className="workflow-step-title">{getWorkflowStageLabel(step.stage, isEn)}</div>
              <div className="workflow-step-role">{isEn ? step.roleEn : step.roleVi}</div>
              <div className="workflow-step-desc">
                {step.num < 5
                  ? isEn
                    ? 'Sequential verification step'
                    : 'Chuyển tuần tự sang bước kế tiếp'
                  : isEn
                    ? 'Ready for release'
                    : 'Đạt chuẩn bàn giao'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Approval / QA Inbox */}
      <div className="card" id="workflow-inbox-items-container" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div className="table-tabs" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`tab-btn ${inboxTab === 'IN_REVIEW' ? 'active' : ''}`}
              onClick={() => setInboxTab('IN_REVIEW')}
            >
              {t('workflow_tab_review')} ({reviewQueue.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${inboxTab === 'TESTING' ? 'active' : ''}`}
              onClick={() => setInboxTab('TESTING')}
            >
              {t('workflow_tab_testing')} ({qaQueue.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${inboxTab === 'REWORK' ? 'active' : ''}`}
              onClick={() => setInboxTab('REWORK')}
            >
              {t('workflow_tab_rework')} ({reworkQueue.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${inboxTab === 'ALL' ? 'active' : ''}`}
              onClick={() => setInboxTab('ALL')}
            >
              {isEn ? 'All Tasks' : 'Tất cả'} ({projectTasks.length})
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visibleItems.map((task) => {
            const st = normalizeWorkflowStage(task.status);
            return (
              <div
                key={task.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  padding: '12px 14px',
                  border: '1px solid var(--border-color)',
                  borderRadius: 10,
                }}
              >
                <div style={{ cursor: 'pointer', flex: 1, minWidth: 220 }} onClick={() => openDrawer(task.id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="issue-key">{task.id}</span>
                    <strong style={{ fontSize: 14, color: 'var(--text-title)' }}>{task.title}</strong>
                    <span className="badge badge-blue">{getWorkflowStageLabel(st, isEn)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {t('col_assignee')}: {task.assignee} {task.branchName ? `· ⎇ ${task.branchName}` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  {st === STAGES.TODO && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => transitionTaskStatus(task.id, STAGES.DOING)}>
                      ▶ {t('btn_start_task')}
                    </button>
                  )}
                  {st === STAGES.DOING && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => transitionTaskStatus(task.id, STAGES.IN_REVIEW)}>
                      📤 {t('btn_submit_review')}
                    </button>
                  )}
                  {st === STAGES.IN_REVIEW && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ background: '#16A34A', color: '#FFFFFF', border: 'none' }}
                        onClick={() => transitionTaskStatus(task.id, STAGES.TESTING)}
                      >
                        ✓ {t('btn_approve_review')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => transitionTaskStatus(task.id, STAGES.DOING, 'Returned from review')}
                      >
                        ✕ {t('btn_reject_review')}
                      </button>
                    </>
                  )}
                  {st === STAGES.TESTING && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ background: '#16A34A', color: '#FFFFFF', border: 'none' }}
                        onClick={() => transitionTaskStatus(task.id, STAGES.DONE)}
                      >
                        ✓ {t('btn_qa_pass')}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => transitionTaskStatus(task.id, STAGES.DOING, 'QA check failed')}
                      >
                        ✕ {t('btn_qa_fail')}
                      </button>
                    </>
                  )}
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openDrawer(task.id)}>
                    {isEn ? 'Inspect' : 'Xem'}
                  </button>
                </div>
              </div>
            );
          })}

          {visibleItems.length === 0 && (
            <div style={{ padding: 26, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              {isEn ? 'No items awaiting action in this queue.' : 'Không có công việc nào trong hàng đợi này.'}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
