import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { canManageProject, cleanSprintName, getWorkflowStageLabel, normalizeWorkflowStage, resolveAssigneeDisplay, STAGES } from '../utils/workflow';
import IssueCard from '../components/IssueCard';

const BOARD_COLUMNS = [
  { id: STAGES.TODO, titleEn: 'TO DO', titleVi: 'TO DO' },
  { id: STAGES.DOING, titleEn: 'IN PROGRESS', titleVi: 'IN PROGRESS' },
  { id: STAGES.TESTING, titleEn: 'TESTING', titleVi: 'TESTING' },
  { id: STAGES.DONE, titleEn: 'DONE', titleVi: 'DONE' },
];

export default function SprintBoardPage() {
  const {
    session,
    activeProject,
    projects = [],
    members = [],
    sprints,
    epics,
    tasks,
    selectedProjectId,
    selectedSprintId,
    setSelectedSprintId,
    transitionTaskStatus,
    deleteTask,
    openDrawer,
    openModal,
    navigate,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [scope, setScope] = useState('all'); // 'all' | 'mine'
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [includeUnassigned, setIncludeUnassigned] = useState(true);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const canManage = canManageProject(activeProject, session);

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === selectedProjectId),
    [sprints, selectedProjectId]
  );

  const sprintSelection = selectedSprintId || '';
  const currentSprint = useMemo(() => {
    if (sprintSelection === 'ALL' || sprintSelection === 'UNASSIGNED') return null;
    return (
      projectSprints.find((s) => s.id === sprintSelection) ||
      projectSprints.find((s) => s.status === 'ACTIVE') ||
      projectSprints[0] ||
      null
    );
  }, [projectSprints, sprintSelection]);

  const projectEpics = useMemo(
    () => epics.filter((e) => e.projectId === selectedProjectId),
    [epics, selectedProjectId]
  );

  const boardTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const myEmail = (session?.email || '').trim().toLowerCase();
    const myName = (session?.name || '').trim().toLowerCase();
    return tasks.filter((item) => {
      if (item.projectId !== selectedProjectId) return false;
      const hasSprint = Boolean(item.sprintId && String(item.sprintId).trim() !== '');
      if (sprintSelection === 'UNASSIGNED') {
        if (hasSprint) return false;
      } else if (sprintSelection !== 'ALL' && currentSprint) {
        const inSelectedSprint = item.sprintId === currentSprint.id;
        if (!inSelectedSprint && !(includeUnassigned && !hasSprint)) return false;
      }
      if (scope === 'mine') {
        const assignee = (item.assignee || '').trim().toLowerCase();
        const isMine =
          (Boolean(myEmail) && assignee === myEmail) ||
          (Boolean(myName) && assignee.includes(myName));
        if (!isMine) return false;
      }
      if (assigneeFilter !== 'ALL' && item.assignee !== assigneeFilter) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.id.toLowerCase().includes(q) &&
        !(item.assignee || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, selectedProjectId, sprintSelection, currentSprint, includeUnassigned, scope, assigneeFilter, searchQuery, session]);

  const totalSp = boardTasks.reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);
  const doneSp = boardTasks
    .filter((item) => normalizeWorkflowStage(item.status) === STAGES.DONE)
    .reduce((sum, item) => sum + (Number(item.storyPoints) || 0), 0);

  const assignees = useMemo(() => {
    const set = new Set(
      tasks
        .filter((item) => item.projectId === selectedProjectId && item.assignee)
        .map((item) => item.assignee)
    );
    return Array.from(set);
  }, [tasks, selectedProjectId]);

  const handleDragStart = (e, task) => {
    setDraggedTaskId(task.id);
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverCol(null);
  };

  const handleDrop = async (e, colId) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDragOverCol(null);
    setDraggedTaskId(null);
    if (!taskId) return;
    await transitionTaskStatus(taskId, colId);
  };

  return (
    <section id="view-scrum-board" className="view-section">
      <div className="page-header" style={{ marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0 }}>{t('board_title')}</h1>

            <select
              id="scrum-board-sprint-select"
              value={sprintSelection === 'ALL' || sprintSelection === 'UNASSIGNED' ? sprintSelection : currentSprint?.id || 'ALL'}
              onChange={(e) => setSelectedSprintId(e.target.value)}
              style={{
                padding: '5px 12px',
                borderRadius: 6,
                border: '1.5px solid #CBD5E1',
                background: '#FFFFFF',
                fontSize: 13,
                fontWeight: 600,
                color: '#1E293B',
                cursor: 'pointer',
                outline: 'none',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              }}
            >
              <option value="ALL">{isEn ? 'All project tasks' : 'Tất cả công việc'}</option>
              <option value="UNASSIGNED">{isEn ? 'No Sprint assigned' : 'Chưa vào Sprint'}</option>
              {projectSprints.map((s) => (
                <option key={s.id} value={s.id}>
                  {cleanSprintName(s.name)} ({s.status === 'ACTIVE' ? (isEn ? 'Active' : 'Đang diễn ra') : s.status})
                </option>
              ))}
            </select>

            {currentSprint && (
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  color: 'var(--text-body)',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={includeUnassigned}
                  onChange={(e) => setIncludeUnassigned(e.target.checked)}
                />
                <span>{isEn ? 'Include unassigned tasks' : 'Hiện cả việc chưa vào Sprint'}</span>
              </label>
            )}

            {currentSprint && (
              <span
                className="badge"
                id="scrum-board-sprint-badge"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  background: '#FEF3C7',
                  color: '#B45309',
                  border: '1px solid #FCD34D',
                }}
              >
                {cleanSprintName(currentSprint.name)} ({currentSprint.status})
              </span>
            )}
          </div>

          {currentSprint?.goal && (
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }} id="scrum-board-sprint-goal">
              {isEn ? 'Sprint Goal:' : 'Mục tiêu Sprint:'} {currentSprint.goal}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', maxWidth: '100%' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('reports')}>
            {t('scrum_burndown')}
          </button>
          {canManage && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={projects.length === 0}
              title={
                projects.length === 0
                  ? isEn
                    ? 'Please create or join a project first'
                    : 'Bạn cần tạo hoặc tham gia dự án trước'
                  : undefined
              }
              onClick={() => openModal('create-task')}
            >
              {t('scrum_add_issue')}
            </button>
          )}
          {canManage && currentSprint?.status === 'ACTIVE' && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => openModal('complete-sprint', currentSprint)}>
              ✓ {t('sprint_complete_btn')}
            </button>
          )}
        </div>
      </div>

      {projects.length === 0 && (
        <div
          className="card"
          role="alert"
          style={{
            padding: '12px 16px',
            marginBottom: 16,
            border: '1px solid rgba(217, 119, 6, 0.38)',
            background: 'rgba(254, 243, 199, 0.45)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 13.5, fontWeight: 600, color: '#92400E' }}>
            {isEn
              ? 'You have no projects yet. Create or join a project before creating tasks.'
              : 'Bạn chưa có dự án nào. Vui lòng tạo hoặc tham gia dự án trước khi tạo công việc.'}
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openModal('create-project')}>
            + {isEn ? 'Create Project' : 'Tạo dự án'}
          </button>
        </div>
      )}

      {/* Board Controls */}
      <div
        className="card"
        style={{
          padding: '10px 16px',
          marginBottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="view-mode-toggle-group">
            <button
              type="button"
              className={`view-mode-btn ${viewMode === 'board' ? 'active' : ''}`}
              onClick={() => setViewMode('board')}
            >
              <span>⊞</span> <span>{t('board_view')}</span>
            </button>
            <button
              type="button"
              className={`view-mode-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <span>☰</span> <span>{t('list_view')}</span>
            </button>
          </div>

          <div className="scope-toggle-group">
            <button
              type="button"
              className={`scope-toggle-btn ${scope === 'all' ? 'active' : ''}`}
              onClick={() => setScope('all')}
            >
              {t('filter_all_team')}
            </button>
            <button
              type="button"
              className={`scope-toggle-btn ${scope === 'mine' ? 'active' : ''}`}
              onClick={() => setScope('mine')}
            >
              {t('filter_my_work')}
            </button>
          </div>

          <input
            type="text"
            className="form-control"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('board_search_placeholder')}
            style={{ width: 190, padding: '6px 12px', fontSize: 13 }}
          />

          <select
            className="form-control"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            style={{ width: 180, padding: '6px 10px', fontSize: 13 }}
          >
            <option value="ALL">{t('filter_all_members')}</option>
            {assignees.map((name) => (
              <option key={name} value={name}>
                {resolveAssigneeDisplay(name, members, projects, selectedProjectId)}
              </option>
            ))}
          </select>
        </div>

        <div style={{ fontSize: 13, fontWeight: 600 }}>
          {isEn ? 'Total SP:' : 'Tổng SP:'}{' '}
          <span style={{ color: 'var(--color-royal)' }}>{totalSp} SP</span> (
          {isEn ? 'Done:' : 'Hoàn thành:'}{' '}
          <span style={{ color: '#16A34A' }}>{doneSp} SP</span>)
        </div>
      </div>

      {/* 5 Columns Kanban Board */}
      {viewMode === 'board' ? (
        <div className="kanban-board-container" id="scrum-board-columns-container">
          {BOARD_COLUMNS.map((col) => {
            const colTasks = boardTasks.filter((item) => {
              const norm = normalizeWorkflowStage(item.status);
              const bucket =
                norm === 'REWORK' || norm === 'BLOCKED'
                  ? 'DOING'
                  : norm === 'IN_REVIEW'
                    ? 'TESTING'
                    : norm;
              return bucket === col.id;
            });

            return (
              <div
                key={col.id}
                className={`kanban-column ${dragOverCol === col.id ? 'drag-over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCol(col.id);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                <div className="kanban-column-header">
                  <span className="kanban-column-title column-title">{isEn ? col.titleEn : col.titleVi}</span>
                  <span className="kanban-column-badge column-count">{colTasks.length}</span>
                </div>

                <div className="kanban-card-list">
                  {colTasks.map((task) => (
                    <IssueCard
                      key={task.id}
                      task={task}
                      assigneeDisplay={resolveAssigneeDisplay(task.assignee, members, projects, task.projectId)}
                      onClick={(clicked) => openDrawer(clicked.id)}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    />
                  ))}
                  {colTasks.length === 0 && (
                    <div style={{ padding: 14, textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                      {isEn ? 'Empty' : 'Trống'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ padding: 16 }}>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>{t('col_key')}</th>
                  <th>{t('col_type')}</th>
                  <th>{t('col_title')}</th>
                  <th>{t('col_status')}</th>
                  <th>{t('col_assignee')}</th>
                  <th>{t('col_points')}</th>
                  {canManage && <th></th>}
                </tr>
              </thead>
              <tbody>
                {boardTasks.map((task) => {
                  const stage = normalizeWorkflowStage(task.status);
                  return (
                    <tr key={task.id} onClick={() => openDrawer(task.id)} style={{ cursor: 'pointer' }}>
                      <td>
                        <span className="issue-key">{task.id}</span>
                      </td>
                      <td>
                        <span className={`issue-type-badge issue-type-${String(task.type || 'task').toLowerCase()}`}>
                          {task.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{task.title}</td>
                      <td>
                        <span className="badge badge-blue">{getWorkflowStageLabel(stage, isEn)}</span>
                      </td>
                      <td>{resolveAssigneeDisplay(task.assignee, members, projects, task.projectId)}</td>
                      <td>{task.storyPoints} SP</td>
                      {canManage && (
                        <td onClick={(e) => e.stopPropagation()} style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            style={{ padding: '4px 8px', fontSize: 11.5 }}
                            onClick={() => {
                              const ok = window.confirm(
                                isEn ? `Delete task ${task.id}?` : `Bạn có chắc muốn xóa công việc ${task.id}?`
                              );
                              if (ok) deleteTask(task.id);
                            }}
                          >
                            {t('delete')}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
