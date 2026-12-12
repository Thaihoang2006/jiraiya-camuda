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
  const p = String(priority || 'Medium').toLowerCase();
  if (p === 'high' || p === 'critical' || p === 'urgent') return { icon: '◐', color: '#2563EB' };
  if (p === 'medium') return { icon: '◔', color: '#0EA5E9' };
  return { icon: '○', color: '#94A3B8' };
}

export default function IssueCard({ task, epic, assigneeDisplay, onClick, onDragStart, onDragEnd }) {
  const marker = getPriorityMarker(task.priority, task.status);
  const displayName = assigneeDisplay || task.assignee || '';

  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart?.(e, task)}
      onDragEnd={(e) => onDragEnd?.(e, task)}
      onClick={() => onClick?.(task)}
    >
      <div className="kanban-card-header" style={{ alignItems: 'center', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, flex: 1 }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: marker.color,
              lineHeight: 1,
              flexShrink: 0,
            }}
            title={task.priority}
          >
            {marker.icon}
          </span>
          <span className={`issue-type-badge ${getIssueTypeClass(task.type)}`} style={{ flexShrink: 0 }}>
            {task.type || 'TASK'}
          </span>
          <span className="issue-key" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 11.5 }}>
            {task.id}
          </span>
        </div>

        <span className="story-points-badge" style={{ flexShrink: 0, fontSize: 11, padding: '0 6px' }}>
          {task.storyPoints || 3} SP
        </span>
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
          <span>{task.dueDate || '2026-11-15'}</span>
        </span>

        <span
          title={displayName}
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
          {getInitials(displayName)}
        </span>
      </div>
    </div>
  );
}
