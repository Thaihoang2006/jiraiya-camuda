import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { getWorkflowStageLabel, normalizeWorkflowStage, STAGES } from '../utils/workflow';
import IssueCard from '../components/IssueCard';

const BOARD_COLUMNS = [
  { id: STAGES.TODO, titleEn: 'TO DO', titleVi: 'CẦN LÀM' },
  { id: STAGES.DOING, titleEn: 'IN PROGRESS', titleVi: 'ĐANG LÀM' },
  { id: STAGES.IN_REVIEW, titleEn: 'IN REVIEW', titleVi: 'CHỜ DUYỆT' },
  { id: STAGES.TESTING, titleEn: 'TESTING', titleVi: 'KIỂM THỬ QA' },
  { id: STAGES.DONE, titleEn: 'DONE', titleVi: 'HOÀN THÀNH' },
];

export default function SprintBoardPage() {
  const {
    session,
    sprints,
    epics,
    tasks,
    selectedProjectId,
    selectedSprintId,
    setSelectedSprintId,
    transitionTaskStatus,
    openDrawer,
    openModal,
  } = useApp();
  const { isEn, t } = useLanguage();

  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [scope, setScope] = useState('all'); // 'all' | 'mine'
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const projectSprints = useMemo(
    () => sprints.filter((s) => s.projectId === selectedProjectId),
    [sprints, selectedProjectId]
  );

  const currentSprint = useMemo(
    () =>
      projectSprints.find((s) => s.id === selectedSprintId) ||
      projectSprints.find((s) => s.status === 'ACTIVE') ||
      projectSprints[0] ||
      null,
    [projectSprints, selectedSprintId]
  );

  const projectEpics = useMemo(
    () => epics.filter((e) => e.projectId === selectedProjectId),
    [epics, selectedProjectId]
  );

  const boardTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const myName = (session?.name || '').toLowerCase();
    return tasks.filter((item) => {
      if (item.projectId !== selectedProjectId) return false;
      if (currentSprint && item.sprintId !== currentSprint.id) return false;
      if (scope === 'mine' && myName && !(item.assignee || '').toLowerCase().includes(myName)) {
        return false;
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
  }, [tasks, selectedProjectId, currentSprint, scope, assigneeFilter, searchQuery, session]);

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
    <section className="view-section">
      {/* Header Row */}
      <div
        className="scrum-board-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-title)', margin: 0 }}>
              {t('board_title')}
            </h1>

            <select
              id="scrum-board-sprint-select"
              className="form-control"
              value={currentSprint?.id || ''}
              onChange={(e) => setSelectedSprintId(e.target.value)}
              style={{ width: 'auto', minWidth: 190, fontWeight: 600 }}
            >
              {projectSprints.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.status === 'ACTIVE' ? (isEn ? 'Active' : 'Đang diễn ra') : s.status})
                </option>
              ))}
            </select>

            {currentSprint && (
              <span className="badge badge-yellow">
                {currentSprint.name} ({currentSprint.status})
              </span>
            )}
          </div>

          {currentSprint?.goal && (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
              {isEn ? 'Sprint Goal' : 'Mục tiêu Sprint'}: {currentSprint.goal}
            </p>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {currentSprint?.status === 'ACTIVE' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => openModal('complete-sprint', currentSprint)}
            >
              ✓ {t('sprint_complete_btn')}
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => openModal('create-task')}
          >
            {t('btn_create_issue')}
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div
        className="card"
        style={{
          padding: '10px 14px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="table-tabs" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'board' ? 'active' : ''}`}
              onClick={() => setViewMode('board')}
            >
              ⊞ {t('board_view')}
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              ☰ {t('list_view')}
            </button>
          </div>

          <div className="table-tabs" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`tab-btn ${scope === 'all' ? 'active' : ''}`}
              onClick={() => setScope('all')}
            >
              👥 {t('filter_all_team')}
            </button>
            <button
              type="button"
              className={`tab-btn ${scope === 'mine' ? 'active' : ''}`}
              onClick={() => setScope('mine')}
            >
              👤 {t('filter_my_work')}
            </button>
          </div>

          <input
            type="text"
            className="form-control"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('board_search_placeholder')}
            style={{ width: 220, fontSize: 13 }}
          />
        </div>

        <select
          className="form-control"
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          style={{ width: 200, fontSize: 13 }}
        >
          <option value="ALL">{t('filter_all_members')}</option>
          {assignees.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* 5-Column Sequential Kanban Board */}
      {viewMode === 'board' ? (
        <div id="scrum-board-columns-container">
          {BOARD_COLUMNS.map((col) => {
            const colTasks = boardTasks.filter((item) => {
              const norm = normalizeWorkflowStage(item.status);
              const bucket = norm === 'REWORK' || norm === 'BLOCKED' ? 'DOING' : norm;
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
                  <span className="column-title">{isEn ? col.titleEn : col.titleVi}</span>
                  <span className="column-count">{colTasks.length}</span>
                </div>

                <div className="kanban-card-list">
                  {colTasks.map((task) => {
                    const epic = projectEpics.find((ep) => ep.id === task.epicId);
                    return (
                      <IssueCard
                        key={task.id}
                        task={task}
                        epic={epic}
                        onClick={(clicked) => openDrawer(clicked.id)}
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                      />
                    );
                  })}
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
                      <td>{task.assignee}</td>
                      <td>{task.storyPoints} SP</td>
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
