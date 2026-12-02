import React from 'react';
import { getInitials } from '../utils/workflow';

function getIssueTypeClass(type) {
  const upper = String(type || 'TASK').toUpperCase();
  if (upper === 'STORY') return 'issue-type-story';
  if (upper === 'BUG') return 'issue-type-bug';
  if (upper === 'EPIC') return 'issue-type-epic';
  if (upper === 'SUBTASK') return 'issue-type-subtask';
  return 'issue-type-task';
}

function getPriorityMarker(priority, status) {
  if (status === 'DONE') return { icon: '✓', color: '#16A34A' };
  if (priority === 'High' || priority === 'Critical') return { icon: '◐', color: '#2563EB' };
  if (priority === 'Medium') return { icon: '◔', color: '#0EA5E9' };
  return { icon: '○', color: '#94A3B8' };
}

export default function IssueCard({ task, epic, onClick, onDragStart, onDragEnd }) {
  const marker = getPriorityMarker(task.priority, task.status);

  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart?.(e, task)}
      onDragEnd={(e) => onDragEnd?.(e, task)}
      onClick={() => onClick?.(task)}
    >
      <div className="kanban-card-header" style={{ alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: marker.color,
              lineHeight: 1,
            }}
            title={task.priority}
          >
            {marker.icon}
          </span>
          <span className={`issue-type-badge ${getIssueTypeClass(task.type)}`}>
            {task.type || 'TASK'}
          </span>
          <span className="issue-key">{task.id}</span>
        </div>

        <span className="story-points-badge">{task.storyPoints || 3} SP</span>
      </div>

      <div className="kanban-card-title" style={{ marginTop: 8, marginBottom: 8 }}>
        {task.title}
      </div>

      {epic && (
        <div style={{ marginBottom: 8 }}>
          <span
            style={{
              display: 'inline-block',
              maxWidth: '100%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: 11,
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: 6,
              background: `${epic.color || '#7C3AED'}16`,
              color: epic.color || '#7C3AED',
            }}
          >
            {epic.name}
          </span>
        </div>
      )}

      {task.branchName && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11,
            color: '#475569',
            marginBottom: 8,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          }}
        >
          <span>⎇</span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {task.branchName}
          </span>
        </div>
      )}

      <div
        className="kanban-card-footer"
        style={{
          borderTop: '1px solid #F1F5F9',
          paddingTop: 8,
          marginTop: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <span>📅</span>
          <span>{task.dueDate || '2026-11-15'}</span>
        </span>

        <span
          title={task.assignee}
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: 'var(--color-royal)',
            color: '#FFFFFF',
            fontSize: 10.5,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {getInitials(task.assignee)}
        </span>
      </div>
    </div>
  );
}
