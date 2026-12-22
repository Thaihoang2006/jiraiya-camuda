import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canUserTransitionTask, getWorkflowStageLabel, normalizeWorkflowStage, resolveAssigneeDisplay, STAGES } from '../utils/workflow';

export default function WorkflowPage() {
  const {
    session,
    activeProject,
    projects = [],
    members = [],
    tasks,
    selectedProjectId,
    transitionTaskStatus,
    openDrawer,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [inboxTab, setInboxTab] = useState('TESTING');

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const reviewQueue = projectTasks.filter((tItem) => normalizeWorkflowStage(tItem.status) === STAGES.IN_REVIEW);
  const doneQueue = projectTasks.filter((tItem) => normalizeWorkflowStage(tItem.status) === STAGES.DONE);
  const qaQueue = projectTasks.filter((tItem) => normalizeWorkflowStage(tItem.status) === STAGES.TESTING);
  const reworkQueue = projectTasks.filter(
    (tItem) =>
      normalizeWorkflowStage(tItem.status) === STAGES.REWORK ||
      (Boolean(tItem.reworkReason) && normalizeWorkflowStage(tItem.status) === STAGES.DOING)
  );

  const visibleItems =
    inboxTab === 'DONE'
      ? doneQueue
      : inboxTab === 'IN_REVIEW'
        ? reviewQueue
        : inboxTab === 'TESTING'
          ? qaQueue
          : inboxTab === 'REWORK'
            ? reworkQueue
            : projectTasks;

  return (
    <section id="view-workflow" className="view-section">
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{t('nav_workflow_inbox')}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            {isEn
              ? 'Track and process tasks awaiting testing, completion verification, or rework.'
              : 'Theo dõi và xử lý các công việc đang chờ kiểm thử, kiểm tra hoàn thành hoặc cần sửa lại.'}
          </p>
        </div>
      </div>

      {/* Approval / QA Inbox */}
      <div className="card" id="workflow-inbox-items-container" style={{ padding: 20 }}>

        <div className="table-tabs" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className={`tab-btn ${inboxTab === 'TESTING' ? 'active' : ''}`}
            onClick={() => setInboxTab('TESTING')}
          >
            {t('workflow_tab_testing')} ({qaQueue.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${inboxTab === 'DONE' ? 'active' : ''}`}
            onClick={() => setInboxTab('DONE')}
          >
            {isEn ? 'Done (Verify)' : 'Đã xong · Kiểm tra'} ({doneQueue.length})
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
                  borderRadius: 8,
                  background: 'var(--bg-page)',
                }}
              >
                <div style={{ cursor: 'pointer', flex: 1, minWidth: 220 }} onClick={() => openDrawer(task.id)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="issue-key">{task.id}</span>
                    <strong style={{ fontSize: 13.5, color: 'var(--text-title)' }}>{task.title}</strong>
                    <span className="badge badge-blue">{getWorkflowStageLabel(st, isEn)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {t('col_assignee')}: {resolveAssigneeDisplay(task.assignee, members, projects, task.projectId)}{' '}
                    {task.branchName ? `· ⎇ ${task.branchName}` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {st === STAGES.TODO && canUserTransitionTask(task, STAGES.DOING, session, activeProject, isEn).allowed && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => transitionTaskStatus(task.id, STAGES.DOING)}>
                      ▶ {t('btn_start_task')}
                    </button>
                  )}
                  {(st === STAGES.DOING || st === STAGES.REWORK) && canUserTransitionTask(task, STAGES.DONE, session, activeProject, isEn).allowed && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: '#16A34A', color: '#FFFFFF', border: 'none' }}
                      onClick={() => transitionTaskStatus(task.id, STAGES.DONE)}
                    >
                      ✓ {isEn ? 'Mark Done' : 'Hoàn thành (Done)'}
                    </button>
                  )}
                  {st === STAGES.DONE && canUserTransitionTask(task, STAGES.DOING, session, activeProject, isEn).allowed && (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => transitionTaskStatus(task.id, STAGES.TESTING)}
                      >
                        {isEn ? 'Move to Testing' : 'Chuyển Kiểm thử'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        title={isEn ? 'Return to In Progress' : 'Chưa đạt · Kéo lại Đang thực hiện'}
                        onClick={() => transitionTaskStatus(task.id, STAGES.DOING, 'Returned from Done')}
                      >
                        ↩ {isEn ? 'Return' : 'Kéo lại'}
                      </button>
                    </>
                  )}
                  {(st === STAGES.IN_REVIEW || st === STAGES.TESTING) &&
                    canUserTransitionTask(task, STAGES.DONE, session, activeProject, isEn).allowed && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm"
                        title={st === STAGES.IN_REVIEW ? (isEn ? 'Approve → Done' : 'Duyệt → Hoàn thành') : t('btn_qa_pass')}
                        aria-label={st === STAGES.IN_REVIEW ? (isEn ? 'Approve → Done' : 'Duyệt → Hoàn thành') : t('btn_qa_pass')}
                        style={{ background: '#16A34A', color: '#FFFFFF', border: 'none', minWidth: 34, fontWeight: 700 }}
                        onClick={() => transitionTaskStatus(task.id, STAGES.DONE)}
                      >
                        ✓
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        title={st === STAGES.IN_REVIEW ? t('btn_reject_review') : t('btn_qa_fail')}
                        aria-label={st === STAGES.IN_REVIEW ? t('btn_reject_review') : t('btn_qa_fail')}
                        style={{ minWidth: 34, fontWeight: 700 }}
                        onClick={() =>
                          transitionTaskStatus(
                            task.id,
                            STAGES.DOING,
                            st === STAGES.IN_REVIEW ? 'Returned from review' : 'QA check failed'
                          )
                        }
                      >
                        ✕
                      </button>
                    </>
                  )}
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openDrawer(task.id)}>
                    {isEn ? 'View' : 'Xem'}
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
