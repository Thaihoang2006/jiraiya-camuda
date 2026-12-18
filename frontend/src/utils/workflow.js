export const STAGE_ORDER = ['TODO', 'DOING', 'TESTING', 'DONE'];
export const STAGES = {
  TODO: 'TODO',
  DOING: 'DOING',
  IN_REVIEW: 'IN_REVIEW',
  TESTING: 'TESTING',
  DONE: 'DONE',
  REWORK: 'REWORK',
};

export function normalizeWorkflowStage(rawStatus) {
  const s = (rawStatus || 'TODO').toString().trim().toUpperCase().replace(/-/g, '_');
  if (s === 'IN_PROGRESS' || s === 'PROGRESS' || s === 'DOING') return 'DOING';
  if (s === 'REVIEW' || s === 'IN_REVIEW') return 'IN_REVIEW';
  if (s === 'QA' || s === 'TESTING') return 'TESTING';
  if (s === 'COMPLETED' || s === 'DONE') return 'DONE';
  if (s === 'REWORK') return 'REWORK';
  if (s === 'BLOCKED') return 'BLOCKED';
  return 'TODO';
}

export function getNextWorkflowStage(rawStatus) {
  const cur = normalizeWorkflowStage(rawStatus);
  if (cur === 'TODO') return 'DOING';
  if (cur === 'DOING' || cur === 'REWORK') return 'TESTING';
  if (cur === 'IN_REVIEW' || cur === 'TESTING') return 'DONE';
  return null;
}

export function getWorkflowStageLabel(stage, isEn = false) {
  const mapVi = {
    TODO: 'Cần làm',
    DOING: 'Đang thực hiện',
    IN_REVIEW: 'Chờ duyệt',
    TESTING: 'Kiểm thử',
    DONE: 'Hoàn thành',
    REWORK: 'Cần sửa lại',
    BLOCKED: 'Bị chặn'
  };
  const mapEn = {
    TODO: 'To Do',
    DOING: 'In Progress',
    IN_REVIEW: 'In Review',
    TESTING: 'QA Testing',
    DONE: 'Done',
    REWORK: 'Needs Rework',
    BLOCKED: 'Blocked'
  };
  return (isEn ? mapEn[stage] : mapVi[stage]) || stage;
}

const ALLOWED_MAP = {
  TODO: ['DOING', 'BLOCKED'],
  DOING: ['TODO', 'IN_REVIEW', 'TESTING', 'DONE', 'BLOCKED'],
  BLOCKED: ['TODO', 'DOING'],
  IN_REVIEW: ['DONE', 'TESTING', 'REWORK', 'DOING'],
  REWORK: ['DOING', 'IN_REVIEW', 'TESTING', 'DONE'],
  DONE: ['TESTING', 'DOING', 'IN_REVIEW', 'REWORK'],
  TESTING: ['DONE', 'DOING', 'REWORK']
};

export function validateTaskStepTransition(taskOrStatus, targetRawStatus, isEn = false) {
  const current = normalizeWorkflowStage(typeof taskOrStatus === 'object' ? taskOrStatus?.status : taskOrStatus);
  const target = normalizeWorkflowStage(targetRawStatus);

  if (current === target) {
    return { allowed: true, current, target, same: true };
  }

  const allowedTargets = ALLOWED_MAP[current] || ['DOING'];
  if (allowedTargets.includes(target)) {
    return { allowed: true, current, target, same: false };
  }

  const nextExpected = getNextWorkflowStage(current);
  const curLabel = getWorkflowStageLabel(current, isEn);
  const targetLabel = getWorkflowStageLabel(target, isEn);
  const nextLabel = nextExpected ? getWorkflowStageLabel(nextExpected, isEn) : curLabel;

  const reason = isEn
    ? (nextExpected
        ? `Cannot skip steps from [${curLabel}] to [${targetLabel}]! Next valid step is [${nextLabel}].`
        : `Invalid transition from [${curLabel}] to [${targetLabel}].`)
    : (nextExpected
        ? `Không thể nhảy cóc từ [${curLabel}] sang [${targetLabel}]! Việc phải đi từng bước: bước tiếp theo là [${nextLabel}].`
        : `Không thể chuyển trực tiếp từ [${curLabel}] sang [${targetLabel}].`);

  return { allowed: false, current, target, nextExpected, reason };
}

export function isTaskAssignee(task, session) {
  if (!task || !session) return false;
  const assignee = String(task.assignee || task.assignedTo || '').trim().toLowerCase();
  if (!assignee) return false;
  const myEmail = String(session.email || '').trim().toLowerCase();
  const myName = String(session.name || '').trim().toLowerCase();
  return (Boolean(myEmail) && assignee === myEmail) || (Boolean(myName) && assignee === myName);
}

