import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { useLanguage } from './LanguageContext';
import {
  DEFAULT_CALENDAR_EVENTS,
  DEFAULT_COMMITS,
  DEFAULT_COURSES,
  DEFAULT_EPICS,
  DEFAULT_INITIATIVES,
  DEFAULT_MEMBERS,
  DEFAULT_MESSAGES,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PROJECTS,
  DEFAULT_PULL_REQUESTS,
  DEFAULT_REPOSITORIES,
  DEFAULT_SPRINTS,
  DEFAULT_TASKS,
} from '../data/seedData';
import {
  canManageProject,
  canUserTransitionTask,
  cleanSprintName,
  getLocalIsoDate,
  getWorkflowStageLabel,
  isProjectLeaderOwner,
  isTaskAssignee,
  normalizeProjectNameKey,
  normalizeWorkflowStage,
  validateTaskStepTransition,
} from '../utils/workflow';

const STORAGE_KEY = 'jiraiya_state_react_v2';
const SESSION_KEY = 'jiraiya_session_v1';
const SEEDED_USERNAMES = new Set(['admin', 'lecturer', 'student', 'minhanh@sv.edu.vn']);

const ROUTE_ALIASES = {
  courses: 'projects',
  'course-detail': 'project-detail',
  epics: 'initiatives',
  kanban: 'sprint-board',
  timeline: 'sprints',
  board: 'sprint-board',
};

const VALID_TABS = new Set([
  'login',
  'dashboard',
  'projects',
  'project-detail',
  'initiatives',
  'sprints',
  'backlog',
  'sprint-board',
  'issues',
  'issue-detail',
  'create-task',
  'workflow',
  'repositories',
  'repo-detail',
  'reports',
  'members',
  'notifications',
  'settings',
  'my-tasks',
]);

function buildSelfMember(sess, role = 'MEMBER') {
  const displayName = sess?.name || sess?.email || 'Thành viên';
  const email = sess?.email || '';
  const words = String(displayName).trim().split(/\s+/).filter(Boolean);
  const avatar = words.length >= 2
    ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
    : displayName.slice(0, 2).toUpperCase();
  const normalizedRole = role === 'LEADER' || role === 'DEPUTY' ? role : 'MEMBER';
  return {
    id: 'MBR-SELF',
    name: displayName,
    email,
    role: normalizedRole,
    specialty: sess?.department || (normalizedRole === 'LEADER' ? 'Trưởng nhóm' : normalizedRole === 'DEPUTY' ? 'Phó dự án' : 'Thành viên'),
    avatar,
    status: 'ACTIVE',
  };
}

function normalizeMember(raw) {
  const name = raw.fullName || raw.name || raw.username || raw.email || 'Thành viên';
  const email = raw.username || raw.email || name;
  const roleStr = String(raw.roleInGroup || raw.role || 'MEMBER').toUpperCase();
  const isLeader = roleStr === 'LEADER' || roleStr.includes('TRƯỞNG');
  const isDeputy = !isLeader && (roleStr === 'DEPUTY' || roleStr.includes('PHÓ'));
  const normalizedRole = isLeader ? 'LEADER' : isDeputy ? 'DEPUTY' : 'MEMBER';
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  const avatar = words.length >= 2
    ? (words[0][0] + words[words.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
  return {
    id: raw.id || `MBR-${email}`,
    name,
    email,
    role: normalizedRole,
    specialty: raw.studentId || raw.specialty || raw.title || (isLeader ? 'Trưởng nhóm' : isDeputy ? 'Phó dự án' : 'Thành viên'),
    avatar: raw.avatar || avatar,
    status: String(raw.status || 'ACTIVE').toUpperCase(),
  };
}

function buildEmptyWorkspaceForUser(sess) {
  return {
    projects: [],
    courses: [],
    epics: [],
    sprints: [],
    tasks: [],
    repositories: [],
    commits: [],
    pullRequests: [],
    initiatives: [],
    members: sess ? [buildSelfMember(sess)] : [],
    notifications: [],
    events: [],
    messages: [],
    selectedProjectId: '',
    selectedSprintId: '',
    projectSettings: {
      autoAssignWorkflow: true,
      requireGitPrBeforeReview: true,
      dailyReminderHour: '09:00',
    },
  };
}

function normalizeProject(raw) {
  const membersArr = Array.isArray(raw.members) ? raw.members : [];
  const roleStr = String(raw.myRole || raw.role || 'MEMBER').toUpperCase();
  const isLeader = roleStr.includes('LEADER') || roleStr.includes('TRƯỞNG');
  const isDeputy = !isLeader && (roleStr === 'DEPUTY' || roleStr.includes('PHÓ'));
  return {
    ...raw,
    id: raw.id,
    courseCode: raw.courseCode || raw.code || raw.courseId || 'PRJ',
    courseName: raw.courseName || raw.code || 'Đồ án',
    name: raw.name || 'Untitled Project',
    description: raw.description || '',
    leaderName: raw.leaderName || '',
    memberCount: raw.memberCount || membersArr.length || 1,
    status: raw.status || 'IN_PROGRESS',
    myRole: isLeader ? 'LEADER' : isDeputy ? 'DEPUTY' : 'MEMBER',
    members: membersArr,
  };
}

function normalizeEpic(raw) {
  return {
    ...raw,
    id: raw.id || raw.key,
    key: raw.key || raw.id,
  };
}

export function normalizeExternalUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s || /^https?:\/\/+$/i.test(s)) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s.replace(/^\/+/, '')}`;
}

export function isValidExternalUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed || /^https?:\/\/+$/i.test(trimmed) || /\s/.test(trimmed)) return false;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return false;
  const candidate = normalizeExternalUrl(trimmed);
  if (!candidate) return false;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = (parsed.hostname || '').toLowerCase();
    if (!host) return false;
    if (host === 'localhost') return true;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      return host.split('.').every((octet) => Number(octet) <= 255);
    }
    return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(host);
  } catch {
    return false;
  }
}

function normalizeRepo(raw) {
  const rawUrl = raw.url || raw.cloneUrl || '';
  return {
    ...raw,
    id: raw.id,
    projectId: raw.projectId || 'PRJ-01',
    name: raw.name,
    provider: raw.provider || raw.providerType || 'GitHub',
    url: normalizeExternalUrl(rawUrl),
    defaultBranch: raw.defaultBranch || 'main',
    lastSync: raw.lastSync || '2 giờ trước',
    openPrs: raw.openPrs ?? raw.pullRequestsCount ?? 1,
  };
}

function normalizeCommit(raw) {
  return {
    ...raw,
    sha: raw.sha || raw.hash || 'abc1234',
    taskId: raw.taskId || raw.issue || '',
    repoId:
      raw.repoId ||
      (String(raw.issue || '').startsWith('AI-')
        ? 'REPO-03'
        : String(raw.issue || '').startsWith('BK-')
          ? 'REPO-04'
          : 'REPO-01'),
  };
}

function normalizePr(raw) {
  const branchText = String(raw.branch || '');
  const [srcBranch, tgtBranch] = branchText.split('➔').map((s) => s.trim());
  return {
    ...raw,
    id: raw.id,
    number: raw.number || raw.id,
    taskId: raw.taskId || raw.issue || '',
    repoId:
      raw.repoId ||
      (String(raw.issue || '').startsWith('AI-')
        ? 'REPO-03'
        : String(raw.issue || '').startsWith('BK-')
          ? 'REPO-04'
          : 'REPO-02'),
    sourceBranch: raw.sourceBranch || srcBranch || 'feature/branch',
    targetBranch: raw.targetBranch || tgtBranch || raw.target || 'main',
    url: raw.url || 'https://github.com/Thaihoang2006/jiraiya-camuda/pulls',
  };
}

function normalizeInitiative(raw) {
  const rawStatus = String(raw.status || 'Planned').toUpperCase();
  const status =
    rawStatus === 'ACTIVE'
      ? 'Active'
      : rawStatus === 'PLANNED'
        ? 'Planned'
        : rawStatus === 'DONE' || rawStatus === 'COMPLETED'
          ? 'Done'
          : rawStatus === 'PROPOSED'
            ? 'Proposed'
            : raw.status || 'Active';
  return {
    ...raw,
    id: raw.id,
    projectId: raw.projectId || 'PRJ-01',
    title: raw.title || raw.name || '',
    description: raw.description || raw.goal || '',
    status,
    targetDate: raw.targetDate || '2026-12-30',
    linkedIssueIds: raw.linkedIssueIds || raw.linkedIssueKeys || [],
  };
}

const NOTIF_TIME_EN_MAP = {
  'Vừa xong': 'Just now',
  '15 phút trước': '15 mins ago',
  '1 giờ trước': '1 hour ago',
  '2 giờ trước': '2 hours ago',
  'Hôm qua': 'Yesterday',
};

function formatRelativeTime(createdAt) {
  const diffSec = Math.max(0, Math.floor((Date.now() - Number(createdAt)) / 1000));
  if (diffSec < 60) return { vi: 'Vừa xong', en: 'Just now' };
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return { vi: `${diffMin} phút trước`, en: `${diffMin} mins ago` };
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return { vi: `${diffHour} giờ trước`, en: `${diffHour} hours ago` };
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return { vi: 'Hôm qua', en: 'Yesterday' };
  return { vi: `${diffDay} ngày trước`, en: `${diffDay} days ago` };
}

function normalizeNotification(raw) {
  const seedMatch = DEFAULT_NOTIFICATIONS.find((n) => n.id === raw.id);
  let viTime = raw.time || seedMatch?.time || 'Vừa xong';
  let enTime = raw.timeEn || seedMatch?.timeEn || NOTIF_TIME_EN_MAP[viTime] || viTime;
  if (typeof raw.createdAt === 'number' && !Number.isNaN(raw.createdAt)) {
    const formatted = formatRelativeTime(raw.createdAt);
    viTime = formatted.vi;
    enTime = formatted.en;
  }
  return {
    ...raw,
    id: raw.id,
    title: raw.title || seedMatch?.title || '',
    titleEn: raw.titleEn || seedMatch?.titleEn || raw.title || '',
    message: raw.message || raw.desc || seedMatch?.desc || '',
    messageEn: raw.messageEn || seedMatch?.messageEn || raw.message || raw.desc || '',
    time: viTime,
    timeEn: enTime,
    targetId: raw.targetId || raw.issueKey || seedMatch?.issueKey || null,
    targetType: raw.targetType || 'TASK',
  };
}

function normalizeMessages(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === 'object') {
    const out = [];
    Object.entries(raw).forEach(([projectId, list]) => {
      if (Array.isArray(list)) {
        list.forEach((m, idx) => {
          out.push({
            id: m.id || `MSG-${projectId}-${idx}`,
            projectId,
            sender: m.sender || m.author || 'Member',
            text: m.text || '',
            time: m.time || '09:00',
          });
        });
      }
    });
    return out;
  }
  return [];
}

function normalizeTask(raw, fallback = null) {
  const base = fallback || {};
  const issueKey = raw.issueKey || base.issueKey || raw.id || base.id;
  let parsedChecklistJson = null;
  if (typeof raw.checklistJson === 'string' && raw.checklistJson.trim()) {
    try {
      const parsed = JSON.parse(raw.checklistJson);
      if (Array.isArray(parsed)) parsedChecklistJson = parsed;
    } catch {
      // ignore malformed checklistJson
    }
  }
  const rawChecklist =
    (Array.isArray(raw.acceptanceCriteria) && raw.acceptanceCriteria.length > 0 ? raw.acceptanceCriteria : null) ||
    (Array.isArray(raw.checklist) && raw.checklist.length > 0 ? raw.checklist : null) ||
    parsedChecklistJson ||
    base.acceptanceCriteria ||
    base.checklist ||
    [];
  const acceptanceCriteria = rawChecklist.map((ac, idx) => ({
    id: ac.id || `AC-${issueKey}-${idx}`,
    text: ac.text,
    done: Boolean(ac.done),
  }));

  const rawPriority = String(raw.priority || base.priority || 'Medium').toLowerCase();
  const priority =
    rawPriority === 'urgent' || rawPriority === 'critical'
      ? 'Critical'
      : rawPriority === 'high'
        ? 'High'
        : rawPriority === 'low'
          ? 'Low'
          : 'Medium';

  const repoName = raw.repo || base.repo || '';
  const defaultPr =
    issueKey === 'BGO-103'
      ? 'https://github.com/Thaihoang2006/bgo-frontend-sunset/pull/14'
      : issueKey === 'AI-202'
        ? 'https://github.com/Thaihoang2006/chess-ai-recommender/pull/13'
        : issueKey === 'BK-302'
          ? 'https://github.com/Thaihoang2006/book-management-oop/pull/12'
          : '';

  return {
    ...base,
    ...raw,
    id: issueKey,
    dbId: raw.dbId || (typeof raw.id === 'number' || /^\d+$/.test(String(raw.id)) ? raw.id : base.dbId || raw.id),
    issueKey,
    projectId: raw.projectId || base.projectId || 'PRJ-01',
    sprintId: raw.sprintId !== undefined && raw.sprintId !== null && raw.sprintId !== '' ? String(raw.sprintId) : base.sprintId || '',
    epicId: raw.epicId || raw.epicKey || base.epicId || base.epicKey || '',
    type: String(raw.type || raw.issueType || base.type || base.issueType || 'TASK').toUpperCase(),
    title: raw.title || base.title || 'Untitled',
    description: raw.description || base.description || '',
    status: normalizeWorkflowStage(raw.status || base.status || 'TODO'),
    priority,
    storyPoints: Number(raw.storyPoints ?? base.storyPoints ?? 3),
    assignee: raw.assignee || raw.assignedTo || base.assignee || base.assignedTo || 'Thái Hoàng Nguyễn',
    dueDate: raw.dueDate || base.dueDate || '2026-11-15',
    repoId:
      raw.repoId ||
      base.repoId ||
      (repoName.includes('frontend')
        ? 'REPO-02'
        : repoName.includes('chess')
          ? 'REPO-03'
          : repoName.includes('book')
            ? 'REPO-04'
            : repoName
              ? 'REPO-01'
              : ''),
    branchName: raw.branchName || raw.branch || base.branchName || base.branch || '',
    prUrl: normalizeExternalUrl(raw.prUrl || base.prUrl || defaultPr),
    acceptanceCriteria,
    comments: (() => {
      if (Array.isArray(raw.comments)) return raw.comments;
      if (typeof raw.commentsJson === 'string' && raw.commentsJson.trim()) {
        try {
          const parsed = JSON.parse(raw.commentsJson);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          // ignore malformed commentsJson
        }
      }
      if (Array.isArray(base.comments)) return base.comments;
      return [];
    })(),
  };
}

function buildSeedWorkspace() {
  return {
    projects: DEFAULT_PROJECTS.map(normalizeProject),
    courses: DEFAULT_COURSES,
    epics: DEFAULT_EPICS.map(normalizeEpic),
    sprints: DEFAULT_SPRINTS.map((s) => ({ ...s, name: cleanSprintName(s.name) })),
    tasks: DEFAULT_TASKS.map((t) => normalizeTask(t)),
    repositories: DEFAULT_REPOSITORIES.map(normalizeRepo),
    commits: DEFAULT_COMMITS.map(normalizeCommit),
    pullRequests: DEFAULT_PULL_REQUESTS.map(normalizePr),
    initiatives: DEFAULT_INITIATIVES.map(normalizeInitiative),
    members: DEFAULT_MEMBERS,
    notifications: DEFAULT_NOTIFICATIONS.map(normalizeNotification),
    events: DEFAULT_CALENDAR_EVENTS,
    messages: normalizeMessages(DEFAULT_MESSAGES),
    selectedProjectId: 'PRJ-01',
    selectedSprintId: 'SPR-02',
    projectSettings: {
      autoAssignWorkflow: true,
      requireGitPrBeforeReview: true,
      dailyReminderHour: '09:00',
    },
  };
}

function safeDecodeParam(val) {
  if (!val) return '';
  const str = String(val);
  try {
    if (str.includes('%40') || str.includes('%20') || str.includes('%2B') || str.includes('%25')) {
      return decodeURIComponent(str.replace(/\+/g, ' '));
    }
  } catch {
    // ignore
  }
  return str;
}

function parseHashRoute() {
  const rawHash = window.location.hash || '';
  const searchParams = new URLSearchParams(window.location.search || '');

  const cleaned = rawHash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = cleaned.split('?');
  const hashParams = new URLSearchParams(queryPart || '');

  const oauthToken = hashParams.get('token') || searchParams.get('token');
  if (pathPart === 'auth-callback' || oauthToken) {
    return {
      isAuthCallback: true,
      token: oauthToken || '',
      email: safeDecodeParam(hashParams.get('email') || searchParams.get('email') || 'thaihoang2006@gmail.com'),
      name: safeDecodeParam(hashParams.get('name') || searchParams.get('name') || 'Thái Hoàng Nguyễn'),
      role: safeDecodeParam(hashParams.get('role') || searchParams.get('role') || 'LEADER'),
      tab: 'dashboard',
      param: null,
    };
  }

  const normalizedPath = ROUTE_ALIASES[pathPart] || pathPart || 'dashboard';
  const tab = VALID_TABS.has(normalizedPath) ? normalizedPath : 'dashboard';
  const param = hashParams.get('id') || hashParams.get('project') || hashParams.get('repo') || null;
  return { isAuthCallback: false, tab, param };
}

function loadInitialSession() {
  try {
    const parsedRoute = parseHashRoute();
    if (parsedRoute.isAuthCallback && parsedRoute.token) {
      const oauthSession = {
        email: parsedRoute.email,
        name: parsedRoute.name,
        role: parsedRoute.role,
        avatar: null,
        provider: 'google',
      };
      api.setToken(parsedRoute.token);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(SESSION_KEY, JSON.stringify(oauthSession));
      window.history.replaceState(null, '', `${window.location.pathname}#/dashboard`);
      return oauthSession;
    }
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      if (!api.getToken()) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return null;
}

