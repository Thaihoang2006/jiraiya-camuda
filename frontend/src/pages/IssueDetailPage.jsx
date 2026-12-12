import React, { useMemo, useState } from 'react';
import { useApp, normalizeExternalUrl } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import {
  canManageProject,
  canUserTransitionTask,
  formatPriorityLabel,
  getWorkflowStageLabel,
  isTaskAssignee,
  normalizeWorkflowStage,
  resolveAssigneeDisplay,
  STAGES,
} from '../utils/workflow';

const STEP_LIST = [STAGES.TODO, STAGES.DOING, STAGES.IN_REVIEW, STAGES.TESTING, STAGES.DONE];

export default function IssueDetailPage() {
  const {
    session,
    route,
    tasks,
    projects,
    sprints,
    members,
    repositories,
    commits,
    transitionTaskStatus,
    toggleTaskChecklistItem,
    addTaskComment,
    deleteTask,
    openModal,
    navigate,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [commentText, setCommentText] = useState('');
  const [note, setNote] = useState('');

  const task = useMemo(
    () => tasks.find((item) => String(item.id) === String(route.param)) || tasks[0],
    [tasks, route.param]
  );

  if (!task) return null;

  const stage = normalizeWorkflowStage(task.status);
  const currentStepIndex = STEP_LIST.indexOf(stage);
  const project = projects.find((p) => p.id === task.projectId);
  const canManage = canManageProject(project, session);
  const canUpdateSource = canManage || isTaskAssignee(task, session);
  const sprint = sprints.find((s) => s.id === task.sprintId);
  const repo =
    repositories.find((r) => r.id === task.repoId) ||
    repositories.find((r) => r.projectId === task.projectId);
  const taskCommits = commits.filter((c) => c.taskId === task.id);

  return (
    <section className="view-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <button type="button" className="btn btn-subtle btn-sm" onClick={() => navigate('sprint-board')}>
          ← {t('nav_sprint_board')}
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          {canUpdateSource && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => openModal('edit-task', task)}>
              {canManage ? t('quick_edit') : (isEn ? 'Update Source Link' : 'Cập nhật link nguồn')}
            </button>
          )}
          {canManage && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={async () => {
                const ok = window.confirm(
                  isEn ? `Delete task ${task.id}?` : `Bạn có chắc muốn xóa công việc ${task.id}?`
                );
                if (!ok) return;
                const deleted = await deleteTask(task.id);
                if (deleted) navigate('issues');
              }}
            >
              {t('delete')}
            </button>
          )}
        </div>
      </div>

      {/* Sequential 5-Step Progress Indicator */}
      <div className="card" style={{ padding: 18, marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`issue-type-badge issue-type-${String(task.type || 'task').toLowerCase()}`}>
              {task.type}
            </span>
            <span className="issue-key">{task.id}</span>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-title)', margin: 0 }}>
              {task.title}
            </h1>
          </div>
          <span className="badge badge-blue">{getWorkflowStageLabel(stage, isEn)}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {STEP_LIST.map((step, idx) => {
            const reached = idx <= currentStepIndex;
            const current = idx === currentStepIndex;
            return (
              <div
                key={step}
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  textAlign: 'center',
                  fontSize: 12,
                  fontWeight: current ? 700 : 600,
                  border: current ? '1.5px solid var(--color-royal)' : '1px solid var(--border-color)',
                  background: reached ? 'var(--color-cream)' : '#F8FAFC',
                  color: reached ? 'var(--color-royal)' : 'var(--text-muted)',
                }}
              >
                {idx + 1}. {getWorkflowStageLabel(step, isEn)}
              </div>
            );
          })}
        </div>
      </div>

      <div className="issue-detail-container">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{t('task_description')}</h3>
            <p style={{ fontSize: 14, color: 'var(--text-body)', lineHeight: 1.6 }}>
              {task.description || (isEn ? 'No description provided.' : 'Chưa có mô tả.')}
            </p>
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>{t('git_source_panel_title')}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>{isEn ? 'Resource' : 'Tài nguyên'}</div>
                <strong>{repo ? repo.name : '—'}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>{t('git_branch')}</div>
                <code>{task.branchName || '—'}</code>
              </div>
              {task.prUrl && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>{t('git_pull_request')}</div>
                  <a
                    href={normalizeExternalUrl(task.prUrl)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontWeight: 600, color: 'var(--color-royal)', textDecoration: 'underline', wordBreak: 'break-all' }}
                  >
                    {task.prUrl} ↗
                  </a>
                </div>
              )}
            </div>
            {taskCommits.length > 0 && (
              <div style={{ marginTop: 12 }}>
                {taskCommits.map((c) => (
                  <div key={c.sha} className="git-commit-item">
                    <code className="git-commit-hash" style={{ marginRight: 8 }}>{c.sha}</code>
                    <span>{c.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>{t('acceptance_criteria')}</h3>
            {(task.acceptanceCriteria || []).map((ac) => (
              <label key={ac.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(ac.done)}
                  onChange={() => toggleTaskChecklistItem(task.id, ac.id)}
                />
                <span style={{ textDecoration: ac.done ? 'line-through' : 'none' }}>{ac.text}</span>
              </label>
            ))}
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>
              {t('comments_title')} ({task.comments?.length || 0})
            </h3>
            {(task.comments || []).map((c, idx) => (
              <div key={idx} className="drawer-comment-item">
                <div className="drawer-comment-meta">
                  <span className="drawer-comment-author">{c.author}</span>
                  <span className="drawer-comment-time">{c.time}</span>
                </div>
                <div className="drawer-comment-body">{c.text}</div>
              </div>
            ))}
            <form
              className="drawer-comment-input-box"
              onSubmit={(e) => {
                e.preventDefault();
                if (!commentText.trim()) return;
                addTaskComment(task.id, commentText);
                setCommentText('');
              }}
            >
              <input
                type="text"
                className="form-control"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={t('write_comment_placeholder')}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                {t('send_comment')}
              </button>
            </form>
          </div>
        </div>

        <aside className="issue-detail-sidebar">
          <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 14.5, fontWeight: 700 }}>{isEn ? 'Workflow Action' : 'Chuyển bước tiếp theo'}</h3>

            {(stage === STAGES.IN_REVIEW || stage === STAGES.TESTING) && (
              <input
                type="text"
                className="form-control"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={isEn ? 'Feedback note...' : 'Ghi chú phản hồi...'}
              />
            )}

            {stage === STAGES.TODO && (
              canUserTransitionTask(task, STAGES.DOING, session, project, isEn).allowed ? (
                <button type="button" className="btn btn-primary" onClick={() => transitionTaskStatus(task.id, STAGES.DOING)}>
                  ▶ {t('btn_start_task')}
                </button>
              ) : (
                <span className="badge badge-gray" style={{ whiteSpace: 'normal', textAlign: 'left', padding: '6px 10px' }}>
                  {isEn ? `Assignee only (${task.assignee || '—'})` : `Chỉ người thực hiện (${task.assignee || '—'})`}
                </span>
              )
            )}
            {stage === STAGES.DOING && (
              canUserTransitionTask(task, STAGES.IN_REVIEW, session, project, isEn).allowed ? (
                <button type="button" className="btn btn-primary" onClick={() => transitionTaskStatus(task.id, STAGES.IN_REVIEW)}>
                  {t('btn_submit_review')}
                </button>
              ) : (
                <span className="badge badge-gray" style={{ whiteSpace: 'normal', textAlign: 'left', padding: '6px 10px' }}>
                  {isEn ? `Assignee only (${task.assignee || '—'})` : `Chỉ người thực hiện (${task.assignee || '—'})`}
                </span>
              )
            )}
            {stage === STAGES.IN_REVIEW && (
              canUserTransitionTask(task, STAGES.TESTING, session, project, isEn).allowed ? (
                <>
                  <button
                    type="button"
                    className="btn"
                    style={{ background: '#16A34A', color: '#FFFFFF', border: 'none' }}
                    onClick={() => transitionTaskStatus(task.id, STAGES.TESTING, note)}
                  >
                    ✓ {t('btn_approve_review')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => transitionTaskStatus(task.id, STAGES.DOING, note)}
                  >
                    ✕ {t('btn_reject_review')}
                  </button>
                </>
              ) : (
                <span className="badge badge-gray" style={{ whiteSpace: 'normal', textAlign: 'left', padding: '6px 10px' }}>
                  {isEn ? 'Leader / Assigner review only' : 'Chỉ chủ dự án / người giao việc duyệt'}
                </span>
              )
            )}
            {stage === STAGES.TESTING && (
              canUserTransitionTask(task, STAGES.DONE, session, project, isEn).allowed ? (
                <>
                  <button
                    type="button"
                    className="btn"
                    style={{ background: '#16A34A', color: '#FFFFFF', border: 'none' }}
                    onClick={() => transitionTaskStatus(task.id, STAGES.DONE, note)}
                  >
                    ✓ {t('btn_qa_pass')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => transitionTaskStatus(task.id, STAGES.DOING, note)}
                  >
                    ✕ {t('btn_qa_fail')}
                  </button>
                </>
              ) : (
                <span className="badge badge-gray" style={{ whiteSpace: 'normal', textAlign: 'left', padding: '6px 10px' }}>
                  {isEn ? 'Leader / Assigner QA only' : 'Chỉ chủ dự án / người giao việc nghiệm thu'}
                </span>
              )
            )}
            {stage === STAGES.DONE && (
              <span className="badge badge-green">✓ {getWorkflowStageLabel(STAGES.DONE, isEn)}</span>
            )}

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)' }} />
            <div style={{ fontSize: 13 }}>
              <div style={{ marginBottom: 8 }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('col_assignee')}:</span>{' '}
                <strong>{resolveAssigneeDisplay(task.assignee, members, projects, task.projectId)}</strong>
              </div>
              <div style={{ marginBottom: 8 }}>
                <span style={{ color: 'var(--text-muted)' }}>{t('col_priority')}:</span>{' '}
                <strong>{formatPriorityLabel(task.priority, isEn)}</strong>
              </div>
              <div style={{ marginBottom: 8 }}>
                <span style={{ color: 'var(--text-muted)' }}>Sprint:</span> <strong>{sprint?.name || (isEn ? 'Backlog' : 'Công việc')}</strong>
              </div>
              <div style={{ marginBottom: 8 }}>
                <span style={{ color: 'var(--text-muted)' }}>Story Points:</span> <strong>{task.storyPoints} SP</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>{isEn ? 'Project' : 'Dự án'}:</span>{' '}
                <strong>{project?.name}</strong>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