export function getUserProjectRole(project, session) {
  if (!project || !session) return 'MEMBER';
  const myEmail = String(session.email || '').trim().toLowerCase();
  const myName = String(session.name || '').trim().toLowerCase();

  const leaderUser = String(project.leaderUsername || '').trim().toLowerCase();
  if (myEmail && leaderUser && myEmail === leaderUser) return 'LEADER';

  if (Array.isArray(project.members)) {
    const matched = project.members.find(
      (m) =>
        String(m.status || 'ACTIVE').toUpperCase() !== 'PENDING' &&
        ((myEmail && String(m.email || '').trim().toLowerCase() === myEmail) ||
          (myName && String(m.name || '').trim().toLowerCase() === myName))
    );
    if (matched) {
      const r = String(matched.role || matched.roleInGroup || 'MEMBER').toUpperCase();
      if (r === 'LEADER' || r.includes('TRƯỞNG')) return 'LEADER';
      if (r === 'DEPUTY' || r.includes('PHÓ')) return 'DEPUTY';
      return 'MEMBER';
    }
  }

  const fallback = String(project.myRole || 'MEMBER').toUpperCase();
  if (fallback === 'LEADER' || fallback.includes('TRƯỞNG')) return 'LEADER';
  if (fallback === 'DEPUTY' || fallback.includes('PHÓ')) return 'DEPUTY';
  return 'MEMBER';
}

export function isProjectLeaderOwner(project, session) {
  if (!session) return false;
  if (String(session.role || '').toUpperCase().includes('ADMIN')) return true;
  return getUserProjectRole(project, session) === 'LEADER';
}

export function canManageProject(project, session) {
  if (!session) return false;
  if (String(session.role || '').toUpperCase().includes('ADMIN')) return true;
  if (!project) return false;
  const role = getUserProjectRole(project, session);
  return role === 'LEADER' || role === 'DEPUTY';
}

export function isProjectLeaderOrAssigner(task, session, project) {
  if (!session) return false;
  const role = String(session.role || '').toUpperCase();
  if (role.includes('ADMIN')) return true;

  return canManageProject(project, session);
}

export function canUserTransitionTask(task, targetRawStatus, session, project, isEn = false) {
  const current = normalizeWorkflowStage(task?.status);
  const target = normalizeWorkflowStage(targetRawStatus);
  if (current === target) return { allowed: true };

  const role = String(session?.role || '').toUpperCase();
  if (role.includes('ADMIN')) return { allowed: true };

  const isExecutionStep =
    (current === 'TODO' && target === 'DOING') ||
    ((current === 'DOING' || current === 'REWORK' || current === 'BLOCKED') &&
      (target === 'TESTING' || target === 'IN_REVIEW' || target === 'DONE' || target === 'DOING' || target === 'TODO' || target === 'BLOCKED'));

  if (isExecutionStep) {
    if (isTaskAssignee(task, session)) return { allowed: true };
    const who = task?.assignee || task?.assignedTo || '—';
    return {
      allowed: false,
      reason: isEn
        ? `Only the assignee (${who}) can move this task during execution.`
        : `Chỉ người thực hiện (${who}) mới có quyền chuyển trạng thái thực hiện hoặc đánh dấu Hoàn thành.`,
    };
  }

  if (current === 'IN_REVIEW' || current === 'TESTING' || current === 'DONE') {
    if (canManageProject(project, session)) return { allowed: true };
    return {
      allowed: false,
      reason: isEn
        ? 'Only the project owner or deputy lead can review, test, or move tasks back to In Progress.'
        : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền duyệt, chuyển Kiểm thử hoặc kéo lại Đang thực hiện.',
    };
  }

  return { allowed: true };
}

export function cleanSprintName(raw) {
  if (!raw) return 'Sprint';
  return raw.replace(/^.*?(Sprint\s*\d+).*$/i, '$1').trim() || raw;
}

export function getProjectKeyPrefix(projectId) {
  if (projectId === 'PRJ-02') return 'AI';
  if (projectId === 'PRJ-03') return 'BK';
  return 'BGO';
}

export function getInitials(name = 'TH') {
  return (name || 'TH')
    .trim()
    .split(/\s+/)
    .map(n => n[0] || '')
    .slice(-2)
    .join('')
    .toUpperCase() || 'TH';
}

export function resolveAssigneeDisplay(assigneeVal, members = [], projects = [], projectId = null) {
  const raw = String(assigneeVal || '').trim();
  if (!raw) return '—';
  const targetProj = projectId ? projects.find((p) => p.id === projectId) : null;
  const pool = [
    ...(Array.isArray(targetProj?.members) ? targetProj.members : []),
    ...(Array.isArray(members) ? members : []),
  ];
  const lower = raw.toLowerCase();
  const matched = pool.find(
    (m) =>
      String(m.email || '').trim().toLowerCase() === lower ||
      String(m.name || '').trim().toLowerCase() === lower
  );
  return matched?.name || raw;
}

export function formatPriorityLabel(priority, isEn = false) {
  const p = String(priority || 'Medium').toLowerCase();
  if (p === 'critical' || p === 'urgent') return isEn ? 'Critical' : 'Khẩn cấp';
  if (p === 'high') return isEn ? 'High' : 'Cao';
  if (p === 'low') return isEn ? 'Low' : 'Thấp';
  return isEn ? 'Medium' : 'Trung bình';
}

export function getLocalIsoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function normalizeProjectNameKey(name) {
  return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}
