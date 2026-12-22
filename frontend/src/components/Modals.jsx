import React, { useMemo, useState } from 'react';
import { useApp, isValidExternalUrl, normalizeExternalUrl } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject, getLocalIsoDate, isProjectLeaderOwner, normalizeProjectNameKey } from '../utils/workflow';

export default function Modals() {
  const {
    session,
    route,
    activeModal,
    closeModal,
    projects,
    courses,
    sprints,
    epics,
    tasks,
    repositories,
    members,
    selectedProjectId,
    selectedSprintId,
    navigate,
    openDrawer,
    addTask,
    updateTask,
    deleteTask,
    addProject,
    updateProject,
    addProjectMember,
    addCourse,
    addSprint,
    completeSprint,
    addEpic,
    addInitiative,
    updateInitiative,
    addRepository,
    updateRepository,
    showToast,
  } = useApp();
  const { isEn, t } = useLanguage();

  if (!activeModal) return null;

  const { type, payload } = activeModal;

  if (type === 'global-search') {
    return (
      <GlobalSearchModal
        initialQuery={payload?.initialQuery || ''}
        selectedProjectId={selectedProjectId}
        onClose={closeModal}
        tasks={tasks}
        projects={projects}
        repositories={repositories}
        openDrawer={openDrawer}
        navigate={navigate}
        t={t}
        isEn={isEn}
      />
    );
  }

  if (type === 'create-task' || type === 'edit-task') {
    const contextProjectId =
      route?.tab === 'project-detail' && route?.param ? route.param : selectedProjectId;
    return (
      <TaskFormModal
        mode={type}
        initialTask={payload}
        session={session}
        onClose={closeModal}
        projects={projects}
        sprints={sprints}
        epics={epics}
        members={members}
        repositories={repositories}
        selectedProjectId={contextProjectId}
        selectedSprintId={selectedSprintId}
        showToast={showToast}
        onSubmit={async (formData) => {
          if (type === 'edit-task' && payload) {
            await updateTask(payload.id, formData);
          } else {
            await addTask(formData);
          }
          closeModal();
        }}
        onDelete={
          type === 'edit-task' && payload
            ? async (taskId) => {
                const ok = await deleteTask(taskId);
                if (ok) closeModal();
              }
            : undefined
        }
        t={t}
        isEn={isEn}
      />
    );
  }

  if (type === 'create-project' || type === 'edit-project') {
    return (
      <ProjectFormModal
        mode={type}
        initialProject={payload}
        projects={projects}
        session={session}
        courses={courses}
        onClose={closeModal}
        showToast={showToast}
        onSubmit={async (formData) => {
          if (type === 'edit-project' && payload) {
            await updateProject(payload.id, formData);
          } else {
            await addProject(formData);
          }
          closeModal();
        }}
        t={t}
        isEn={isEn}
      />
    );
  }

  if (type === 'create-course') {
    return <CourseFormModal onClose={closeModal} onSubmit={addCourse} showToast={showToast} isEn={isEn} t={t} />;
  }

  if (type === 'add-member') {
    return (
      <AddMemberModal
        projectId={payload?.projectId || selectedProjectId}
        projects={projects}
        session={session}
        onClose={closeModal}
        onSubmit={async (targetProjectId, formData) => {
          await addProjectMember(targetProjectId, formData);
          closeModal();
        }}
        isEn={isEn}
        t={t}
      />
    );
  }

  if (type === 'create-sprint') {
    return (
      <SprintFormModal
        projects={projects}
        selectedProjectId={selectedProjectId}
        onClose={closeModal}
        onSubmit={addSprint}
        showToast={showToast}
        isEn={isEn}
        t={t}
      />
    );
  }

  if (type === 'complete-sprint' && payload) {
    return (
      <CompleteSprintModal
        sprint={payload}
        sprints={sprints}
        tasks={tasks}
        onClose={closeModal}
        onConfirm={(moveTo) => {
          completeSprint(payload.id, moveTo);
          closeModal();
        }}
        isEn={isEn}
      />
    );
  }

  if (type === 'create-epic') {
    return (
      <EpicFormModal
        projects={projects}
        selectedProjectId={selectedProjectId}
        onClose={closeModal}
        onSubmit={addEpic}
        showToast={showToast}
        isEn={isEn}
        t={t}
      />
    );
  }

  if (type === 'create-initiative' || type === 'edit-initiative') {
    const isEditInit = type === 'edit-initiative';
    return (
      <InitiativeFormModal
        initialInitiative={isEditInit ? payload : null}
        projects={projects}
        selectedProjectId={payload?.projectId || selectedProjectId}
        onClose={closeModal}
        onSubmit={(form) => {
          if (isEditInit && payload?.id) {
            updateInitiative(payload.id, form);
          } else {
            addInitiative(form);
          }
        }}
        showToast={showToast}
        isEn={isEn}
        t={t}
      />
    );
  }

  if (type === 'link-repo' || type === 'edit-repo') {
    const isEditRepo = type === 'edit-repo';
    return (
      <RepoFormModal
        projects={projects}
        selectedProjectId={payload?.projectId || selectedProjectId}
        initialRepo={isEditRepo ? payload : null}
        onClose={closeModal}
        showToast={showToast}
        onSubmit={(form) => {
          if (isEditRepo && payload?.id) {
            updateRepository(payload.id, form);
          } else {
            addRepository(form);
          }
        }}
        isEn={isEn}
        t={t}
      />
    );
  }

  return null;
}

