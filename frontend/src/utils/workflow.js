export const STAGE_ORDER = ['TODO', 'DOING', 'IN_REVIEW', 'TESTING', 'DONE'];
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
  if (cur === 'DOING' || cur === 'REWORK') return 'IN_REVIEW';
  if (cur === 'IN_REVIEW') return 'TESTING';
  if (cur === 'TESTING') return 'DONE';
  return null;
}

export function getWorkflowStageLabel(stage, isEn = false) {
  const mapVi = {
    TODO: 'Cần làm (To Do)',
    DOING: 'Đang thực hiện (Doing)',
    IN_REVIEW: 'Chờ duyệt (In Review)',
    TESTING: 'Kiểm thử QA (Testing)',
    DONE: 'Hoàn thành (Done)',
    REWORK: 'Cần sửa lại (Rework)',
    BLOCKED: 'Bị chặn (Blocked)'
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
  DOING: ['TODO', 'IN_REVIEW', 'BLOCKED'],
  BLOCKED: ['TODO', 'DOING'],
  IN_REVIEW: ['TESTING', 'REWORK', 'DOING'],
  REWORK: ['DOING', 'IN_REVIEW'],
  TESTING: ['DONE', 'DOING', 'REWORK'],
  DONE: ['TESTING', 'DOING']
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
