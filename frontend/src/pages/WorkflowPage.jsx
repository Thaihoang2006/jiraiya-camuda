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

  const [inboxTab, setInboxTab] = useState('IN_REVIEW');
  const [showLifecycle, setShowLifecycle] = useState(true);

  const projectTasks = useMemo(
    () => tasks.filter((item) => item.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  const reviewQueue = projectTasks.filter((tItem) => normalizeWorkflowStage(tItem.status) === STAGES.IN_REVIEW);
  const qaQueue = projectTasks.filter((tItem) => normalizeWorkflowStage(tItem.status) === STAGES.TESTING);
  const reworkQueue = projectTasks.filter(
    (tItem) =>
      normalizeWorkflowStage(tItem.status) === STAGES.REWORK ||
      (Boolean(tItem.reworkReason) && normalizeWorkflowStage(tItem.status) === STAGES.DOING)
  );

  const visibleItems =
    inboxTab === 'IN_REVIEW'
      ? reviewQueue
      : inboxTab === 'TESTING'
        ? qaQueue
        : inboxTab === 'REWORK'
          ? reworkQueue
          : projectTasks;

  const stages = [
    {
      num: 1,
      bg: '#64748B',
      title: isEn ? 'To Do' : 'Cần làm',
      role: isEn ? 'Planned' : 'Gán việc',
      roleStyle: { background: '#E2E8F0', color: '#475569' },
      desc: isEn
        ? 'Issue is created in Backlog and assigned to a Sprint.'
        : 'Công việc được tạo từ danh sách chờ và đưa vào Sprint để thành viên nhận việc.',
    },
    {
      num: 2,
      bg: '#0284C7',
      title: isEn ? 'In Progress' : 'Đang thực hiện',
      role: isEn ? 'Developer' : 'Thành viên thực hiện',
      roleStyle: { background: '#E0F2FE', color: '#0369A1' },
      desc: isEn
        ? 'Developer creates a feature branch and implements code.'
        : 'Thành viên tạo nhánh mã nguồn và triển khai tính năng theo yêu cầu.',
    },
    {
      num: 3,
      bg: '#D97706',
      title: isEn ? 'In Review' : 'Chờ duyệt',
      role: isEn ? 'Team Lead / Reviewer' : 'Trưởng nhóm duyệt',
      roleStyle: { background: '#FEF3C7', color: '#B45309' },
      desc: isEn
        ? 'Review Pull Request, inspect code quality, and verify acceptance criteria.'
        : 'Đánh giá mã nguồn, kiểm tra chất lượng và các tiêu chí nghiệm thu.',
    },
    {
      num: 4,
      bg: '#7C3AED',
      title: isEn ? 'QA Testing' : 'Kiểm thử',
      role: isEn ? 'QA Tester' : 'Kiểm thử viên',
      roleStyle: { background: '#EDE9FE', color: '#6D28D9' },
      desc: isEn
        ? 'Run functional & regression checks on test environment.'
        : 'Chạy kịch bản kiểm thử tính năng trên môi trường thử nghiệm.',
    },
    {
      num: 5,
      bg: '#16A34A',
      title: isEn ? 'Done' : 'Hoàn thành',
      role: isEn ? 'Merged & Done' : 'Hoàn tất',
      roleStyle: { background: '#DCFCE7', color: '#15803D' },
      desc: isEn
        ? 'Code is merged into main branch and the issue is closed cleanly.'
        : 'Mã nguồn được hợp nhất vào nhánh chính, công việc được đóng lại.',
    },
  ];

  return (
    <section id="view-workflow" className="view-section">
      <div className="page-header" style={{ marginBottom: 16 }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{t('workflow_title')}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t('workflow_subtitle')}</p>
        </div>
      </div>

      {/* 5-Stage Human-Friendly Lifecycle Stepper */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-title)', marginBottom: 2 }}>
              {isEn ? '5-Stage Standard Task Lifecycle' : '5 Giai đoạn chuẩn của công việc'}
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              {isEn
                ? 'Every project task progresses step-by-step through these 5 stages to ensure delivery quality.'
                : 'Mỗi nhiệm vụ trong dự án đều trải qua tuần tự 5 bước sau để đảm bảo chất lượng phần mềm.'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="badge" style={{ background: 'rgba(37, 59, 115, 0.08)', color: 'var(--color-royal)', fontWeight: 600, padding: '4px 10px' }}>
              {isEn ? 'Scrum & Agile Standard' : 'Chuẩn Scrum & Agile'}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setShowLifecycle((v) => !v)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', fontSize: 12 }}
            >
              <span>{showLifecycle ? '▴' : '▾'}</span>
              <span>{showLifecycle ? (isEn ? 'Collapse diagram' : 'Thu gọn sơ đồ') : isEn ? 'Show diagram' : 'Mở sơ đồ'}</span>
            </button>
          </div>
        </div>

        {showLifecycle && (
          <div className="workflow-stepper">
            {stages.map((st) => (
              <div key={st.num} className="workflow-step-card">
                <div className="workflow-step-header">
                  <div className="workflow-step-number" style={{ background: st.bg }}>
                    {st.num}
                  </div>
                  <div className="workflow-step-title">{st.title}</div>
                </div>
                <span className="workflow-step-role" style={st.roleStyle}>
                  {st.role}
                </span>
                <p className="workflow-step-desc">{st.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approval / QA Inbox */}
      <div className="card" id="workflow-inbox-items-container" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-title)', marginBottom: 2 }}>
              {t('nav_workflow_inbox')}
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              {isEn
                ? 'Track and process tasks awaiting review, QA testing, or rework.'
                : 'Theo dõi và xử lý các công việc đang chờ xét duyệt, kiểm thử hoặc cần sửa lại.'}
            </p>
          </div>
        </div>

        <div className="table-tabs" style={{ marginBottom: 14 }}>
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
                  {(st === STAGES.DOING || st === STAGES.REWORK) && canUserTransitionTask(task, STAGES.IN_REVIEW, session, activeProject, isEn).allowed && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => transitionTaskStatus(task.id, STAGES.IN_REVIEW)}>
                      {t('btn_submit_review')}
                    </button>
                  )}
                  {(st === STAGES.IN_REVIEW || st === STAGES.TESTING) &&
                    canUserTransitionTask(task, st === STAGES.IN_REVIEW ? STAGES.TESTING : STAGES.DONE, session, activeProject, isEn).allowed && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm"
                        title={st === STAGES.IN_REVIEW ? t('btn_approve_review') : t('btn_qa_pass')}
                        aria-label={st === STAGES.IN_REVIEW ? t('btn_approve_review') : t('btn_qa_pass')}
                        style={{ background: '#16A34A', color: '#FFFFFF', border: 'none', minWidth: 34, fontWeight: 700 }}
                        onClick={() =>
                          transitionTaskStatus(
                            task.id,
                            st === STAGES.IN_REVIEW ? STAGES.TESTING : STAGES.DONE
                          )
                        }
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