function loadInitialWorkspace() {
  let savedSession = null;
  try {
    const rawSess = localStorage.getItem(SESSION_KEY);
    if (rawSess) savedSession = JSON.parse(rawSess);
  } catch {
    // ignore
  }
  const isCustomSavedUser = Boolean(
    savedSession?.email && !SEEDED_USERNAMES.has(String(savedSession.email).toLowerCase())
  );
  const seed = isCustomSavedUser ? buildEmptyWorkspaceForUser(savedSession) : buildSeedWorkspace();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...seed,
        ...parsed,
        projects: Array.isArray(parsed.projects) && parsed.projects.length ? parsed.projects.map(normalizeProject) : seed.projects,
        epics: Array.isArray(parsed.epics) && parsed.epics.length ? parsed.epics.map(normalizeEpic) : seed.epics,
        tasks: Array.isArray(parsed.tasks) && parsed.tasks.length ? parsed.tasks.map((t) => normalizeTask(t)) : seed.tasks,
        repositories: Array.isArray(parsed.repositories) && parsed.repositories.length ? parsed.repositories.map(normalizeRepo) : seed.repositories,
        initiatives: Array.isArray(parsed.initiatives) && parsed.initiatives.length ? parsed.initiatives.map(normalizeInitiative) : seed.initiatives,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications.map(normalizeNotification) : seed.notifications,
        messages: normalizeMessages(parsed.messages || seed.messages),
      };
    }
  } catch {
    // ignore
  }
  return seed;
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { isEn } = useLanguage();
  const [session, setSession] = useState(loadInitialSession);
  const [workspace, setWorkspace] = useState(loadInitialWorkspace);
  const [route, setRoute] = useState(() => {
    const parsed = parseHashRoute();
    return { tab: parsed.tab, param: parsed.param };
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [drawerTaskId, setDrawerTaskId] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // ignore
    }
  }, [workspace]);

  // Đồng bộ avatar đã lưu trong MySQL khi đăng nhập (Google OAuth2 / JWT) hoặc tải lại trang
  useEffect(() => {
    if (!session?.email || !api.getToken()) return undefined;
    let cancelled = false;
    api
      .getMe()
      .then((me) => {
        if (cancelled || !me) return;
        const serverAvatar = me.avatar || null;
        setSession((prev) => {
          if (!prev || prev.avatar === serverAvatar) return prev;
          const updated = { ...prev, avatar: serverAvatar };
          try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [session?.email]);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHashRoute();
      if (parsed.isAuthCallback && parsed.token) {
        const oauthSession = {
          email: parsed.email,
          name: parsed.name,
          role: parsed.role,
          avatar: null,
          provider: 'google',
        };
        api.setToken(parsed.token);
        localStorage.removeItem(STORAGE_KEY);
        localStorage.setItem(SESSION_KEY, JSON.stringify(oauthSession));
        const isSeededAccount = SEEDED_USERNAMES.has(String(parsed.email || '').toLowerCase());
        setWorkspace(isSeededAccount ? buildSeedWorkspace() : buildEmptyWorkspaceForUser(oauthSession));
        setSession(oauthSession);
        window.location.hash = '#/dashboard';
        return;
      }
      setRoute({ tab: parsed.tab, param: parsed.param });
      setMobileSidebarOpen(false);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((tab, param = null) => {
    const normalized = ROUTE_ALIASES[tab] || tab;
    const nextHash = param ? `#/${normalized}?id=${encodeURIComponent(param)}` : `#/${normalized}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute({ tab: normalized, param });
    }
    setMobileSidebarOpen(false);
  }, []);

  const logout = useCallback(() => {
    api.setToken(null);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setWorkspace(buildSeedWorkspace());
    setDrawerTaskId(null);
    setActiveModal(null);
    window.location.hash = '#/login';
  }, []);

  const loginWithGoogle = useCallback(() => {
    const backendOrigin =
      window.location.port === '5173' ? 'http://localhost:8081' : window.location.origin;
    window.location.href = `${backendOrigin}/oauth2/authorization/google`;
  }, []);

  const applyLocalAuthResponse = useCallback((res) => {
    const nextSession = {
      email: res.username,
      name: res.fullName || res.username,
      role: res.role || 'ROLE_STUDENT',
      studentId: res.studentId || '',
      department: res.department || '',
      avatar: res.avatar || null,
      provider: 'local',
    };
    api.setToken(res.token);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    const isSeededAccount = SEEDED_USERNAMES.has(String(res.username || '').toLowerCase());
    setWorkspace(isSeededAccount ? buildSeedWorkspace() : buildEmptyWorkspaceForUser(nextSession));
    setSession(nextSession);
    window.location.hash = '#/dashboard';
    return nextSession;
  }, []);

  const loginWithCredentials = useCallback(
    async (username, password) => {
      const res = await api.login(username, password);
      const nextSession = applyLocalAuthResponse(res);
      showToast(isEn ? 'Signed in successfully.' : 'Đăng nhập thành công.', 'success');
      return nextSession;
    },
    [applyLocalAuthResponse, isEn, showToast]
  );

  const registerAccount = useCallback(
    async (payload) => {
      const res = await api.register(payload);
      const nextSession = applyLocalAuthResponse(res);
      showToast(isEn ? 'Account created successfully.' : 'Tạo tài khoản thành công.', 'success');
      return nextSession;
    },
    [applyLocalAuthResponse, isEn, showToast]
  );

  const syncFromBackend = useCallback(async ({ silentAuthError = false } = {}) => {
    if (!session || !api.getToken()) return;
    try {
      const [projectsRes, tasksRes, sprintsRes, reposRes, notifsRes, invitesRes] = await Promise.all([
        api.getProjects(),
        api.getTasks(),
        api.getSprints(),
        api.getRepositories(),
        api.getNotifications().catch(() => []),
        api.getPendingInvitations().catch(() => []),
      ]);

      const remoteNotifications = Array.isArray(notifsRes)
        ? notifsRes.map(normalizeNotification)
        : [];
      const remoteInvitations = Array.isArray(invitesRes) ? invitesRes : [];

      const backendProjects = Array.isArray(projectsRes) ? projectsRes : [];
      const [memberEntries, chatEntries] = await Promise.all([
        Promise.all(
          backendProjects.map(async (rp) => {
            try {
              const list = await api.getProjectMembers(rp.id);
              return [rp.id, Array.isArray(list) ? list.map(normalizeMember) : []];
            } catch {
              return [rp.id, []];
            }
          })
        ),
        Promise.all(
          backendProjects.map(async (rp) => {
            try {
              const msgs = await api.getChatMessages(rp.id);
              return [rp.id, Array.isArray(msgs) ? msgs : null];
            } catch {
              return [rp.id, null];
            }
          })
        ),
      ]);
      const membersByProjectId = new Map(memberEntries);
      const chatsByProjectId = new Map(chatEntries);

      const currentEmail = String(session?.email || '').trim().toLowerCase();
      const currentName = String(session?.name || '').trim().toLowerCase();
      const isCustomUser = Boolean(currentEmail && !SEEDED_USERNAMES.has(currentEmail));

      setWorkspace((prev) => {
        if (isCustomUser) {
          const prevProjectsById = new Map(
            (Array.isArray(prev.projects) ? prev.projects : []).map((p) => [p.id, p])
          );
          const nextProjectsById = new Map();
          backendProjects.forEach((rp) => {
            const norm = normalizeProject(rp);
            const prevProj = prevProjectsById.get(norm.id);
            const remoteMembers = membersByProjectId.get(norm.id) || [];
            const myRemoteMember = remoteMembers.find(
              (m) =>
                (currentEmail && String(m.email || '').trim().toLowerCase() === currentEmail) ||
                (currentName && String(m.name || '').trim().toLowerCase() === currentName)
            );
            if (myRemoteMember && String(myRemoteMember.status).toUpperCase() === 'PENDING') {
              return;
            }
            const isOwnerByUsername = Boolean(
              currentEmail && norm.leaderUsername && String(norm.leaderUsername).trim().toLowerCase() === currentEmail
            );
            const myRole = isOwnerByUsername ? 'LEADER' : myRemoteMember?.role || 'MEMBER';
            const mergedMembers =
              remoteMembers.length > 0
                ? remoteMembers
                : Array.isArray(prevProj?.members) && prevProj.members.length > 0
                  ? prevProj.members
                  : [buildSelfMember(session, myRole)];
            nextProjectsById.set(norm.id, {
              ...(prevProj || {}),
              ...norm,
              myRole,
              leaderName: norm.leaderName || prevProj?.leaderName || session?.name || session?.email || '',
              members: mergedMembers,
              memberCount: mergedMembers.length,
            });
          });
          const nextProjects = Array.from(nextProjectsById.values());
          const allowedProjectIds = new Set(nextProjects.map((p) => p.id));

          const nextSprints = Array.isArray(sprintsRes)
            ? sprintsRes
                .filter((rs) => allowedProjectIds.has(rs.projectId))
                .map((rs) => ({ ...rs, name: cleanSprintName(rs.name) }))
            : [];

          const nextTasks = Array.isArray(tasksRes)
            ? tasksRes
                .filter((rt) => allowedProjectIds.has(rt.projectId))
                .map((rt) => normalizeTask(rt))
            : [];

          const nextRepos = Array.isArray(reposRes)
            ? reposRes
                .filter((rr) => allowedProjectIds.has(rr.projectId))
                .map((rr) => normalizeRepo(rr))
            : [];

          const selectedProjectId = allowedProjectIds.has(prev.selectedProjectId)
            ? prev.selectedProjectId
            : nextProjects[0]?.id || '';
          const activeMembers =
            nextProjects.find((p) => p.id === selectedProjectId)?.members || [buildSelfMember(session, 'MEMBER')];

          const mergedIds = new Set(remoteNotifications.map((n) => n.id));
          const localOnlyNotifs = (prev.notifications || []).filter((n) => !mergedIds.has(n.id));

          return {
            ...prev,
            projects: nextProjects,
            courses: Array.isArray(prev.courses)
              ? prev.courses.filter((c) => !['CRS-01', 'CRS-02', 'CRS-03'].includes(c.id))
              : [],
            sprints: nextSprints,
            tasks: nextTasks,
            repositories: nextRepos,
            members: activeMembers,
            invitations: remoteInvitations,
            initiatives: Array.isArray(prev.initiatives)
              ? prev.initiatives.filter((i) => allowedProjectIds.has(i.projectId))
              : [],
            commits: [],
            pullRequests: [],
            messages: Array.isArray(prev.messages)
              ? prev.messages.filter((m) => allowedProjectIds.has(m.projectId))
              : [],
            notifications: [...remoteNotifications, ...localOnlyNotifs],
            events: Array.isArray(prev.events) ? prev.events : [],
            selectedProjectId,
            selectedSprintId:
              prev.selectedSprintId === 'ALL' ||
              prev.selectedSprintId === 'UNASSIGNED' ||
              (prev.selectedSprintId && nextSprints.some((s) => s.id === prev.selectedSprintId))
                ? prev.selectedSprintId
                : nextSprints.find((s) => s.projectId === selectedProjectId)?.id || '',
          };
        }

        const next = { ...prev, invitations: remoteInvitations };

        if (backendProjects.length > 0) {
          const byId = new Map(prev.projects.map((p) => [p.id, p]));
          backendProjects.forEach((rp) => {
            const norm = normalizeProject(rp);
            const remoteMembers = membersByProjectId.get(norm.id) || [];
            if (byId.has(norm.id)) {
              const existing = byId.get(norm.id);
              const mergedMembers = remoteMembers.length > 0 ? remoteMembers : existing.members;
              byId.set(norm.id, {
                ...existing,
                ...norm,
                members: mergedMembers,
                memberCount: Array.isArray(mergedMembers) && mergedMembers.length ? mergedMembers.length : norm.memberCount,
              });
            } else {
              byId.set(norm.id, {
                ...norm,
                members: remoteMembers,
                memberCount: remoteMembers.length || norm.memberCount,
              });
            }
          });
          next.projects = Array.from(byId.values());
          if (!next.selectedProjectId && next.projects[0]) {
            next.selectedProjectId = next.projects[0].id;
          }
          const activeProj = next.projects.find((p) => p.id === next.selectedProjectId);
          if (activeProj?.members?.length) {
            next.members = activeProj.members;
          }
        }

        if (Array.isArray(sprintsRes) && sprintsRes.length > 0) {
          const byId = new Map(prev.sprints.map((s) => [s.id, s]));
          sprintsRes.forEach((rs) => {
            if (byId.has(rs.id)) {
              byId.set(rs.id, { ...byId.get(rs.id), ...rs, name: cleanSprintName(rs.name) });
            } else {
              byId.set(rs.id, { ...rs, name: cleanSprintName(rs.name) });
            }
          });
          next.sprints = Array.from(byId.values());
        }

        if (Array.isArray(tasksRes) && tasksRes.length > 0) {
          const byKey = new Map(prev.tasks.map((t) => [t.issueKey || t.id, t]));
          tasksRes.forEach((rt) => {
            const match =
              byKey.get(rt.issueKey) ||
              byKey.get(rt.id) ||
              prev.tasks.find((seed) => seed.dbId === rt.id || seed.title === rt.title);
            const merged = normalizeTask(rt, match);
            byKey.set(merged.id, merged);
          });
          next.tasks = Array.from(byKey.values());
        }

        if (Array.isArray(reposRes) && reposRes.length > 0) {
          const byId = new Map(prev.repositories.map((r) => [r.id, r]));
          reposRes.forEach((rr) => {
            const norm = normalizeRepo(rr);
            byId.set(norm.id, { ...(byId.get(norm.id) || {}), ...norm });
          });
          next.repositories = Array.from(byId.values());
        }

        if (remoteNotifications.length > 0) {
          const seenIds = new Set(remoteNotifications.map((n) => n.id));
          const localOnly = prev.notifications.filter((n) => !seenIds.has(n.id));
          next.notifications = [...remoteNotifications, ...localOnly];
        }

        if (chatsByProjectId.size > 0) {
          const fetchedMsgs = [];
          const syncedPids = new Set();
          chatsByProjectId.forEach((msgs, pid) => {
            if (!Array.isArray(msgs)) return;
            syncedPids.add(pid);
            msgs.forEach((m, idx) => {
              fetchedMsgs.push({
                id: m.id || `MSG-${pid}-${idx}`,
                projectId: m.projectId || pid,
                sender: m.senderName || m.senderUsername || m.sender || 'Thành viên',
                text: m.content || m.text || '',
                time: m.sentAt
                  ? new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : m.time || '09:00',
              });
            });
          });
          if (syncedPids.size > 0) {
            const otherMsgs = (prev.messages || []).filter((m) => !syncedPids.has(m.projectId));
            next.messages = [...otherMsgs, ...fetchedMsgs];
          }
        }

        return next;
      });
    } catch (err) {
      if (!silentAuthError && (err?.status === 401 || err?.status === 403)) {
        showToast(
          isEn ? 'Session expired. Please sign in again.' : 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.',
          'error'
        );
        api.setToken('');
        setSession(null);
        navigate('login');
      }
    }
  }, [session, isEn, showToast, navigate]);

  // Initial hydrate + realtime 4s polling + window focus sync
  useEffect(() => {
    if (!session || !api.getToken()) return;
    syncFromBackend({ silentAuthError: false });
    const onFocus = () => {
      if (document.visibilityState === 'visible') {
        syncFromBackend({ silentAuthError: true });
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncFromBackend({ silentAuthError: true });
      }
    }, 4000);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
      window.clearInterval(timer);
    };
  }, [session, syncFromBackend]);

  const setSelectedProjectId = useCallback((projectId) => {
    setWorkspace((prev) => {
      const projectSprints = prev.sprints.filter((s) => s.projectId === projectId);
      const activeOrFirst =
        projectSprints.find((s) => s.status === 'ACTIVE') || projectSprints[0] || null;
      const targetProj = prev.projects.find((p) => p.id === projectId);
      const nextMembers =
        Array.isArray(targetProj?.members) && targetProj.members.length > 0
          ? targetProj.members
          : prev.members;
      return {
        ...prev,
        selectedProjectId: projectId,
        selectedSprintId: activeOrFirst ? activeOrFirst.id : '',
        members: nextMembers,
      };
    });
  }, []);

  const setSelectedSprintId = useCallback((sprintId) => {
    setWorkspace((prev) => ({ ...prev, selectedSprintId: sprintId }));
  }, []);

  const openDrawer = useCallback((taskId) => setDrawerTaskId(taskId), []);
  const closeDrawer = useCallback(() => setDrawerTaskId(null), []);
  const openModal = useCallback((type, payload = null) => setActiveModal({ type, payload }), []);
  const closeModal = useCallback(() => setActiveModal(null), []);

  const pushNotification = useCallback((notif) => {
    setWorkspace((prev) => ({
      ...prev,
      notifications: [
        {
          id: `NTF-${Date.now()}`,
          title: notif.title,
          titleEn: notif.titleEn || notif.title,
          message: notif.message,
          messageEn: notif.messageEn || notif.message,
          time: 'Vừa xong',
          timeEn: 'Just now',
          unread: true,
          type: notif.type || 'info',
          targetId: notif.targetId || null,
        },
        ...prev.notifications,
      ],
    }));
  }, []);

  // Strict 5-step sequential workflow transition
  const transitionTaskStatus = useCallback(
    async (taskId, targetStatusRaw, note = '') => {
      const targetTask = workspace.tasks.find(
        (t) => String(t.id) === String(taskId) || String(t.issueKey) === String(taskId)
      );
      if (!targetTask) return false;

      const validation = validateTaskStepTransition(targetTask, targetStatusRaw, isEn);
      if (!validation.allowed) {
        showToast(validation.reason, 'error');
        return false;
      }
      if (validation.same) return false;

      const targetProject = workspace.projects.find((p) => p.id === targetTask.projectId);
      const perm = canUserTransitionTask(targetTask, targetStatusRaw, session, targetProject, isEn);
      if (!perm.allowed) {
        showToast(perm.reason, 'error');
        return false;
      }

      const fromStage = validation.current;
      const nextStatus = validation.target;
      const fromLabel = getWorkflowStageLabel(fromStage, isEn);
      const toLabel = getWorkflowStageLabel(nextStatus, isEn);

      setWorkspace((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          String(t.id) === String(targetTask.id)
            ? {
                ...t,
                status: nextStatus,
                reworkReason:
                  nextStatus === 'DOING' &&
                  (fromStage === 'TESTING' || fromStage === 'IN_REVIEW')
                    ? note || t.reworkReason
                    : t.reworkReason,
              }
            : t
        ),
      }));

      showToast(
        isEn
          ? `${targetTask.id} moved: ${fromLabel} → ${toLabel}`
          : `Đã chuyển ${targetTask.id}: ${fromLabel} → ${toLabel}`,
        'success'
      );

      pushNotification({
        title: `Cập nhật trạng thái ${targetTask.id}`,
        titleEn: `Status updated for ${targetTask.id}`,
        message: `${targetTask.title} đã chuyển từ ${getWorkflowStageLabel(fromStage, false)} sang ${getWorkflowStageLabel(nextStatus, false)}.`,
        messageEn: `${targetTask.title} moved from ${getWorkflowStageLabel(fromStage, true)} to ${getWorkflowStageLabel(nextStatus, true)}.`,
        type: nextStatus === 'DONE' ? 'success' : 'info',
        targetId: targetTask.id,
      });

      // Silent backend persistence if authenticated with real JWT
      try {
        if (targetTask.camundaTaskId) {
          if (fromStage === 'DOING' && nextStatus === 'IN_REVIEW') {
            await api.submitTaskForApproval(targetTask.dbId || targetTask.id, targetTask.prUrl || '', note);
          } else if (fromStage === 'IN_REVIEW' && nextStatus === 'TESTING') {
            await api.reviewTask(targetTask.camundaTaskId, true, note || 'Approved');
          } else if (fromStage === 'IN_REVIEW' && nextStatus === 'DOING') {
            await api.reviewTask(targetTask.camundaTaskId, false, note || 'Returned for fixes');
          } else if (fromStage === 'TESTING' && nextStatus === 'DONE') {
            await api.qaTestTask(targetTask.camundaTaskId, true, note || 'QA Passed');
          } else if (fromStage === 'TESTING' && nextStatus === 'DOING') {
            await api.qaTestTask(targetTask.camundaTaskId, false, note || 'QA Failed');
          }
        } else {
          await api.updateTaskStatus(targetTask.dbId || targetTask.id, nextStatus);
        }
      } catch (err) {
        if (err?.status === 400 || err?.status === 403) {
          setWorkspace((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) =>
              String(t.id) === String(targetTask.id) ? { ...t, status: fromStage } : t
            ),
          }));
          showToast(err.message, 'error');
          return false;
        }
      }

      return true;
    },
    [workspace.tasks, isEn, showToast, pushNotification]
  );

  const addTask = useCallback(
    async (taskInput) => {
      const targetProjId = String(taskInput?.projectId || '').trim();
      const proj = workspace.projects.find((p) => p.id === targetProjId);
      if (!targetProjId || !proj) {
        const msg = isEn
          ? 'Please create or join a project before creating a task.'
          : 'Bạn cần tạo hoặc tham gia dự án trước khi tạo công việc.';
        showToast(msg, 'error');
        throw new Error(msg);
      }
      if (!canManageProject(proj, session)) {
        const msg = isEn
          ? 'Only Project Owner or Deputy Lead can create new tasks.'
          : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền tạo công việc mới.';
        showToast(msg, 'error');
        throw new Error(msg);
      }
      const cleanTitle = String(taskInput?.title || '').trim();
      if (!cleanTitle) {
        const msg = isEn
          ? 'Issue title cannot be empty or whitespace only.'
          : 'Tiêu đề công việc không được để trống hoặc chỉ chứa khoảng trắng.';
        showToast(msg, 'error');
        throw new Error(msg);
      }
      const requestedAssignee = String(taskInput?.assignee || '').trim();
      if (requestedAssignee && Array.isArray(proj.members)) {
        const isPendingAssignee = proj.members.some(
          (m) =>
            String(m.status || '').toUpperCase() === 'PENDING' &&
            (String(m.email || '').trim().toLowerCase() === requestedAssignee.toLowerCase() ||
              String(m.name || '').trim().toLowerCase() === requestedAssignee.toLowerCase())
        );
        if (isPendingAssignee) {
          const msg = isEn
            ? 'Cannot assign task before the member accepts the project invitation.'
            : 'Thành viên này chưa đồng ý tham gia dự án, chưa thể giao việc.';
          showToast(msg, 'error');
          throw new Error(msg);
        }
      }

      const prefix =
        proj?.id === 'PRJ-01' ? 'BGO' : proj?.id === 'PRJ-02' ? 'AI' : proj?.id === 'PRJ-03' ? 'BK' : 'TSK';
      const todayIso = getLocalIsoDate(0);
      const defaultDue = getLocalIsoDate(14);
      const chosenDueDate = taskInput.dueDate || defaultDue;
      if (chosenDueDate < todayIso) {
        const msg = isEn
          ? `Due date cannot be earlier than today (${todayIso}).`
          : `Hạn hoàn thành không được trước ngày hôm nay (${todayIso}).`;
        showToast(msg, 'error');
        throw new Error(msg);
      }
      const uniqueTaskId = `${prefix}-${Date.now().toString().slice(-6)}`;

      const newTask = normalizeTask({
        id: uniqueTaskId,
        issueKey: uniqueTaskId,
        projectId: proj.id,
        sprintId: taskInput.sprintId || '',
        epicId: taskInput.epicId || '',
        type: taskInput.type || 'TASK',
        title: cleanTitle,
        description: taskInput.description || '',
        status: normalizeWorkflowStage(taskInput.status || 'TODO'),
        priority: taskInput.priority || 'Medium',
        storyPoints: Number(taskInput.storyPoints) || 3,
        assignee: taskInput.assignee || session?.name || 'Thái Hoàng Nguyễn',
        dueDate: chosenDueDate,
        repoId: taskInput.repoId || '',
        branchName: taskInput.branchName || '',
        prUrl: taskInput.prUrl || '',
        acceptanceCriteria: [
          { id: `AC-${Date.now()}-1`, text: 'Hoàn thành nghiệp vụ & kiểm thử cơ bản', done: false },
        ],
        comments: [],
      });

      let savedTask = newTask;
      try {
        const created = await api.createTask({
          ...newTask,
          issueType: newTask.type,
          epicKey: newTask.epicId,
          assignedTo: newTask.assignee,
          assignedBy: session?.email || session?.name || '',
          checklistJson: JSON.stringify(newTask.acceptanceCriteria || []),
        });
        if (created && created.id) {
          savedTask = normalizeTask({ ...newTask, ...created });
        }
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          const msg =
            err?.message ||
            (isEn ? 'You do not have permission to create tasks.' : 'Bạn không có quyền tạo công việc này.');
          showToast(msg, 'error');
          throw err;
        }
      }

      setWorkspace((prev) => ({
        ...prev,
        tasks: [savedTask, ...prev.tasks],
      }));

      showToast(isEn ? `Created issue ${savedTask.id}` : `Đã tạo công việc ${savedTask.id}`, 'success');
      return savedTask;
    },
    [workspace.projects, workspace.tasks, isEn, session, showToast]
  );

  const updateTask = useCallback(
    async (taskId, patch) => {
      const targetTask = workspace.tasks.find((t) => String(t.id) === String(taskId));
      const proj = workspace.projects.find((p) => p.id === (patch?.projectId || targetTask?.projectId));
      const isMgr = canManageProject(proj, session);

      if (!isMgr && targetTask) {
        if (!isTaskAssignee(targetTask, session)) {
          const msg = isEn
            ? 'You can only update your own assigned tasks.'
            : 'Bạn chỉ được cập nhật công việc được giao cho mình.';
          showToast(msg, 'error');
          throw new Error(msg);
        }
        const safePatch = {
          ...(patch?.prUrl !== undefined ? { prUrl: normalizeExternalUrl(patch.prUrl) } : {}),
          ...(patch?.branchName !== undefined ? { branchName: patch.branchName } : {}),
          ...(patch?.repoId !== undefined ? { repoId: patch.repoId } : {}),
        };
        if (patch?.prUrl && !isValidExternalUrl(patch.prUrl)) {
          const msg = isEn
            ? 'Please enter a valid source URL (e.g. https://github.com/...).'
            : 'Vui lòng nhập đường dẫn link nguồn hợp lệ (VD: https://github.com/...).';
          showToast(msg, 'error');
          throw new Error(msg);
        }
        const targetDbId = targetTask.dbId || targetTask.id;
        setWorkspace((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (String(t.id) === String(taskId) ? { ...t, ...safePatch } : t)),
        }));
        showToast(isEn ? `Updated source link for ${taskId}` : `Đã cập nhật link nguồn ${taskId}`, 'success');
        try {
          await api.updateTask(targetDbId, safePatch);
        } catch (err) {
          if (err?.message) showToast(err.message, 'error');
        }
        return;
      }

      if (patch?.assignee !== undefined) {
        const candidate = String(patch.assignee || '').trim().toLowerCase();
        if (candidate && proj && Array.isArray(proj.members)) {
          const isPending = proj.members.some(
            (m) =>
              String(m.status || '').toUpperCase() === 'PENDING' &&
              (String(m.email || '').trim().toLowerCase() === candidate ||
                String(m.name || '').trim().toLowerCase() === candidate)
          );
          if (isPending) {
            const msg = isEn
              ? 'Cannot assign task before the member accepts the project invitation.'
              : 'Thành viên này chưa đồng ý tham gia dự án, chưa thể giao việc.';
            showToast(msg, 'error');
            throw new Error(msg);
          }
        }
      }
      if (patch?.dueDate !== undefined && String(patch.dueDate || '').trim()) {
        const todayIso = getLocalIsoDate(0);
        if (String(patch.dueDate).trim() < todayIso) {
          const msg = isEn
            ? `Due date cannot be earlier than today (${todayIso}).`
            : `Hạn hoàn thành không được trước ngày hôm nay (${todayIso}).`;
          showToast(msg, 'error');
          throw new Error(msg);
        }
      }
      const normalizedPatch = {
        ...patch,
        ...(patch.prUrl !== undefined ? { prUrl: normalizeExternalUrl(patch.prUrl) } : {}),
        ...(patch.assignee !== undefined ? { assignedTo: patch.assignee } : {}),
      };
      const targetDbId = targetTask?.dbId || targetTask?.id || taskId;
      try {
        await api.updateTask(targetDbId, normalizedPatch);
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          const msg =
            err?.message ||
            (isEn ? 'Could not update task.' : 'Không thể cập nhật công việc.');
          showToast(msg, 'error');
          throw err;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (String(t.id) === String(taskId) ? { ...t, ...normalizedPatch } : t)),
      }));
      showToast(isEn ? `Updated ${taskId}` : `Đã cập nhật ${taskId}`, 'success');
    },
    [workspace.tasks, workspace.projects, session, isEn, showToast]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      const targetTask = workspace.tasks.find((t) => String(t.id) === String(taskId));
      const proj = workspace.projects.find((p) => p.id === targetTask?.projectId);
      if (proj && !canManageProject(proj, session)) {
        showToast(
          isEn ? 'Only Project Owner or Deputy Lead can delete tasks.' : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền xóa công việc.',
          'error'
        );
        return false;
      }
      const targetDbId = targetTask?.dbId || taskId;
      try {
        await api.deleteTask(targetDbId);
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          showToast(err?.message || (isEn ? 'Could not delete task.' : 'Không thể xóa công việc.'), 'error');
          return false;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => String(t.id) !== String(taskId)),
      }));
      if (drawerTaskId === taskId) setDrawerTaskId(null);
      showToast(isEn ? `Deleted ${taskId}` : `Đã xóa công việc ${taskId}`, 'info');
      return true;
    },
    [workspace.tasks, workspace.projects, session, drawerTaskId, isEn, showToast]
  );

  const toggleTaskChecklistItem = useCallback(
    async (taskId, acId) => {
      const targetTask = workspace.tasks.find((t) => String(t.id) === String(taskId));
      const nextCriteria = (targetTask?.acceptanceCriteria || []).map((ac) =>
        ac.id === acId ? { ...ac, done: !ac.done } : ac
      );
      setWorkspace((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (String(t.id) !== String(taskId)) return t;
          const updated = (t.acceptanceCriteria || []).map((ac) =>
            ac.id === acId ? { ...ac, done: !ac.done } : ac
          );
          return {
            ...t,
            acceptanceCriteria: updated,
          };
        }),
      }));
      if (targetTask) {
        try {
          await api.updateTask(targetTask.dbId || targetTask.id, {
            checklistJson: JSON.stringify(nextCriteria),
          });
        } catch {
          // Keep optimistic checklist update if offline
        }
      }
    },
    [workspace.tasks]
  );

  const addTaskComment = useCallback(
    async (taskId, text) => {
      if (!text || !text.trim()) return;
      const author = session?.name || session?.username || 'Thành viên';
      const newComment = {
        author,
        text: text.trim(),
        time: isEn ? 'Just now' : 'Vừa xong',
      };
      const targetTask = workspace.tasks.find((t) => String(t.id) === String(taskId));
      const nextComments = [...(targetTask?.comments || []), newComment];
      setWorkspace((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          String(t.id) === String(taskId)
            ? { ...t, comments: nextComments }
            : t
        ),
      }));
      if (targetTask) {
        try {
          await api.updateTask(targetTask.dbId || targetTask.id, {
            commentsJson: JSON.stringify(nextComments),
            commentsCount: nextComments.length,
          });
        } catch {
          // Keep optimistic comment if offline
        }
      }
      showToast(isEn ? 'Comment added' : 'Đã gửi bình luận', 'success');
    },
    [session, workspace.tasks, isEn, showToast]
  );

  const addProjectMember = useCallback(
    async (projectId, memberInput, options = {}) => {
      const targetProjId = projectId || workspace.selectedProjectId;
      const cleanUsername = String(memberInput?.username || '').trim();
      if (!targetProjId || !cleanUsername) {
        throw new Error(isEn ? 'Please enter member email or username.' : 'Vui lòng nhập email hoặc tài khoản thành viên.');
      }

      const targetProj = workspace.projects.find((p) => p.id === targetProjId);
      const currentMembers = Array.isArray(targetProj?.members) ? targetProj.members : [];
      const duplicate = currentMembers.some(
        (m) => String(m.email || '').toLowerCase() === cleanUsername.toLowerCase()
      );
      if (duplicate) {
        throw new Error(isEn ? 'This member is already in the project.' : 'Thành viên này đã có trong dự án.');
      }

      const payload = {
        username: cleanUsername,
        fullName: String(memberInput?.fullName || '').trim() || cleanUsername,
        studentId: String(memberInput?.studentId || '').trim(),
        roleInGroup: String(memberInput?.roleInGroup || 'MEMBER').toUpperCase(),
        status: memberInput?.status || 'PENDING',
      };

      const created = await api.addProjectMember(targetProjId, payload);
      const norm = normalizeMember(created || payload);

      setWorkspace((prev) => {
        let nextActiveMembers = prev.members;
        const nextProjects = prev.projects.map((p) => {
          if (p.id !== targetProjId) return p;
          const prevMembers = Array.isArray(p.members) ? p.members : [];
          const updatedMembers = [...prevMembers, norm];
          if (prev.selectedProjectId === targetProjId) {
            nextActiveMembers = updatedMembers;
          }
          return {
            ...p,
            members: updatedMembers,
            memberCount: updatedMembers.length,
          };
        });
        const inviteNotif = {
          id: `NTF-INV-${Date.now()}`,
          title: isEn
            ? `Invited ${norm.name} to project`
            : `Đã mời ${norm.name} vào dự án`,
          message: isEn
            ? `Sent project invite notification & email to ${norm.email}.`
            : `Đã gửi thông báo và email mời tham gia tới ${norm.email}.`,
          type: 'success',
          unread: true,
          time: isEn ? 'Just now' : 'Vừa xong',
          targetId: targetProjId,
          targetType: 'PROJECT',
        };
        return {
          ...prev,
          projects: nextProjects,
          members: nextActiveMembers,
          notifications: [inviteNotif, ...prev.notifications],
        };
      });

      if (!options.silentToast) {
        showToast(
          isEn
            ? `Added "${norm.name}" and sent email notification`
            : `Đã thêm thành viên "${norm.name}" và gửi thông báo qua email`,
          'success'
        );
      }
      return norm;
    },
    [workspace.projects, workspace.selectedProjectId, isEn, showToast]
  );

  const respondToInvitation = useCallback(
    async (projectId, memberId, accept) => {
      await api.respondToInvitation(projectId, memberId, accept);
      setWorkspace((prev) => ({
        ...prev,
        ...(accept ? { selectedProjectId: projectId } : {}),
        invitations: (prev.invitations || []).filter(
          (inv) => !(inv.projectId === projectId && inv.memberId === memberId)
        ),
        notifications: (prev.notifications || []).map((n) =>
          String(n.targetType || '').toUpperCase() === 'PROJECT' && String(n.targetId) === String(projectId)
            ? { ...n, unread: false }
            : n
        ),
      }));
      showToast(
        accept
          ? isEn
            ? 'Joined project!'
            : 'Đã đồng ý tham gia dự án!'
          : isEn
            ? 'Declined project invitation.'
            : 'Đã từ chối lời mời tham gia dự án.',
        accept ? 'success' : 'info'
      );
      await syncFromBackend({ silentAuthError: true });
    },
    [isEn, showToast, syncFromBackend]
  );

  const removeProjectMember = useCallback(
    async (projectId, memberId) => {
      const targetProjId = projectId || workspace.selectedProjectId;
      if (!targetProjId || !memberId) return false;
      try {
        await api.removeProjectMember(targetProjId, memberId);
      } catch (err) {
        if (err?.status === 403 || err?.status === 401) {
          showToast(err.message, 'error');
          return false;
        }
      }

      setWorkspace((prev) => {
        let nextActiveMembers = prev.members;
        const nextProjects = prev.projects.map((p) => {
          if (p.id !== targetProjId) return p;
          const prevMembers = Array.isArray(p.members) ? p.members : [];
          const updatedMembers = prevMembers.filter((m) => m.id !== memberId);
          if (prev.selectedProjectId === targetProjId) {
            nextActiveMembers = updatedMembers;
          }
          return {
            ...p,
            members: updatedMembers,
            memberCount: updatedMembers.length || 1,
          };
        });
        return {
          ...prev,
          projects: nextProjects,
          members: nextActiveMembers,
        };
      });
      showToast(isEn ? 'Member removed from project' : 'Đã xóa thành viên khỏi dự án', 'info');
      return true;
    },
    [workspace.selectedProjectId, isEn, showToast]
  );

  const updateProjectMemberRole = useCallback(
    async (projectId, memberId, nextRole) => {
      const targetProjId = projectId || workspace.selectedProjectId;
      const roleUpper = String(nextRole || 'MEMBER').toUpperCase();
      if (!targetProjId || !memberId) return false;
      const targetProj = workspace.projects.find((p) => p.id === targetProjId);
      if (targetProj && !isProjectLeaderOwner(targetProj, session)) {
        showToast(
          isEn ? 'Only the Project Owner can grant or revoke Deputy Lead.' : 'Chỉ Chủ dự án mới có quyền cấp hoặc thu hồi vai trò Phó dự án.',
          'error'
        );
        return false;
      }

      try {
        await api.updateProjectMemberRole(targetProjId, memberId, roleUpper);
      } catch (err) {
        showToast(err?.message || (isEn ? 'Could not update member role.' : 'Không thể cập nhật vai trò thành viên.'), 'error');
        return false;
      }

      setWorkspace((prev) => {
        let nextActiveMembers = prev.members;
        const nextProjects = prev.projects.map((p) => {
          if (p.id !== targetProjId) return p;
          let nextLeaderName = p.leaderName;
          let nextLeaderUsername = p.leaderUsername;
          const updatedMembers = (Array.isArray(p.members) ? p.members : []).map((m) => {
            const isTarget =
              m.id === memberId || String(m.email || '').toLowerCase() === String(memberId).toLowerCase();
            if (isTarget) {
              if (roleUpper === 'LEADER') {
                nextLeaderName = m.name || nextLeaderName;
                nextLeaderUsername = m.email || m.username || nextLeaderUsername;
              }
              return {
                ...m,
                role: roleUpper,
                specialty:
                  m.specialty === 'Thành viên' || m.specialty === 'Phó dự án'
                    ? roleUpper === 'DEPUTY'
                      ? 'Phó dự án'
                      : roleUpper === 'LEADER'
                        ? 'Trưởng nhóm'
                        : 'Thành viên'
                    : m.specialty,
              };
            }
            if (roleUpper === 'LEADER' && String(m.role || '').toUpperCase() === 'LEADER') {
              return { ...m, role: 'MEMBER', specialty: 'Thành viên' };
            }
            return m;
          });
          if (prev.selectedProjectId === targetProjId) {
            nextActiveMembers = updatedMembers;
          }
          return {
            ...p,
            leaderName: nextLeaderName,
            leaderUsername: nextLeaderUsername,
            members: updatedMembers,
          };
        });
        return {
          ...prev,
          projects: nextProjects,
          members: nextActiveMembers,
        };
      });

      showToast(
        roleUpper === 'DEPUTY'
          ? isEn
            ? 'Appointed as Deputy Lead.'
            : 'Đã cấp quyền Phó dự án.'
          : roleUpper === 'LEADER'
            ? isEn
              ? 'Transferred Project Owner role.'
              : 'Đã chuyển quyền Chủ dự án.'
            : isEn
              ? 'Deputy Lead role revoked.'
              : 'Đã thu hồi quyền Phó dự án về Thành viên.',
        'success'
      );
      return true;
    },
    [workspace.projects, workspace.selectedProjectId, session, isEn, showToast]
  );

  const addProject = useCallback(
    async (projInput) => {
      const cleanName = String(projInput?.name || '').trim();
      if (!cleanName) {
        const msg = isEn
          ? 'Project name cannot be empty or whitespace only.'
          : 'Tên dự án không được để trống hoặc chỉ chứa khoảng trắng.';
        showToast(msg, 'error');
        throw new Error(msg);
      }
      const normalizedCandidate = normalizeProjectNameKey(cleanName);
      if (workspace.projects.some((p) => normalizeProjectNameKey(p.name) === normalizedCandidate)) {
        const msg = isEn
          ? `Project name "${cleanName}" already exists. Please choose another name.`
          : `Tên dự án "${cleanName}" đã tồn tại! Vui lòng đặt tên khác.`;
        showToast(msg, 'error');
        throw new Error(msg);
      }
      const nextNum = workspace.projects.length + 1;
      const leaderDisplay = session?.name || session?.email || '';
      const selfMember = buildSelfMember({ ...(session || {}), name: leaderDisplay }, 'LEADER');
      const newProj = normalizeProject({
        id: `PRJ-0${nextNum}-${Date.now().toString().slice(-3)}`,
        courseCode: projInput.courseCode || '',
        courseName: projInput.courseName || '',
        name: cleanName,
        description: projInput.description || '',
        leaderName: leaderDisplay,
        memberCount: 1,
        status: projInput.status || 'IN_PROGRESS',
        myRole: 'LEADER',
        members: [selfMember],
      });
      let savedProj = newProj;
      try {
        const created = await api.createProject({
          ...newProj,
          code: newProj.courseCode,
        });
        if (created && created.id) {
          savedProj = normalizeProject({ ...newProj, ...created, members: [selfMember], myRole: 'LEADER' });
        }
        if (Array.isArray(projInput.initialMembers) && projInput.initialMembers.length > 0) {
          for (const m of projInput.initialMembers) {
            try {
              await addProjectMember(savedProj.id, m, { silentToast: true });
            } catch {
              // ignore individual duplicate/invalid invite
            }
          }
        }
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          const msg = err?.message || (isEn ? 'Could not create project.' : 'Không thể tạo dự án.');
          showToast(msg, 'error');
          throw err;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        projects: [savedProj, ...prev.projects.filter((p) => p.id !== savedProj.id)],
        selectedProjectId: savedProj.id,
        members: savedProj.members?.length ? savedProj.members : [selfMember],
      }));
      showToast(isEn ? `Created project "${savedProj.name}"` : `Đã tạo dự án "${savedProj.name}"`, 'success');
      return savedProj;
    },
    [workspace.projects, session, isEn, showToast, addProjectMember]
  );

  const updateProject = useCallback(
    async (projectId, patch) => {
      if (patch?.name !== undefined) {
        const cleanName = String(patch.name || '').trim();
        if (!cleanName) {
          const msg = isEn
            ? 'Project name cannot be empty or whitespace only.'
            : 'Tên dự án không được để trống hoặc chỉ chứa khoảng trắng.';
          showToast(msg, 'error');
          throw new Error(msg);
        }
        const normalizedCandidate = normalizeProjectNameKey(cleanName);
        if (workspace.projects.some((p) => p.id !== projectId && normalizeProjectNameKey(p.name) === normalizedCandidate)) {
          const msg = isEn
            ? `Project name "${cleanName}" already exists. Please choose another name.`
            : `Tên dự án "${cleanName}" đã tồn tại! Vui lòng đặt tên khác.`;
          showToast(msg, 'error');
          throw new Error(msg);
        }
      }
      try {
        await api.updateProject(projectId, {
          ...patch,
          ...(patch.courseCode !== undefined ? { code: patch.courseCode } : {}),
        });
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          const msg = err?.message || (isEn ? 'Could not update project.' : 'Không thể cập nhật dự án.');
          showToast(msg, 'error');
          throw err;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === projectId ? normalizeProject({ ...p, ...patch }) : p)),
      }));
      showToast(isEn ? 'Project updated' : 'Đã cập nhật dự án', 'success');
    },
    [workspace.projects, session, isEn, showToast]
  );

  const deleteProject = useCallback(
    async (projectId) => {
      try {
        await api.deleteProject(projectId);
      } catch (err) {
        if (err?.status === 403 || err?.status === 401) {
          showToast(
            err.message || (isEn ? 'Only project leader can delete this project.' : 'Chỉ chủ dự án mới có quyền xóa dự án này!'),
            'error'
          );
          return false;
        }
      }
      setWorkspace((prev) => {
        const remaining = prev.projects.filter((p) => p.id !== projectId);
        return {
          ...prev,
          projects: remaining,
          tasks: prev.tasks.filter((t) => t.projectId !== projectId),
          sprints: prev.sprints.filter((s) => s.projectId !== projectId),
          repositories: prev.repositories.filter((r) => r.projectId !== projectId),
          selectedProjectId:
            prev.selectedProjectId === projectId ? remaining[0]?.id || '' : prev.selectedProjectId,
        };
      });
      showToast(isEn ? 'Project deleted' : 'Đã xóa dự án', 'info');
      return true;
    },
    [isEn, showToast]
  );

  const addCourse = useCallback(
    (courseInput) => {
      const newCourse = {
        id: `CRS-${Date.now().toString().slice(-4)}`,
        code: (courseInput.code || 'NEW101').toUpperCase(),
        name: courseInput.name,
        teacher: courseInput.instructor || 'Giảng viên bộ môn',
        semester: courseInput.semester || 'HK1 2026-2027',
        credits: Number(courseInput.credits) || 3,
      };
      setWorkspace((prev) => ({
        ...prev,
        courses: [newCourse, ...prev.courses],
      }));
      showToast(isEn ? `Added course ${newCourse.code}` : `Đã thêm môn học ${newCourse.code}`, 'success');
      return newCourse;
    },
    [isEn, showToast]
  );

  const addSprint = useCallback(
    async (sprintInput) => {
      const cleanName = cleanSprintName(sprintInput?.name || '');
      if (!cleanName) {
        const msg = isEn
          ? 'Sprint name cannot be empty or whitespace only.'
          : 'Tên Sprint không được để trống hoặc chỉ chứa khoảng trắng.';
        showToast(msg, 'error');
        throw new Error(msg);
      }
      const targetProjId = sprintInput?.projectId || workspace.selectedProjectId;
      const targetProj = workspace.projects.find((p) => p.id === targetProjId);
      if (!targetProjId || !targetProj) {
        const msg = isEn
          ? 'Please create or select a project before creating a Sprint.'
          : 'Vui lòng tạo hoặc chọn dự án trước khi tạo chu kỳ.';
        showToast(msg, 'error');
        throw new Error(msg);
      }
      if (!canManageProject(targetProj, session)) {
        const msg = isEn
          ? 'Only Project Owner or Deputy Lead can create Sprints.'
          : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền tạo chu kỳ.';
        showToast(msg, 'error');
        throw new Error(msg);
      }

      const now = new Date();
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const startDate = sprintInput?.startDate || todayIso;
      const endDate = sprintInput?.endDate || '';
      if (startDate < todayIso) {
        const msg = isEn
          ? 'Sprint start date cannot be earlier than today.'
          : 'Ngày bắt đầu chu kỳ không được nhỏ hơn ngày hiện tại.';
        showToast(msg, 'error');
        throw new Error(msg);
      }
      if (!endDate || endDate < startDate) {
        const msg = isEn
          ? 'Sprint end date cannot be earlier than start date.'
          : 'Ngày kết thúc chu kỳ không được trước ngày bắt đầu.';
        showToast(msg, 'error');
        throw new Error(msg);
      }

      const newSprint = {
        id: `SPR-${Date.now().toString().slice(-4)}`,
        projectId: targetProjId,
        name: cleanName,
        goal: sprintInput.goal || '',
        status: sprintInput.status || 'PLANNED',
        startDate,
        endDate,
      };
      let savedSprint = newSprint;
      try {
        const created = await api.createSprint(newSprint);
        if (created && created.id) {
          savedSprint = { ...created, name: cleanSprintName(created.name) };
        }
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          const msg =
            err?.message ||
            (isEn ? 'You do not have permission to create sprints.' : 'Bạn không có quyền tạo chu kỳ.');
          showToast(msg, 'error');
          throw err;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        sprints: [...prev.sprints, savedSprint],
      }));
      showToast(isEn ? `Created sprint "${savedSprint.name}"` : `Đã tạo chu kỳ "${savedSprint.name}"`, 'success');
      return savedSprint;
    },
    [workspace.selectedProjectId, workspace.projects, session, isEn, showToast]
  );

  const startSprint = useCallback(
    async (sprintId) => {
      const target = workspace.sprints.find((s) => s.id === sprintId);
      if (!target) return;
      const targetProj = workspace.projects.find((p) => p.id === target.projectId);
      if (targetProj && !canManageProject(targetProj, session)) {
        showToast(
          isEn ? 'Only Project Owner or Deputy Lead can start Sprints.' : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền bắt đầu Sprint.',
          'error'
        );
        return;
      }
      const demotedSprints = workspace.sprints.filter(
        (s) => s.projectId === target.projectId && s.id !== sprintId && s.status === 'ACTIVE'
      );
      setWorkspace((prev) => ({
        ...prev,
        sprints: prev.sprints.map((s) => {
          if (s.projectId !== target.projectId) return s;
          if (s.id === sprintId) return { ...s, status: 'ACTIVE' };
          if (s.status === 'ACTIVE') return { ...s, status: 'PLANNED' };
          return s;
        }),
        selectedSprintId: sprintId,
      }));
      try {
        await api.updateSprint(sprintId, {
          projectId: target.projectId,
          name: target.name,
          goal: target.goal || '',
          startDate: target.startDate || '',
          endDate: target.endDate || '',
          status: 'ACTIVE',
        });
        await Promise.all(
          demotedSprints.map((s) =>
            api.updateSprint(s.id, {
              projectId: s.projectId,
              name: s.name,
              goal: s.goal || '',
              startDate: s.startDate || '',
              endDate: s.endDate || '',
              status: 'PLANNED',
            })
          )
        );
        showToast(isEn ? 'Sprint started!' : 'Đã bắt đầu chu kỳ!', 'success');
      } catch (err) {
        showToast(err?.message || (isEn ? 'Could not start Sprint.' : 'Không thể bắt đầu chu kỳ.'), 'error');
        syncFromBackend({ silentAuthError: true });
      }
    },
    [workspace.sprints, workspace.projects, session, isEn, showToast, syncFromBackend]
  );

  const completeSprint = useCallback(
    async (sprintId, moveIncompleteTo = 'backlog') => {
      const target = workspace.sprints.find((s) => s.id === sprintId);
      if (!target) return;
      const targetProj = workspace.projects.find((p) => p.id === target.projectId);
      if (targetProj && !canManageProject(targetProj, session)) {
        showToast(
          isEn ? 'Only Project Owner or Deputy Lead can complete Sprints.' : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền đóng Sprint.',
          'error'
        );
        return;
      }
      const nextSprintId = moveIncompleteTo === 'backlog' ? '' : moveIncompleteTo;
      const incompleteTasks = workspace.tasks.filter(
        (t) => t.sprintId === sprintId && normalizeWorkflowStage(t.status) !== 'DONE'
      );
      setWorkspace((prev) => ({
        ...prev,
        sprints: prev.sprints.map((s) => (s.id === sprintId ? { ...s, status: 'COMPLETED' } : s)),
        tasks: prev.tasks.map((t) => {
          if (t.sprintId !== sprintId || normalizeWorkflowStage(t.status) === 'DONE') return t;
          return {
            ...t,
            sprintId: nextSprintId,
          };
        }),
      }));
      try {
        await api.updateSprint(sprintId, {
          projectId: target.projectId,
          name: target.name,
          goal: target.goal || '',
          startDate: target.startDate || '',
          endDate: target.endDate || '',
          status: 'COMPLETED',
        });
        await Promise.all(
          incompleteTasks.map((t) =>
            api.updateTask(t.dbId || t.id, { sprintId: nextSprintId })
          )
        );
        showToast(isEn ? 'Sprint completed!' : 'Đã hoàn thành chu kỳ!', 'success');
      } catch (err) {
        showToast(err?.message || (isEn ? 'Could not complete Sprint.' : 'Không thể hoàn thành chu kỳ.'), 'error');
        syncFromBackend({ silentAuthError: true });
      }
    },
    [workspace.sprints, workspace.projects, workspace.tasks, session, isEn, showToast, syncFromBackend]
  );

  const deleteSprint = useCallback(
    async (sprintId) => {
      const target = workspace.sprints.find((s) => s.id === sprintId);
      if (!target) return false;
      const targetProj = workspace.projects.find((p) => p.id === target.projectId);
      if (targetProj && !canManageProject(targetProj, session)) {
        showToast(
          isEn ? 'Only Project Owner or Deputy Lead can delete Sprints.' : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền xóa chu kỳ.',
          'error'
        );
        return false;
      }
      try {
        await api.deleteSprint(sprintId);
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          showToast(err?.message || (isEn ? 'Could not delete Sprint.' : 'Không thể xóa chu kỳ.'), 'error');
          return false;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        sprints: prev.sprints.filter((s) => s.id !== sprintId),
        tasks: prev.tasks.map((t) => (t.sprintId === sprintId ? { ...t, sprintId: '' } : t)),
        selectedSprintId: prev.selectedSprintId === sprintId ? 'ALL' : prev.selectedSprintId,
      }));
      showToast(isEn ? `Deleted ${target.name}` : `Đã xóa chu kỳ ${target.name}`, 'info');
      return true;
    },
    [workspace.sprints, workspace.projects, session, isEn, showToast]
  );

  const addEpic = useCallback(
    (epicInput) => {
      const newEpic = normalizeEpic({
        id: `EPC-${Date.now().toString().slice(-4)}`,
        projectId: epicInput.projectId || workspace.selectedProjectId,
        name: epicInput.name,
        color: epicInput.color || '#7C3AED',
        summary: epicInput.summary || '',
      });
      setWorkspace((prev) => ({
        ...prev,
        epics: [...prev.epics, newEpic],
      }));
      showToast(isEn ? 'Created Epic' : 'Đã tạo nhóm công việc', 'success');
      return newEpic;
    },
    [workspace.selectedProjectId, isEn, showToast]
  );

  const addInitiative = useCallback(
    (initInput) => {
      const targetProjId = initInput.projectId || workspace.selectedProjectId;
      const targetProj = workspace.projects.find((p) => p.id === targetProjId);
      if (targetProj && !canManageProject(targetProj, session)) {
        const msg = isEn
          ? 'Only Project Owner or Deputy Lead can create objectives.'
          : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền tạo mục tiêu lớn.';
        showToast(msg, 'error');
        return null;
      }
      const nextNum = workspace.initiatives.length + 1;
      const newInit = normalizeInitiative({
        id: `INIT-${Date.now().toString().slice(-4)}-${nextNum}`,
        projectId: targetProjId,
        title: initInput.title,
        description: initInput.description || '',
        status: initInput.status || 'Planned',
        targetDate: initInput.targetDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        linkedIssueIds: [],
      });
      setWorkspace((prev) => ({
        ...prev,
        initiatives: [newInit, ...prev.initiatives],
      }));
      showToast(isEn ? 'Objective created!' : 'Đã tạo mục tiêu lớn mới!', 'success');
      return newInit;
    },
    [workspace.initiatives.length, workspace.selectedProjectId, workspace.projects, session, isEn, showToast]
  );

  const updateInitiative = useCallback(
    (initId, patch) => {
      const existing = workspace.initiatives.find((i) => i.id === initId);
      const targetProj = workspace.projects.find((p) => p.id === (patch?.projectId || existing?.projectId));
      if (targetProj && !canManageProject(targetProj, session)) {
        const msg = isEn
          ? 'Only Project Owner or Deputy Lead can edit objectives.'
          : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền sửa mục tiêu lớn.';
        showToast(msg, 'error');
        return;
      }
      setWorkspace((prev) => ({
        ...prev,
        initiatives: prev.initiatives.map((i) =>
          i.id === initId ? normalizeInitiative({ ...i, ...patch }) : i
        ),
      }));
      showToast(isEn ? 'Objective updated!' : 'Đã cập nhật mục tiêu lớn!', 'success');
    },
    [workspace.initiatives, workspace.projects, session, isEn, showToast]
  );

  const deleteInitiative = useCallback(
    (initId) => {
      const existing = workspace.initiatives.find((i) => i.id === initId);
      const targetProj = workspace.projects.find((p) => p.id === existing?.projectId);
      if (targetProj && !canManageProject(targetProj, session)) {
        const msg = isEn
          ? 'Only Project Owner or Deputy Lead can delete objectives.'
          : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền xóa mục tiêu lớn.';
        showToast(msg, 'error');
        return;
      }
      setWorkspace((prev) => ({
        ...prev,
        initiatives: prev.initiatives.filter((i) => i.id !== initId),
      }));
      showToast(isEn ? 'Objective deleted' : 'Đã xóa mục tiêu', 'info');
    },
    [workspace.initiatives, workspace.projects, session, isEn, showToast]
  );

  const addRepository = useCallback(
    async (repoInput) => {
      const targetProjId = repoInput.projectId || workspace.selectedProjectId;
      const targetProj = workspace.projects.find((p) => p.id === targetProjId);
      if (targetProj && !canManageProject(targetProj, session)) {
        showToast(
          isEn ? 'Only Project Owner or Deputy Lead can add resources.' : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền thêm tài nguyên.',
          'error'
        );
        return null;
      }
      const rawUrl = repoInput.url || repoInput.cloneUrl;
      if (!isValidExternalUrl(rawUrl)) {
        showToast(
          isEn
            ? 'Please enter a complete URL (e.g. https://drive.google.com/...).'
            : 'Vui lòng nhập đường dẫn URL hoàn chỉnh hợp lệ (VD: https://drive.google.com/...).',
          'error'
        );
        return null;
      }
      const cleanUrl = normalizeExternalUrl(rawUrl);
      const newRepo = normalizeRepo({
        id: `REPO-${Date.now().toString().slice(-6)}`,
        projectId: targetProjId,
        name: repoInput.name?.trim(),
        provider: repoInput.provider || 'GitHub',
        url: cleanUrl,
        defaultBranch: repoInput.defaultBranch || 'main',
        lastSync: isEn ? 'Just now' : 'Vừa xong',
        openPrs: 0,
      });
      let savedRepo = newRepo;
      try {
        const created = await api.createRepository({
          id: newRepo.id,
          projectId: newRepo.projectId,
          name: newRepo.name,
          cloneUrl: cleanUrl,
          providerType: newRepo.provider,
          defaultBranch: newRepo.defaultBranch,
        });
        if (created && created.id) {
          savedRepo = normalizeRepo({ ...newRepo, ...created });
        }
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          showToast(err?.message || (isEn ? 'Could not add resource.' : 'Không thể thêm tài nguyên.'), 'error');
          return null;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        repositories: [savedRepo, ...prev.repositories],
      }));
      showToast(isEn ? `Linked resource ${savedRepo.name}` : `Đã liên kết tài nguyên ${savedRepo.name}`, 'success');
      return savedRepo;
    },
    [workspace.selectedProjectId, workspace.projects, session, isEn, showToast]
  );

  const updateRepository = useCallback(
    async (repoId, patch) => {
      const existingRepo = workspace.repositories.find((r) => String(r.id) === String(repoId));
      const targetProj = workspace.projects.find((p) => p.id === (patch?.projectId || existingRepo?.projectId));
      if (targetProj && !canManageProject(targetProj, session)) {
        showToast(
          isEn ? 'Only Project Owner or Deputy Lead can edit resources.' : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền sửa tài nguyên.',
          'error'
        );
        return;
      }
      const hasUrlUpdate = patch.url !== undefined || patch.cloneUrl !== undefined;
      if (hasUrlUpdate && !isValidExternalUrl(patch.url ?? patch.cloneUrl)) {
        showToast(
          isEn
            ? 'Please enter a complete URL (e.g. https://drive.google.com/...).'
            : 'Vui lòng nhập đường dẫn URL hoàn chỉnh hợp lệ (VD: https://drive.google.com/...).',
          'error'
        );
        return;
      }
      const cleanUrl = hasUrlUpdate
        ? normalizeExternalUrl(patch.url ?? patch.cloneUrl)
        : undefined;
      try {
        await api.updateRepository(repoId, {
          name: patch.name?.trim(),
          ...(cleanUrl !== undefined ? { cloneUrl: cleanUrl } : {}),
          ...(patch.defaultBranch !== undefined ? { defaultBranch: patch.defaultBranch } : {}),
          ...(patch.provider !== undefined ? { providerType: patch.provider } : {}),
        });
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          showToast(err?.message || (isEn ? 'Could not update resource.' : 'Không thể cập nhật tài nguyên.'), 'error');
          return;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        repositories: prev.repositories.map((r) =>
          String(r.id) === String(repoId)
            ? normalizeRepo({
                ...r,
                ...patch,
                ...(cleanUrl !== undefined ? { url: cleanUrl, cloneUrl: cleanUrl } : {}),
              })
            : r
        ),
      }));
      showToast(isEn ? 'Resource updated!' : 'Đã cập nhật tài nguyên!', 'success');
    },
    [workspace.repositories, workspace.projects, session, isEn, showToast]
  );

  const deleteRepository = useCallback(
    async (repoId) => {
      const existingRepo = workspace.repositories.find((r) => String(r.id) === String(repoId));
      const targetProj = workspace.projects.find((p) => p.id === existingRepo?.projectId);
      if (targetProj && !canManageProject(targetProj, session)) {
        showToast(
          isEn ? 'Only Project Owner or Deputy Lead can remove resources.' : 'Chỉ Chủ dự án hoặc Phó dự án mới có quyền gỡ tài nguyên.',
          'error'
        );
        return;
      }
      try {
        await api.deleteRepository(repoId);
      } catch (err) {
        const isSeededDemo = Boolean(session?.email && SEEDED_USERNAMES.has(String(session.email).toLowerCase()));
        if (err?.status || !isSeededDemo) {
          showToast(err?.message || (isEn ? 'Could not remove resource.' : 'Không thể gỡ tài nguyên.'), 'error');
          return;
        }
      }
      setWorkspace((prev) => ({
        ...prev,
        repositories: prev.repositories.filter((r) => String(r.id) !== String(repoId)),
      }));
      showToast(isEn ? 'Resource removed' : 'Đã gỡ liên kết tài nguyên', 'info');
    },
    [workspace.repositories, workspace.projects, session, isEn, showToast]
  );

  const markNotificationRead = useCallback((id) => {
    setWorkspace((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
    api.markNotificationRead(id).catch(() => {});
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setWorkspace((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
    api.markAllNotificationsRead().catch(() => {});
    showToast(isEn ? 'Marked all as read' : 'Đã đánh dấu tất cả đã đọc', 'info');
  }, [isEn, showToast]);

  const openNotificationTarget = useCallback(
    (notif) => {
      if (!notif) return;
      if (notif.id) markNotificationRead(notif.id);
      if (notif.targetType === 'PROJECT' && notif.targetId) {
        setSelectedProjectId(notif.targetId);
        navigate('project-detail', notif.targetId);
      } else if (notif.targetId) {
        openDrawer(notif.targetId);
      }
    },
    [markNotificationRead, setSelectedProjectId, navigate, openDrawer]
  );

  const sendChatMessage = useCallback(
    async (text) => {
      if (!text || !text.trim() || !workspace.selectedProjectId) return;
      const cleanText = text.trim();
      const senderDisplay = session?.name || session?.email || 'Thành viên';
      const optimisticMsg = {
        id: `MSG-${Date.now()}`,
        projectId: workspace.selectedProjectId,
        sender: senderDisplay,
        text: cleanText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setWorkspace((prev) => ({
        ...prev,
        messages: [...prev.messages, optimisticMsg],
      }));
      try {
        const sent = await api.sendChatMessage(workspace.selectedProjectId, {
          content: cleanText,
          senderName: senderDisplay,
        });
        if (sent && sent.id) {
          setWorkspace((prev) => ({
            ...prev,
            messages: prev.messages.map((m) =>
              m.id === optimisticMsg.id
                ? {
                    id: sent.id,
                    projectId: sent.projectId || workspace.selectedProjectId,
                    sender: sent.senderName || sent.senderUsername || senderDisplay,
                    text: sent.content || cleanText,
                    time: sent.sentAt
                      ? new Date(sent.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : optimisticMsg.time,
                  }
                : m
            ),
          }));
        }
      } catch {
        // Keep optimistic message if offline
      }
    },
    [workspace.selectedProjectId, session]
  );

  const updateProjectSettings = useCallback(
    (patch) => {
      setWorkspace((prev) => ({
        ...prev,
        projectSettings: { ...prev.projectSettings, ...patch },
      }));
      showToast(isEn ? 'Settings saved' : 'Đã lưu cài đặt dự án', 'success');
    },
    [isEn, showToast]
  );

  const activeProject = useMemo(
    () => workspace.projects.find((p) => p.id === workspace.selectedProjectId) || workspace.projects[0] || null,
    [workspace.projects, workspace.selectedProjectId]
  );

  const value = {
    session,
    setSession,
    logout,
    loginWithGoogle,
    loginWithCredentials,
    registerAccount,
    route,
    navigate,
    ...workspace,
    activeProject,
    setSelectedProjectId,
    setSelectedSprintId,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    drawerTaskId,
    openDrawer,
    closeDrawer,
    activeModal,
    openModal,
    closeModal,
    toasts,
    showToast,
    removeToast,
    transitionTaskStatus,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskChecklistItem,
    addTaskComment,
    addProject,
    updateProject,
    deleteProject,
    addProjectMember,
    updateProjectMemberRole,
    respondToInvitation,
    removeProjectMember,
    addCourse,
    addSprint,
    startSprint,
    completeSprint,
    deleteSprint,
    addEpic,
    addInitiative,
    updateInitiative,
    deleteInitiative,
    addRepository,
    updateRepository,
    deleteRepository,
    markNotificationRead,
    markAllNotificationsRead,
    openNotificationTarget,
    sendChatMessage,
    updateProjectSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