function GlobalSearchModal({
  initialQuery = '',
  selectedProjectId,
  onClose,
  tasks,
  projects,
  repositories,
  openDrawer,
  navigate,
  t,
  isEn,
}) {
  const [query, setQuery] = useState(initialQuery);
  const [searchTab, setSearchTab] = useState('tasks'); // 'tasks' | 'projects' | 'repos'

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const scopedTasks = selectedProjectId
      ? tasks.filter((item) => item.projectId === selectedProjectId)
      : tasks;
    const matchedTasks = scopedTasks
      .filter(
        (item) =>
          !q ||
          item.id.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          (item.assignee || '').toLowerCase().includes(q)
      )
      .slice(0, 8);
    const matchedProjects = projects
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          String(p.courseCode || '').toLowerCase().includes(q) ||
          String(p.courseName || '').toLowerCase().includes(q)
      )
      .slice(0, 6);
    const scopedRepos = selectedProjectId
      ? repositories.filter((r) => r.projectId === selectedProjectId)
      : repositories;
    const matchedRepos = scopedRepos
      .filter((r) => !q || r.name.toLowerCase().includes(q))
      .slice(0, 6);
    return { matchedTasks, matchedProjects, matchedRepos };
  }, [query, tasks, projects, repositories, selectedProjectId]);

  const activeItems =
    searchTab === 'tasks'
      ? results.matchedTasks
      : searchTab === 'projects'
        ? results.matchedProjects
        : results.matchedRepos;

  return (
    <div className="global-search-modal-backdrop active" onClick={onClose}>
      <div className="global-search-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: 10, alignItems: 'center' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ color: 'var(--text-muted)' }}>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              searchTab === 'tasks'
                ? isEn
                  ? 'Search tasks in current project...'
                  : 'Tìm công việc trong dự án hiện tại...'
                : searchTab === 'projects'
                  ? isEn
                    ? 'Search projects...'
                    : 'Tìm dự án...'
                  : isEn
                    ? 'Search resources...'
                    : 'Tìm tài nguyên...'
            }
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 14 }}
          />
          <button type="button" className="btn btn-subtle btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="table-tabs" style={{ padding: '8px 14px 0', marginBottom: 0, borderBottom: '1px solid var(--border-color)' }}>
          <button
            type="button"
            className={`tab-btn ${searchTab === 'tasks' ? 'active' : ''}`}
            onClick={() => setSearchTab('tasks')}
          >
            {isEn ? 'Tasks' : 'Công việc'} ({results.matchedTasks.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${searchTab === 'projects' ? 'active' : ''}`}
            onClick={() => setSearchTab('projects')}
          >
            {isEn ? 'Projects' : 'Dự án'} ({results.matchedProjects.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${searchTab === 'repos' ? 'active' : ''}`}
            onClick={() => setSearchTab('repos')}
          >
            {isEn ? 'Resources' : 'Tài nguyên'} ({results.matchedRepos.length})
          </button>
        </div>

        <div style={{ maxHeight: 380, overflowY: 'auto', padding: 10 }}>
          {searchTab === 'tasks' &&
            results.matchedTasks.map((task) => (
              <div
                key={task.id}
                className="search-result-item"
                onClick={() => {
                  onClose();
                  openDrawer(task.id);
                }}
              >
                <span className="issue-key">{task.id}</span>
                <div style={{ flex: 1 }}>
                  <div className="search-result-title">{task.title}</div>
                  <div className="search-result-meta">
                    {task.assignee} · {task.status}
                  </div>
                </div>
              </div>
            ))}

          {searchTab === 'projects' &&
            results.matchedProjects.map((proj) => (
              <div
                key={proj.id}
                className="search-result-item"
                onClick={() => {
                  onClose();
                  navigate('project-detail', proj.id);
                }}
              >
                <span className="badge badge-gray" style={{ fontSize: 10.5 }}>PRJ</span>
                <div style={{ flex: 1 }}>
                  <div className="search-result-title">{proj.name}</div>
                  <div className="search-result-meta">
                    {proj.courseCode} · {proj.courseName}
                  </div>
                </div>
              </div>
            ))}

          {searchTab === 'repos' &&
            results.matchedRepos.map((repo) => (
              <div
                key={repo.id}
                className="search-result-item"
                onClick={() => {
                  onClose();
                  navigate('repo-detail', repo.id);
                }}
              >
                <span className="badge badge-blue" style={{ fontSize: 10.5 }}>LINK</span>
                <div style={{ flex: 1 }}>
                  <div className="search-result-title">{repo.name}</div>
                  <div className="search-result-meta">{repo.provider}</div>
                </div>
              </div>
            ))}

          {activeItems.length === 0 && (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              {isEn ? 'No matching items found.' : 'Không tìm thấy kết quả phù hợp.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TaskFormModal({
  mode,
  initialTask,
  session,
  onClose,
  projects,
  sprints,
  epics,
  members,
  repositories,
  selectedProjectId,
  selectedSprintId,
  showToast,
  onSubmit,
  onDelete,
  t,
  isEn,
}) {
  const defaultProjectId =
    initialTask?.projectId ||
    (projects.some((p) => p.id === selectedProjectId) ? selectedProjectId : projects[0]?.id || '');

  const getActiveMembersForProject = (projId) => {
    const targetProj = projects.find((p) => p.id === projId);
    const list =
      Array.isArray(targetProj?.members) && targetProj.members.length > 0
        ? targetProj.members
        : members;
    const active = list.filter((m) => String(m.status || 'ACTIVE').toUpperCase() !== 'PENDING');
    const pendingCount = list.length - active.length;
    return { active, pendingCount };
  };

  const initialMemberInfo = getActiveMembersForProject(defaultProjectId);

  const todayIso = getLocalIsoDate(0);
  const defaultDueIso = getLocalIsoDate(14);
  const initialSprintCandidate = initialTask?.sprintId ?? selectedSprintId ?? '';
  const validInitialSprintId = sprints.some(
    (s) => s.projectId === defaultProjectId && s.id === initialSprintCandidate
  )
    ? initialSprintCandidate
    : '';
  const [form, setForm] = useState({
    projectId: defaultProjectId,
    title: initialTask?.title || '',
    type: initialTask?.type || 'TASK',
    priority: initialTask?.priority || 'Medium',
    storyPoints: initialTask?.storyPoints || 3,
    assignee: initialTask?.assignee || initialMemberInfo.active[0]?.email || initialMemberInfo.active[0]?.name || '',
    sprintId: validInitialSprintId,
    epicId: initialTask?.epicId || '',
    dueDate: initialTask?.dueDate || defaultDueIso,
    repoId: initialTask?.repoId || '',
    branchName: initialTask?.branchName || '',
    prUrl: initialTask?.prUrl || '',
    description: initialTask?.description || '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { active: activeAssignees, pendingCount: pendingAssigneeCount } = getActiveMembersForProject(form.projectId);
  const projectSprints = sprints.filter((s) => s.projectId === form.projectId);
  const projectEpics = epics.filter((e) => e.projectId === form.projectId);
  const projectRepos = repositories.filter((r) => r.projectId === form.projectId);

  const selectedProj = projects.find((p) => p.id === form.projectId) || null;
  const canManageSelectedProj = canManageProject(selectedProj, session);
  const isMemberLinkOnlyMode = mode === 'edit-task' && Boolean(selectedProj) && !canManageSelectedProj;
  const hasValidProject = Boolean(form.projectId) && Boolean(selectedProj);
  const canSubmitTask = hasValidProject && (mode === 'edit-task' || canManageSelectedProj);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFormError('');
    if (!hasValidProject) {
      const msg =
        projects.length === 0
          ? isEn
            ? 'You need to create or join a project before creating a task.'
            : 'Bạn cần tạo hoặc tham gia dự án trước khi tạo công việc.'
          : isEn
            ? 'Please select a project for this task.'
            : 'Vui lòng chọn dự án cho công việc này.';
      setFormError(msg);
      showToast?.(msg, 'error');
      return;
    }
    if (mode === 'create-task' && !canManageSelectedProj) {
      const msg = isEn
        ? 'Only Project Owner or Deputy Lead can create new tasks.'
        : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền tạo công việc mới.';
      setFormError(msg);
      showToast?.(msg, 'error');
      return;
    }
    if (!isMemberLinkOnlyMode && !form.title.trim()) {
      const msg = isEn
        ? 'Issue title cannot be empty or whitespace only.'
        : 'Tiêu đề công việc không được để trống hoặc chỉ chứa khoảng trắng.';
      setFormError(msg);
      showToast?.(msg, 'error');
      return;
    }
    if (!isMemberLinkOnlyMode && form.dueDate && form.dueDate < todayIso) {
      const msg = isEn
        ? `Due date cannot be earlier than today (${todayIso}).`
        : `Hạn hoàn thành không được trước ngày hôm nay (${todayIso}).`;
      setFormError(msg);
      showToast?.(msg, 'error');
      return;
    }
    if (form.prUrl && form.prUrl.trim() && !isValidExternalUrl(form.prUrl)) {
      const msg = isEn
        ? 'Please enter a complete, valid source URL (e.g. https://github.com/...).'
        : 'Vui lòng nhập đường dẫn link nguồn hoàn chỉnh hợp lệ (VD: https://github.com/...).';
      setFormError(msg);
      showToast?.(msg, 'error');
      return;
    }
    setSubmitting(true);
    try {
      if (isMemberLinkOnlyMode) {
        await onSubmit({
          repoId: form.repoId,
          branchName: form.branchName.trim(),
          prUrl: form.prUrl.trim(),
        });
      } else {
        await onSubmit({ ...form, title: form.title.trim() });
      }
    } catch (err) {
      setFormError(err?.message || (isEn ? 'Could not save task.' : 'Không thể lưu công việc.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" role="dialog" aria-modal="true" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {isMemberLinkOnlyMode
              ? isEn
                ? `Update Source Link · ${initialTask?.id}`
                : `Cập nhật link nguồn · ${initialTask?.id}`
              : mode === 'edit-task'
                ? `${t('quick_edit')} · ${initialTask?.id}`
                : t('modal_create_task_title')}
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
            {projects.length === 0 && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {isEn
                  ? 'You have no projects yet. Please create or join a project first before saving a task.'
                  : 'Bạn chưa có dự án nào. Cần tạo hoặc tham gia một dự án trước khi lưu công việc.'}
              </div>
            )}
            {mode === 'create-task' && hasValidProject && !canManageSelectedProj && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {isEn
                  ? 'You are a Member in this project. Only Project Owner or Deputy Lead can create tasks.'
                  : 'Bạn đang là Thành viên trong dự án này. Chỉ Chủ dự án hoặc Phó dự án mới được tạo công việc.'}
              </div>
            )}
            {isMemberLinkOnlyMode && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: 'rgba(37,99,235,0.07)',
                  border: '1px solid rgba(37,99,235,0.22)',
                  color: 'var(--color-royal)',
                  fontSize: 12.5,
                  fontWeight: 500,
                }}
              >
                {isEn
                  ? 'Member permission: you can update the linked resource, branch/reference, and source URL for your assigned task.'
                  : 'Quyền Thành viên: bạn chỉ được cập nhật tài nguyên, nhánh/mục tham chiếu và link nguồn cho công việc được giao.'}
              </div>
            )}
            {formError && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {formError}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <label className="form-label">{isEn ? 'Project' : 'Dự án'} *</label>
                <select
                  className="form-control"
                  value={form.projectId}
                  disabled={isMemberLinkOnlyMode}
                  onChange={(e) => {
                    const nextPid = e.target.value;
                    const nextInfo = getActiveMembersForProject(nextPid);
                    setFormError('');
                    setForm({
                      ...form,
                      projectId: nextPid,
                      sprintId: '',
                      epicId: '',
                      assignee: nextInfo.active[0]?.email || nextInfo.active[0]?.name || '',
                    });
                  }}
                >
                  <option value="">{isEn ? '-- Select a project --' : '-- Chọn dự án --'}</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} · {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ minWidth: 0 }}>
                <label className="form-label">{t('col_type')}</label>
                <select
                  className="form-control"
                  value={form.type}
                  disabled={isMemberLinkOnlyMode}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="STORY">STORY</option>
                  <option value="TASK">TASK</option>
                  <option value="BUG">BUG</option>
                  <option value="SUBTASK">SUBTASK</option>
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">{t('col_title')} *</label>
              <input
                type="text"
                required
                disabled={isMemberLinkOnlyMode}
                className="form-control"
                value={form.title}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, title: e.target.value });
                }}
                placeholder={isEn ? 'Enter issue summary...' : 'Nhập tiêu đề công việc...'}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>
                <label className="form-label">{t('col_priority')}</label>
                <select
                  className="form-control"
                  value={form.priority}
                  disabled={isMemberLinkOnlyMode}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="Critical">{isEn ? 'Critical' : 'Khẩn cấp'}</option>
                  <option value="High">{isEn ? 'High' : 'Cao'}</option>
                  <option value="Medium">{isEn ? 'Medium' : 'Trung bình'}</option>
                  <option value="Low">{isEn ? 'Low' : 'Thấp'}</option>
                </select>
              </div>
              <div>
                <label className="form-label">{t('col_points')}</label>
                <input
                  type="number"
                  min={1}
                  max={21}
                  disabled={isMemberLinkOnlyMode}
                  className="form-control"
                  value={form.storyPoints}
                  onChange={(e) => setForm({ ...form, storyPoints: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="form-label">{isEn ? 'Due Date' : 'Hạn'}</label>
                <input
                  type="date"
                  min={todayIso}
                  disabled={isMemberLinkOnlyMode}
                  className="form-control"
                  value={form.dueDate}
                  onChange={(e) => {
                    setFormError('');
                    setForm({ ...form, dueDate: e.target.value });
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <label className="form-label">{t('col_assignee')}</label>
                <select
                  className="form-control"
                  value={form.assignee}
                  disabled={isMemberLinkOnlyMode}
                  onChange={(e) => {
                    setFormError('');
                    setForm({ ...form, assignee: e.target.value });
                  }}
                >
                  {activeAssignees.map((m) => {
                    const val = m.email || m.name;
                    const label = m.email && m.email !== m.name ? `${m.name} (${m.email})` : m.name;
                    return (
                      <option key={m.id} value={val}>
                        {label}
                      </option>
                    );
                  })}
                </select>
                {pendingAssigneeCount > 0 && (
                  <small style={{ color: 'var(--text-muted)', fontSize: 11, display: 'block', marginTop: 4 }}>
                    {isEn
                      ? `Hiding ${pendingAssigneeCount} pending member(s) who haven't accepted yet.`
                      : `Ẩn ${pendingAssigneeCount} thành viên chưa đồng ý tham gia.`}
                  </small>
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <label className="form-label">Sprint</label>
                <select
                  className="form-control"
                  value={form.sprintId}
                  disabled={isMemberLinkOnlyMode}
                  onChange={(e) => setForm({ ...form, sprintId: e.target.value })}
                >
                  <option value="">{isEn ? 'No Sprint' : 'Chưa vào Sprint'}</option>
                  {projectSprints.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="form-label">{t('git_branch')}</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.branchName}
                  onChange={(e) => setForm({ ...form, branchName: e.target.value })}
                  placeholder={isEn ? 'e.g. Design, Report, Draft' : 'VD: Thiết kế, Báo cáo, Nội dung'}
                />
              </div>
              <div>
                <label className="form-label">{isEn ? 'Linked Resource' : 'Tài nguyên liên kết'}</label>
                <select
                  className="form-control"
                  value={form.repoId}
                  onChange={(e) => setForm({ ...form, repoId: e.target.value })}
                >
                  <option value="">{isEn ? 'Default project resource' : 'Tài nguyên mặc định dự án'}</option>
                  {projectRepos.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">{t('git_pull_request')} URL</label>
              <input
                type="text"
                className="form-control"
                value={form.prUrl}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, prUrl: e.target.value });
                }}
                placeholder="https://github.com/... hoặc https://drive.google.com/..."
              />
            </div>

            <div>
              <label className="form-label">{t('task_description')}</label>
              <textarea
                rows={3}
                disabled={isMemberLinkOnlyMode}
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            {mode === 'edit-task' && canManageSelectedProj && onDelete && (
              <button
                type="button"
                className="btn btn-danger"
                style={{ marginRight: 'auto' }}
                disabled={submitting}
                onClick={async () => {
                  const ok = window.confirm(
                    isEn ? `Delete task ${initialTask?.id}?` : `Bạn có chắc muốn xóa công việc ${initialTask?.id}?`
                  );
                  if (!ok) return;
                  setSubmitting(true);
                  try {
                    await onDelete(initialTask.id);
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {t('delete')}
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!canSubmitTask || submitting}
              title={!canSubmitTask ? (isEn ? 'Requires Owner or Deputy permission' : 'Cần quyền Chủ/Phó dự án') : undefined}
            >
              {submitting
                ? isEn
                  ? 'Saving...'
                  : 'Đang lưu...'
                : mode === 'edit-task'
                  ? t('save')
                  : isEn
                    ? 'Create Task'
                    : 'Tạo công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ProjectFormModal({ mode, initialProject, projects = [], session, courses, onClose, showToast, onSubmit, t, isEn }) {
  const [form, setForm] = useState({
    name: initialProject?.name || '',
    courseCode: initialProject?.courseCode || '',
    courseName: initialProject?.courseName || '',
    leaderName: initialProject?.leaderName || session?.name || session?.email || '',
    memberCount: initialProject?.memberCount || 1,
    status: initialProject?.status || 'IN_PROGRESS',
    myRole: 'LEADER',
    description: initialProject?.description || '',
    inviteMembersText: '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCourseChange = (code) => {
    const matched = courses.find((c) => c.code === code);
    setForm({
      ...form,
      courseCode: code,
      courseName: matched ? matched.name : '',
    });
  };

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" role="dialog" aria-modal="true" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {mode === 'edit-project'
              ? isEn
                ? 'Edit Project'
                : 'Chỉnh sửa dự án'
              : t('modal_create_project_title')}
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <form
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            if (submitting) return;
            setFormError('');
            if (!form.name.trim()) {
              const msg = isEn
                ? 'Project name cannot be empty or whitespace only.'
                : 'Tên dự án không được để trống hoặc chỉ chứa khoảng trắng.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            const cleanName = form.name.trim();
            const normalizedCandidate = normalizeProjectNameKey(cleanName);
            const hasDuplicate = projects.some(
              (p) =>
                p.id !== initialProject?.id &&
                normalizeProjectNameKey(p.name) === normalizedCandidate
            );
            if (hasDuplicate) {
              const msg = isEn
                ? `Project name "${cleanName}" already exists. Please choose another name.`
                : `Tên dự án "${cleanName}" đã tồn tại! Vui lòng đặt tên khác.`;
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            const selfEmail = String(session?.email || '').toLowerCase();
            const initialMembers = String(form.inviteMembersText || '')
              .split(',')
              .map((s) => s.trim())
              .filter((s) => s && s.toLowerCase() !== selfEmail)
              .map((username) => ({
                username,
                fullName: username,
                roleInGroup: 'MEMBER',
              }));
            setSubmitting(true);
            try {
              await onSubmit({
                ...form,
                name: form.name.trim(),
                leaderName: session?.name || session?.email || form.leaderName,
                myRole: 'LEADER',
                memberCount: initialProject?.memberCount || 1,
                initialMembers,
              });
            } catch (err) {
              setFormError(err?.message || (isEn ? 'Could not save project.' : 'Không thể lưu dự án.'));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
            {formError && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {formError}
              </div>
            )}
            <div>
              <label className="form-label">{isEn ? 'Project Name' : 'Tên dự án'} *</label>
              <input
                type="text"
                required
                className="form-control"
                value={form.name}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, name: e.target.value });
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
              <div>
                <label className="form-label">{isEn ? 'Project Code' : 'Mã dự án'}</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder={isEn ? 'e.g. MKT01' : 'VD: MKT01'}
                  value={form.courseCode}
                  onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">{isEn ? 'Category / Industry' : 'Lĩnh vực / Danh mục'}</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder={isEn ? 'e.g. Marketing, Design, IT, Sales...' : 'VD: Marketing, Thiết kế, Phần mềm, Vận hành...'}
                  value={form.courseName}
                  onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                />
              </div>
            </div>

            {mode === 'create-project' && (
              <div>
                <label className="form-label">
                  {isEn ? 'Invite Members (Optional)' : 'Thêm thành viên ban đầu (Tùy chọn)'}
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={form.inviteMembersText}
                  onChange={(e) => setForm({ ...form, inviteMembersText: e.target.value })}
                  placeholder={
                    isEn
                      ? 'Emails or usernames separated by commas, e.g. member1@gmail.com, tester2'
                      : 'Email hoặc tài khoản, cách nhau bởi dấu phẩy (VD: member1@gmail.com, tester2)'
                  }
                />
              </div>
            )}

            <div>
              <label className="form-label">{isEn ? 'Project Description' : 'Mô tả dự án'}</label>
              <textarea
                rows={3}
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? isEn
                  ? 'Saving...'
                  : 'Đang lưu...'
                : mode === 'edit-project'
                  ? t('save')
                  : isEn
                    ? 'Create Project'
                    : 'Tạo dự án'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CourseFormModal({ onClose, onSubmit, showToast, isEn, t }) {
  const [form, setForm] = useState({
    code: '',
    name: '',
    instructor: '',
    semester: 'HK1 2026-2027',
    credits: 3,
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEn ? 'Add Academic Course' : 'Thêm môn học mới'}</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFormError('');
            if (!form.code.trim() || !form.name.trim()) {
              const msg = isEn
                ? 'Course code and name cannot be empty or whitespace only.'
                : 'Mã và tên không được để trống hoặc chỉ chứa khoảng trắng.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            onSubmit({ ...form, code: form.code.trim(), name: form.name.trim() });
            onClose();
          }}
        >
          <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
            {formError && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {formError}
              </div>
            )}
            <div>
              <label className="form-label">{isEn ? 'Course Code' : 'Mã môn học'} *</label>
              <input
                type="text"
                required
                className="form-control"
                value={form.code}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, code: e.target.value });
                }}
                placeholder="SE301"
              />
            </div>
            <div>
              <label className="form-label">{isEn ? 'Course Name' : 'Tên môn học'} *</label>
              <input
                type="text"
                required
                className="form-control"
                value={form.name}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, name: e.target.value });
                }}
                placeholder={isEn ? 'Software Architecture' : 'Kiến trúc phần mềm'}
              />
            </div>
            <div>
              <label className="form-label">{isEn ? 'Instructor' : 'Giảng viên'}</label>
              <input
                type="text"
                className="form-control"
                value={form.instructor}
                onChange={(e) => setForm({ ...form, instructor: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary">
              {t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SprintFormModal({ projects, selectedProjectId, onClose, onSubmit, showToast, isEn, t }) {
  const todayIso = getLocalIsoDate(0);
  const defaultEndIso = getLocalIsoDate(14);
  const defaultProjId = projects.some((p) => p.id === selectedProjectId) ? selectedProjectId : projects[0]?.id || '';
  const [form, setForm] = useState({
    projectId: defaultProjId,
    name: '',
    goal: '',
    startDate: todayIso,
    endDate: defaultEndIso,
    status: 'PLANNED',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" role="dialog" aria-modal="true" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEn ? 'Create New Sprint' : 'Tạo chu kỳ mới'}</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <form
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            if (submitting) return;
            setFormError('');
            if (!form.projectId || !projects.some((p) => p.id === form.projectId)) {
              const msg = isEn
                ? 'Please create or select a project before creating a Sprint.'
                : 'Vui lòng tạo hoặc chọn dự án trước khi tạo chu kỳ.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            if (!form.name.trim()) {
              const msg = isEn
                ? 'Sprint name cannot be empty or whitespace only.'
                : 'Tên Sprint không được để trống hoặc chỉ chứa khoảng trắng.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            if (!form.startDate || form.startDate < todayIso) {
              const msg = isEn
                ? `Start date cannot be earlier than today (${todayIso}).`
                : `Ngày bắt đầu không được nhỏ hơn ngày hiện tại (${todayIso}).`;
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            if (!form.endDate || form.endDate < form.startDate) {
              const msg = isEn
                ? 'End date cannot be earlier than start date.'
                : 'Ngày kết thúc không được trước ngày bắt đầu.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            setSubmitting(true);
            try {
              await onSubmit({ ...form, name: form.name.trim() });
              onClose();
            } catch (err) {
              setFormError(err?.message || (isEn ? 'Could not create sprint.' : 'Không thể tạo chu kỳ.'));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
            {formError && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {formError}
              </div>
            )}
            <div>
              <label className="form-label">{isEn ? 'Project' : 'Dự án'}</label>
              <select
                className="form-control"
                value={form.projectId}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, projectId: e.target.value });
                }}
              >
                <option value="">{isEn ? '-- Select a project --' : '-- Chọn dự án --'}</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} · {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">{isEn ? 'Sprint Name' : 'Tên Sprint'} *</label>
              <input
                type="text"
                required
                className="form-control"
                value={form.name}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, name: e.target.value });
                }}
                placeholder="Sprint 4"
              />
            </div>
            <div>
              <label className="form-label">{isEn ? 'Sprint Goal' : 'Mục tiêu Sprint'}</label>
              <input
                type="text"
                className="form-control"
                value={form.goal}
                onChange={(e) => setForm({ ...form, goal: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="form-label">{isEn ? 'Start Date' : 'Ngày bắt đầu'}</label>
                <input
                  type="date"
                  required
                  min={todayIso}
                  className="form-control"
                  value={form.startDate}
                  onChange={(e) => {
                    setFormError('');
                    setForm({ ...form, startDate: e.target.value });
                  }}
                />
              </div>
              <div>
                <label className="form-label">{isEn ? 'End Date' : 'Ngày kết thúc'}</label>
                <input
                  type="date"
                  required
                  min={form.startDate || todayIso}
                  className="form-control"
                  value={form.endDate}
                  onChange={(e) => {
                    setFormError('');
                    setForm({ ...form, endDate: e.target.value });
                  }}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (isEn ? 'Saving...' : 'Đang lưu...') : isEn ? 'Create Sprint' : 'Tạo Sprint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CompleteSprintModal({ sprint, sprints, tasks, onClose, onConfirm, isEn }) {
  const sprintTasks = tasks.filter((item) => item.sprintId === sprint.id);
  const doneCount = sprintTasks.filter((item) => item.status === 'DONE').length;
  const openCount = sprintTasks.length - doneCount;
  const plannedTargets = sprints.filter((s) => s.projectId === sprint.projectId && s.id !== sprint.id && s.status !== 'COMPLETED');
  const [moveTo, setMoveTo] = useState('backlog');

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" role="dialog" aria-modal="true" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEn ? `Complete ${sprint.name}` : `Hoàn thành ${sprint.name}`}</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
          <p style={{ fontSize: 13.5 }}>
            {isEn
              ? `${doneCount} issues are Done and ${openCount} open issues remain.`
              : `Có ${doneCount} công việc đã hoàn thành và ${openCount} công việc chưa xong.`}
          </p>
          {openCount > 0 && (
            <div>
              <label className="form-label">
                {isEn ? 'Move incomplete issues to:' : 'Chuyển các việc chưa xong sang:'}
              </label>
              <select
                className="form-control"
                value={moveTo}
                onChange={(e) => setMoveTo(e.target.value)}
              >
                <option value="backlog">{isEn ? 'Backlog' : 'Công việc'}</option>
                {plannedTargets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {isEn ? 'Cancel' : 'Hủy'}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onConfirm(moveTo)}>
            {isEn ? 'Complete Sprint' : 'Xác nhận hoàn thành'}
          </button>
        </div>
      </div>
    </div>
  );
}

function EpicFormModal({ projects, selectedProjectId, onClose, onSubmit, showToast, isEn, t }) {
  const [form, setForm] = useState({
    projectId: projects.some((p) => p.id === selectedProjectId) ? selectedProjectId : projects[0]?.id || '',
    name: '',
    color: '#7C3AED',
    summary: '',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEn ? 'Create Epic' : 'Tạo nhóm công việc'}</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFormError('');
            if (!form.projectId) {
              const msg = isEn ? 'Please select or create a project first.' : 'Vui lòng tạo hoặc chọn dự án trước.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            if (!form.name.trim()) {
              const msg = isEn
                ? 'Epic name cannot be empty or whitespace only.'
                : 'Tên Epic không được để trống hoặc chỉ chứa khoảng trắng.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            onSubmit({ ...form, name: form.name.trim() });
            onClose();
          }}
        >
          <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
            {formError && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {formError}
              </div>
            )}
            <div>
              <label className="form-label">{isEn ? 'Project' : 'Dự án'}</label>
              <select
                className="form-control"
                value={form.projectId}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, projectId: e.target.value });
                }}
              >
                <option value="">{isEn ? '-- Select a project --' : '-- Chọn dự án --'}</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">{isEn ? 'Epic Name' : 'Tên Epic'} *</label>
              <input
                type="text"
                required
                className="form-control"
                value={form.name}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, name: e.target.value });
                }}
              />
            </div>
            <div>
              <label className="form-label">{t('task_description')}</label>
              <input
                type="text"
                className="form-control"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary">
              {t('save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function InitiativeFormModal({ initialInitiative, projects, selectedProjectId, onClose, onSubmit, showToast, isEn, t }) {
  const isEdit = Boolean(initialInitiative?.id);
  const [form, setForm] = useState({
    projectId: initialInitiative?.projectId || (projects.some((p) => p.id === selectedProjectId) ? selectedProjectId : projects[0]?.id || ''),
    title: initialInitiative?.title || '',
    description: initialInitiative?.description || '',
    status: initialInitiative?.status || 'Planned',
    targetDate: initialInitiative?.targetDate || getLocalIsoDate(30),
  });
  const todayIso = getLocalIsoDate(0);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" role="dialog" aria-modal="true" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {isEdit
              ? isEn
                ? 'Edit Objective'
                : 'Chỉnh sửa mục tiêu lớn'
              : isEn
                ? 'Create New Objective'
                : 'Tạo mục tiêu lớn mới'}
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (submitting) return;
            setFormError('');
            if (!form.projectId) {
              const msg = isEn ? 'Please select or create a project first.' : 'Vui lòng tạo hoặc chọn dự án trước.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            if (!form.title.trim()) {
              const msg = isEn
                ? 'Objective title cannot be empty or whitespace only.'
                : 'Tiêu đề mục tiêu không được để trống hoặc chỉ chứa khoảng trắng.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            if (form.targetDate && form.targetDate < todayIso) {
              const msg = isEn
                ? `Target date cannot be earlier than today (${todayIso}).`
                : `Ngày mục tiêu không được trước ngày hôm nay (${todayIso}).`;
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            setSubmitting(true);
            try {
              onSubmit({ ...form, title: form.title.trim() });
              onClose();
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
            {formError && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {formError}
              </div>
            )}
            <div>
              <label className="form-label">{isEn ? 'Project' : 'Dự án'}</label>
              <select
                className="form-control"
                value={form.projectId}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, projectId: e.target.value });
                }}
              >
                <option value="">{isEn ? '-- Select a project --' : '-- Chọn dự án --'}</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">{t('col_title')} *</label>
              <input
                type="text"
                required
                className="form-control"
                value={form.title}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, title: e.target.value });
                }}
              />
            </div>
            <div>
              <label className="form-label">{isEn ? 'Target Date' : 'Ngày mục tiêu'}</label>
              <input
                type="date"
                min={todayIso}
                className="form-control"
                value={form.targetDate}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, targetDate: e.target.value });
                }}
              />
            </div>
            <div>
              <label className="form-label">{isEn ? 'Description' : 'Mô tả'}</label>
              <textarea
                rows={3}
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {isEdit ? t('save') : isEn ? 'Create' : 'Tạo mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function RepoFormModal({ projects, selectedProjectId, initialRepo, onClose, showToast, onSubmit, isEn, t }) {
  const isEdit = Boolean(initialRepo?.id);
  const [form, setForm] = useState({
    projectId: initialRepo?.projectId || (projects.some((p) => p.id === selectedProjectId) ? selectedProjectId : projects[0]?.id || ''),
    name: initialRepo?.name || '',
    provider: initialRepo?.provider || 'Google Drive',
    url: initialRepo?.url || 'https://',
    defaultBranch: initialRepo?.defaultBranch || 'Tài liệu',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" role="dialog" aria-modal="true" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>
            {isEdit
              ? isEn
                ? 'Edit Resource Link'
                : 'Chỉnh sửa liên kết'
              : isEn
                ? 'Add Resource Link'
                : 'Thêm liên kết / tài nguyên'}
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <form
          noValidate
          onSubmit={async (e) => {
            e.preventDefault();
            if (submitting) return;
            setFormError('');
            if (!form.projectId) {
              const msg = isEn ? 'Please select or create a project first.' : 'Vui lòng tạo hoặc chọn dự án trước.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            if (!form.name.trim()) {
              const msg = isEn
                ? 'Resource name cannot be empty or whitespace only.'
                : 'Tên tài nguyên không được để trống hoặc chỉ chứa khoảng trắng.';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            if (!isValidExternalUrl(form.url)) {
              const msg = isEn
                ? 'Please enter a complete, valid URL (e.g. https://drive.google.com/... or https://github.com/...).'
                : 'Vui lòng nhập URL hoàn chỉnh hợp lệ (VD: https://drive.google.com/... hoặc https://github.com/...).';
              setFormError(msg);
              showToast?.(msg, 'error');
              return;
            }
            setSubmitting(true);
            try {
              await onSubmit({ ...form, name: form.name.trim(), url: normalizeExternalUrl(form.url) });
              onClose();
            } catch (err) {
              setFormError(err?.message || (isEn ? 'Could not save resource link.' : 'Không thể lưu liên kết.'));
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
            {formError && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {formError}
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="form-label">{isEn ? 'Project' : 'Dự án'}</label>
                <select
                  className="form-control"
                  value={form.projectId}
                  disabled={isEdit}
                  onChange={(e) => {
                    setFormError('');
                    setForm({ ...form, projectId: e.target.value });
                  }}
                >
                  <option value="">{isEn ? '-- Select a project --' : '-- Chọn dự án --'}</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">{isEn ? 'Platform / Type' : 'Nền tảng / Loại'}</label>
                <select
                  className="form-control"
                  value={form.provider}
                  onChange={(e) => setForm({ ...form, provider: e.target.value })}
                >
                  <option value="Google Drive">Google Drive</option>
                  <option value="Figma">Figma</option>
                  <option value="Notion">Notion</option>
                  <option value="Canva">Canva</option>
                  <option value="Docs / Sheet">Docs / Sheet</option>
                  <option value="GitHub / GitLab">GitHub / GitLab</option>
                  <option value="Link">{isEn ? 'Website / Other' : 'Website / Khác'}</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="form-label">{isEn ? 'Resource Name' : 'Tên tài nguyên / liên kết'} *</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  value={form.name}
                  onChange={(e) => {
                    setFormError('');
                    setForm({ ...form, name: e.target.value });
                  }}
                  placeholder={isEn ? 'e.g. Brand Assets, Report...' : 'VD: Tài liệu thiết kế, Báo cáo...'}
                />
              </div>
              <div>
                <label className="form-label">{isEn ? 'Tag / Section' : 'Nhãn / Phân mục'}</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.defaultBranch}
                  onChange={(e) => setForm({ ...form, defaultBranch: e.target.value })}
                  placeholder={isEn ? 'e.g. Design, Docs, Code' : 'VD: Thiết kế, Tài liệu, Chung'}
                />
              </div>
            </div>
            <div>
              <label className="form-label">URL *</label>
              <input
                type="text"
                required
                className="form-control"
                value={form.url}
                onChange={(e) => {
                  setFormError('');
                  setForm({ ...form, url: e.target.value });
                }}
                placeholder="https://drive.google.com/..."
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? isEn
                  ? 'Saving...'
                  : 'Đang lưu...'
                : isEdit
                  ? t('save')
                  : isEn
                    ? 'Add Link'
                    : 'Thêm liên kết'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


function AddMemberModal({ projectId, projects, session, onClose, onSubmit, isEn, t }) {
  const [targetProjectId, setTargetProjectId] = useState(projectId || projects[0]?.id || '');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [roleInGroup, setRoleInGroup] = useState('MEMBER');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedProj = projects.find((p) => p.id === targetProjectId) || null;
  const isOwner = isProjectLeaderOwner(selectedProj, session);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!targetProjectId) {
      setErrorMsg(isEn ? 'Please create or select a project first.' : 'Vui lòng tạo hoặc chọn dự án trước.');
      return;
    }
    if (!username.trim()) {
      setErrorMsg(isEn ? 'Please enter member email or username.' : 'Vui lòng nhập email hoặc tài khoản.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(targetProjectId, {
        username: username.trim(),
        fullName: fullName.trim() || username.trim(),
        studentId: studentId.trim(),
        roleInGroup,
      });
    } catch (err) {
      setErrorMsg(err?.message || (isEn ? 'Could not add member.' : 'Không thể thêm thành viên.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div className="modal-window" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEn ? 'Add Project Member' : 'Thêm thành viên vào dự án'}</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'grid', gap: 12 }}>
            {errorMsg && (
              <div className="auth-error-alert" role="alert" style={{ marginBottom: 0 }}>
                {errorMsg}
              </div>
            )}

            {projects.length > 0 && (
              <div>
                <label className="form-label">{isEn ? 'Project' : 'Dự án'} *</label>
                <select
                  className="form-control"
                  value={targetProjectId}
                  onChange={(e) => setTargetProjectId(e.target.value)}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="form-label">{isEn ? 'Username or Email' : 'Email hoặc Tài khoản'} *</label>
              <input
                type="text"
                required
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={isEn ? 'e.g. tester@gmail.com or student02' : 'Ví dụ: tester@gmail.com hoặc student02'}
              />
            </div>

            <div>
              <label className="form-label">{isEn ? 'Full Name' : 'Họ và tên'}</label>
              <input
                type="text"
                className="form-control"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isEn ? 'Optional' : 'Tùy chọn (mặc định theo email/tài khoản)'}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="form-label">{isEn ? 'Role' : 'Vai trò'}</label>
                <select
                  className="form-control"
                  value={roleInGroup}
                  onChange={(e) => setRoleInGroup(e.target.value)}
                >
                  <option value="MEMBER">{t('role_member')}</option>
                  {isOwner && <option value="DEPUTY">{t('role_deputy')}</option>}
                  {isOwner && <option value="LEADER">{t('role_leader')}</option>}
                </select>
              </div>
              <div>
                <label className="form-label">{isEn ? 'Member ID' : 'Mã thành viên'}</label>
                <input
                  type="text"
                  className="form-control"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder={isEn ? 'Optional' : 'Tùy chọn'}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('cancel')}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (isEn ? 'Adding...' : 'Đang thêm...') : isEn ? 'Add Member' : 'Thêm thành viên'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
