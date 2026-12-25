import React, { useMemo, useState } from 'react';
import { useApp, normalizeExternalUrl } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import {
  canManageProject,
  canUserTransitionTask,
  getInitials,
  getWorkflowStageLabel,
  isTaskAssignee,
  normalizeWorkflowStage,
  resolveAssigneeDisplay,
} from '../utils/workflow';

function getStageBadgeClass(stage) {
  switch (stage) {
    case 'TODO':
      return 'badge-status-todo';
    case 'DOING':
      return 'badge-status-in-progress';
    case 'IN_REVIEW':
      return 'badge-status-in-review';
    case 'TESTING':
      return 'badge-status-testing';
    case 'DONE':
      return 'badge-status-done';
    default:
      return 'badge-status-todo';
  }
}

export default function IssueQuickDrawer() {
  const {
    session,
    drawerTaskId,
    closeDrawer,
    tasks,
    projects,
    sprints,
    members = [],
    repositories,
    commits,
    pullRequests,
    transitionTaskStatus,
    toggleTaskChecklistItem,
    addTaskComment,
    deleteTask,
    openModal,
    navigate,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [commentText, setCommentText] = useState('');
  const [reviewNote, setReviewNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const task = useMemo(
    () => tasks.find((item) => String(item.id) === String(drawerTaskId)) || null,
    [tasks, drawerTaskId]
  );

  const project = useMemo(
    () => (task ? projects.find((p) => p.id === task.projectId) : null),
    [projects, task]
  );

  const sprint = useMemo(
    () => (task ? sprints.find((s) => s.id === task.sprintId) : null),
    [sprints, task]
  );

  const repo = useMemo(() => {
    if (!task) return null;
    return (
      repositories.find((r) => r.id === task.repoId) ||
      repositories.find((r) => r.projectId === task.projectId) ||
      null
    );
  }, [repositories, task]);

  const relatedCommits = useMemo(() => {
    if (!task) return [];
    const byTask = commits.filter((c) => c.taskId === task.id);
    if (byTask.length > 0) return byTask;
    return repo ? commits.filter((c) => c.repoId === repo.id).slice(0, 2) : [];
  }, [commits, task, repo]);

  const relatedPr = useMemo(() => {
    if (!task) return null;
    return pullRequests.find((pr) => pr.taskId === task.id) || null;
  }, [pullRequests, task]);

  if (!task) return null;

  const stage = normalizeWorkflowStage(task.status);
  const stageLabel = getWorkflowStageLabel(stage, isEn);
  const taskProject = projects.find((p) => p.id === task.projectId) || null;
  const canManage = canManageProject(taskProject, session);
  const canUpdateSource = canManage || isTaskAssignee(task, session);
  const nextTransitionTarget =
    stage === 'TODO'
      ? 'DOING'
      : stage === 'DOING'
        ? 'TESTING'
        : stage === 'IN_REVIEW' || stage === 'TESTING'
          ? 'DONE'
          : stage === 'DONE'
            ? 'DOING'
            : stage;
  const stageActionCheck = canUserTransitionTask(task, nextTransitionTarget, session, taskProject, isEn);

  const handleTransition = async (targetStage) => {
    setSubmitting(true);
    await transitionTaskStatus(task.id, targetStage, reviewNote);
    setReviewNote('');
    setSubmitting(false);
  };

  const handleSendComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addTaskComment(task.id, commentText);
    setCommentText('');
  };

  return (
    <>
      <div className="drawer-backdrop active" onClick={closeDrawer} />

      <aside id="issue-quick-drawer" className="issue-quick-drawer open" role="dialog" aria-label={task.title}>
        <div className="drawer-header">
          <div className="drawer-header-left">
            <span className={`issue-type-badge issue-type-${String(task.type || 'task').toLowerCase()}`}>
              {task.type || 'TASK'}
            </span>
            <span className="drawer-issue-key">{task.id}</span>
            <span className={`badge ${getStageBadgeClass(stage)}`}>{stageLabel}</span>
          </div>

          <div className="drawer-header-actions">
            {canManage && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                title={t('quick_edit')}
                onClick={() => openModal('edit-task', task)}
              >
                {t('edit')}
              </button>
            )}
            {canManage && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                title={t('delete')}
                disabled={submitting}
                onClick={async () => {
                  const ok = window.confirm(
                    isEn ? `Delete task ${task.id}?` : `Bạn có chắc muốn xóa công việc ${task.id}?`
                  );
                  if (!ok) return;
                  setSubmitting(true);
                  try {
                    await deleteTask(task.id);
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {t('delete')}
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              title={t('open_full_detail')}
              onClick={() => {
                closeDrawer();
                navigate('issue-detail', task.id);
              }}
            >
              {isEn ? 'Detail ↗' : 'Chi tiết ↗'}
            </button>
            <button
              type="button"
              className="drawer-close-btn"
              onClick={closeDrawer}
              aria-label={t('close')}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="drawer-body">
          <h3 className="drawer-issue-title">{task.title}</h3>

          {/* Contextual Workflow Step Box (Zero BPMN/Camunda jargon) */}
          {stage !== 'DONE' ? (
            <div
              className="workflow-review-box"
              style={{
                background:
                  stage === 'IN_REVIEW'
                    ? '#FFFBEB'
                    : stage === 'TESTING'
                      ? '#F0FDF4'
                      : '#EFF6FF',
                borderColor:
                  stage === 'IN_REVIEW'
                    ? '#F59E0B'
                    : stage === 'TESTING'
                      ? '#22C55E'
                      : '#93C5FD',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong style={{ fontSize: 12.5, color: 'var(--text-title)' }}>
                  {stage === 'TODO' && (isEn ? 'Step 1/4 · Ready to Start' : 'Bước 1/4 · Sẵn sàng thực hiện')}
                  {stage === 'DOING' && (isEn ? 'Step 2/4 · Work In Progress' : 'Bước 2/4 · Đang thực hiện')}
                  {stage === 'IN_REVIEW' && (isEn ? 'Step 3/4 · Review' : 'Bước 3/4 · Chờ duyệt')}
                  {stage === 'TESTING' && (isEn ? 'Step 3/4 · Testing & Verification' : 'Bước 3/4 · Kiểm thử')}
                </strong>
                <span className={`badge ${getStageBadgeClass(stage)}`}>{stageLabel}</span>
              </div>

              <p style={{ fontSize: 12, color: '#475569', marginBottom: 10 }}>
                {stage === 'TODO' &&
                  (isEn
                    ? 'Move this task into progress when you begin coding or implementation.'
                    : 'Chuyển sang trạng thái Đang thực hiện khi bạn bắt đầu triển khai công việc.')}
                {stage === 'DOING' &&
                  (isEn
                    ? 'When finished, move to Testing for verification or mark Done.'
                    : 'Sau khi làm xong, chuyển sang Kiểm thử để Chủ/Phó dự án kiểm tra hoặc đánh dấu Hoàn thành.')}
                {stage === 'IN_REVIEW' &&
                  (isEn
                    ? 'Review changes below, then approve to Done or return to In Progress.'
                    : 'Kiểm tra kết quả bên dưới, rồi duyệt sang Hoàn thành hoặc trả về Đang thực hiện.')}
                {stage === 'TESTING' &&
                  (isEn
                    ? 'Verify the work: approve to Done or return to In Progress if fixes are needed.'
                    : 'Kiểm tra kết quả: Đạt thì chuyển sang Hoàn thành (Done), chưa đạt thì kéo lại Đang thực hiện.')}
              </p>

              {(stage === 'IN_REVIEW' || stage === 'TESTING') && stageActionCheck.allowed && (
                <input
                  type="text"
                  className="form-control"
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder={isEn ? 'Review / test feedback note (optional)...' : 'Ghi chú duyệt / kiểm thử (không bắt buộc)...'}
                  style={{ marginBottom: 10, fontSize: 12, padding: '6px 10px' }}
                />
              )}

              {!stageActionCheck.allowed ? (
                <div
                  style={{
                    fontSize: 12,
                    color: '#9A3412',
                    background: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    borderRadius: 8,
                    padding: '8px 10px',
                    fontWeight: 500,
                  }}
                >
                  🔒 {stageActionCheck.reason}
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {stage === 'TODO' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={submitting}
                    onClick={() => handleTransition('DOING')}
                  >
                    ▶ {t('btn_start_task')}
                  </button>
                )}

                {stage === 'DOING' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={submitting}
                      onClick={() => handleTransition('TESTING')}
                    >
                      {isEn ? 'Move to Testing' : 'Chuyển Kiểm thử'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={submitting}
                      onClick={() => handleTransition('DONE')}
                      style={{ background: '#16A34A', color: '#FFFFFF', border: 'none' }}
                    >
                      ✓ {isEn ? 'Mark Done' : 'Hoàn thành (Done)'}
                    </button>
                  </>
                )}

                {stage === 'IN_REVIEW' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={submitting}
                      onClick={() => handleTransition('DONE')}
                      style={{ background: '#16A34A', color: '#FFFFFF', border: 'none' }}
                    >
                      ✓ {isEn ? 'Approve → Done' : 'Duyệt → Hoàn thành'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={submitting}
                      onClick={() => handleTransition('TESTING')}
                    >
                      {isEn ? 'Send to Testing' : 'Chuyển Kiểm thử'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={submitting}
                      onClick={() => handleTransition('DOING')}
                    >
                      ✕ {t('btn_reject_review')}
                    </button>
                  </>
                )}

                {stage === 'TESTING' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={submitting}
                      onClick={() => handleTransition('DONE')}
                      style={{ background: '#16A34A', color: '#FFFFFF', border: 'none' }}
                    >
                      ✓ {t('btn_qa_pass')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={submitting}
                      onClick={() => handleTransition('DOING')}
                    >
                      ✕ {t('btn_qa_fail')}
                    </button>
                  </>
                )}
                </div>
              )}
            </div>
          ) : (
            <div
              className="workflow-review-box"
              style={{ background: '#DCFCE7', borderColor: '#86EFAC' }}
            >
              <strong style={{ color: '#166534', fontSize: 13 }}>
                ✅ {isEn ? 'Completed (Done)' : 'Đã chuyển sang Hoàn thành (Done)'}
              </strong>
              {canManage && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={submitting}
                    onClick={() => handleTransition('DOING')}
                  >
                    ↩ {isEn ? 'Return to In Progress' : 'Chưa đạt · Kéo lại Đang thực hiện'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={submitting}
                    onClick={() => handleTransition('TESTING')}
                  >
                    {isEn ? 'Move to Testing' : 'Chuyển sang Kiểm thử'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Meta Info Grid */}
          <div className="drawer-meta-grid">
            <div className="drawer-meta-item">
              <div className="drawer-meta-label">{t('col_assignee')}</div>
              <div className="drawer-meta-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {(() => {
                  const displayAssignee = resolveAssigneeDisplay(task.assignee, members, projects, task.projectId);
                  return (
                    <>
                      <span
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          background: 'var(--color-royal)',
                          color: '#FFFFFF',
                          fontSize: 10,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(displayAssignee)}
                      </span>
                      <span>{displayAssignee}</span>
                    </>
                  );
                })()}
              </div>
            </div>

            <div className="drawer-meta-item">
              <div className="drawer-meta-label">{t('col_priority')}</div>
              <div className="drawer-meta-value">{task.priority || 'Medium'}</div>
            </div>

            <div className="drawer-meta-item">
              <div className="drawer-meta-label">SPRINT</div>
              <div className="drawer-meta-value">{sprint ? sprint.name : isEn ? 'No Sprint' : 'Chưa vào Sprint'}</div>
            </div>

            <div className="drawer-meta-item">
              <div className="drawer-meta-label">STORY POINTS</div>
              <div className="drawer-meta-value">{task.storyPoints || 3} SP</div>
            </div>

            <div className="drawer-meta-item">
              <div className="drawer-meta-label">{isEn ? 'DUE DATE' : 'HẠN HOÀN THÀNH'}</div>
              <div className="drawer-meta-value">{task.dueDate || '—'}</div>
            </div>

            <div className="drawer-meta-item">
              <div className="drawer-meta-label">{isEn ? 'PROJECT' : 'DỰ ÁN'}</div>
              <div className="drawer-meta-value">{project ? `${project.id} · ${project.name}` : task.projectId}</div>
            </div>
          </div>

          {/* Git Source & Code Review Panel */}
          <div
            className="drawer-section"
            style={{
              background: '#F8FAFC',
              border: '1px solid var(--border-color)',
              borderRadius: 10,
              padding: 12,
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div className="drawer-section-title" style={{ margin: 0 }}>
                {t('git_source_panel_title')}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {canUpdateSource && (
                  <button
                    type="button"
                    className="btn btn-subtle btn-sm"
                    onClick={() => openModal('edit-task', task)}
                  >
                    {isEn ? 'Edit Link' : 'Sửa link'}
                  </button>
                )}
                {repo && (
                  <button
                    type="button"
                    className="btn btn-subtle btn-sm"
                    onClick={() => {
                      closeDrawer();
                      navigate('repo-detail', repo.id);
                    }}
                  >
                    {repo.name} ↗
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12, marginBottom: 8 }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{t('git_branch')}</div>
                <code style={{ fontWeight: 600, color: 'var(--color-royal)' }}>
                  {task.branchName || '—'}
                </code>
              </div>

              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{t('git_pull_request')}</div>
                {task.prUrl ? (
                  <a
                    href={normalizeExternalUrl(task.prUrl)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontWeight: 600, color: 'var(--color-royal)', textDecoration: 'underline' }}
                  >
                    {relatedPr ? `#${relatedPr.number} · ${relatedPr.status}` : (isEn ? 'Open Link ↗' : 'Mở link ↗')}
                  </a>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>—</span>
                )}
              </div>
            </div>

            {relatedCommits.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 8 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  {t('git_recent_commits')} ({relatedCommits.length})
                </div>
                {relatedCommits.slice(0, 3).map((c) => (
                  <div key={c.sha} className="git-commit-item" style={{ padding: '4px 0', fontSize: 12 }}>
                    <code className="git-commit-hash" style={{ marginRight: 6 }}>{c.sha}</code>
                    <span style={{ color: 'var(--text-body)' }}>{c.message}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="drawer-section">
            <div className="drawer-section-title">{t('task_description')}</div>
            <div className="drawer-description-content">
              {task.description || (isEn ? 'No description provided yet.' : 'Chưa có mô tả chi tiết.')}
            </div>
          </div>

          {/* Acceptance Criteria Checklist */}
          {Array.isArray(task.acceptanceCriteria) && task.acceptanceCriteria.length > 0 && (
            <div className="drawer-section">
              <div className="drawer-section-title">{t('acceptance_criteria')}</div>
              <div className="drawer-ac-list">
                {task.acceptanceCriteria.map((ac) => (
                  <label
                    key={ac.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13,
                      padding: '4px 0',
                      cursor: 'pointer',
                      textDecoration: ac.done ? 'line-through' : 'none',
                      color: ac.done ? 'var(--text-muted)' : 'var(--text-body)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(ac.done)}
                      onChange={() => toggleTaskChecklistItem(task.id, ac.id)}
                    />
                    <span>{ac.text}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="drawer-section">
            <div className="drawer-section-title">
              {t('comments_title')} ({task.comments?.length || 0})
            </div>
            <div className="drawer-comments-list">
              {(task.comments || []).map((c, idx) => (
                <div key={`${c.author}-${idx}`} className="drawer-comment-item">
                  <div className="drawer-comment-meta">
                    <span className="drawer-comment-author">{c.author}</span>
                    <span className="drawer-comment-time">{c.time}</span>
                  </div>
                  <div className="drawer-comment-body">{c.text}</div>
                </div>
              ))}
            </div>

            <form className="drawer-comment-input-box" onSubmit={handleSendComment}>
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

        <div className="drawer-footer">
          {canUpdateSource && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => openModal('edit-task', task)}
            >
              {canManage ? t('quick_edit') : (isEn ? 'Update Source Link' : 'Cập nhật link nguồn')}
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              closeDrawer();
              navigate('issue-detail', task.id);
            }}
          >
            {t('open_full_detail')} →
          </button>
        </div>
      </aside>
    </>
  );
}
