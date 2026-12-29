/**
 * Jiraiya REST API Client (connects to Spring Boot + workflow endpoints transparently)
 */
class TeamFlowApiClient {
  constructor() {
    this.baseUrl = window.location.origin;
  }

  getToken() {
    return localStorage.getItem('teamflow_token') || '';
  }

  setToken(token) {
    if (token) {
      localStorage.setItem('teamflow_token', token);
    } else {
      localStorage.removeItem('teamflow_token');
    }
  }

  async request(url, options = {}) {
    const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
    const defaultHeaders = { Accept: 'application/json' };
    const token = this.getToken();
    if (token) {
      defaultHeaders.Authorization = `Bearer ${token}`;
    }
    if (!(options.body instanceof FormData)) {
      defaultHeaders['Content-Type'] = 'application/json';
    }

    const response = await fetch(fullUrl, {
      ...options,
      headers: { ...defaultHeaders, ...(options.headers || {}) }
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/octet-stream') || contentType.includes('application/pdf')) {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.blob();
    }

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const errorMsg = data && (data.message || data.error)
        ? (data.message || data.error)
        : `HTTP ${response.status}`;
      const err = new Error(errorMsg);
      err.status = response.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  login(username, password) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  register(payload) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  getMe() {
    return this.request('/api/auth/me');
  }

  updateAvatar(avatar) {
    return this.request('/api/auth/avatar', {
      method: 'PUT',
      body: JSON.stringify({ avatar: avatar || '' }),
    });
  }

  getProjects() { return this.request('/api/projects'); }
  createProject(data) { return this.request('/api/projects', { method: 'POST', body: JSON.stringify(data) }); }
  updateProject(id, data) { return this.request(`/api/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }); }
  deleteProject(id) { return this.request(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
  getProjectMembers(projectId) {
    return this.request(`/api/projects/${encodeURIComponent(projectId)}/members`);
  }
  addProjectMember(projectId, data) {
    return this.request(`/api/projects/${encodeURIComponent(projectId)}/members`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
  updateProjectMemberRole(projectId, memberId, role) {
    return this.request(
      `/api/projects/${encodeURIComponent(projectId)}/members/${encodeURIComponent(memberId)}/role?role=${encodeURIComponent(role)}`,
      { method: 'PUT' }
    );
  }
  removeProjectMember(projectId, memberId) {
    return this.request(
      `/api/projects/${encodeURIComponent(projectId)}/members/${encodeURIComponent(memberId)}`,
      { method: 'DELETE' }
    );
  }
  getPendingInvitations() {
    return this.request('/api/projects/invitations');
  }
  respondToInvitation(projectId, memberId, accept) {
    return this.request(
      `/api/projects/${encodeURIComponent(projectId)}/members/${encodeURIComponent(memberId)}/respond?accept=${Boolean(accept)}`,
      { method: 'POST' }
    );
  }

  getTasks(projectId = '') {
    const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return this.request(`/api/tasks${query}`);
  }
  createTask(data) { return this.request('/api/tasks', { method: 'POST', body: JSON.stringify(data) }); }
  updateTask(id, data) { return this.request(`/api/tasks/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }); }
  updateTaskStatus(id, status) {
    return this.request(`/api/tasks/${encodeURIComponent(id)}/status?status=${encodeURIComponent(status)}`, { method: 'PATCH' });
  }
  deleteTask(id) { return this.request(`/api/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' }); }

  getSprints(projectId = '') {
    const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return this.request(`/api/sprints${query}`);
  }
  createSprint(data) { return this.request('/api/sprints', { method: 'POST', body: JSON.stringify(data) }); }
  updateSprint(id, data) { return this.request(`/api/sprints/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }); }
  deleteSprint(id) { return this.request(`/api/sprints/${encodeURIComponent(id)}`, { method: 'DELETE' }); }

  getRepositories(projectId = '') {
    const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return this.request(`/api/repositories${query}`);
  }
  createRepository(data) { return this.request('/api/repositories', { method: 'POST', body: JSON.stringify(data) }); }
  updateRepository(id, data) { return this.request(`/api/repositories/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }); }
  deleteRepository(id) { return this.request(`/api/repositories/${encodeURIComponent(id)}`, { method: 'DELETE' }); }

  // Workflow endpoints (orchestrated silently on backend)
  submitTaskForApproval(taskId, submissionUrl = '', submissionNotes = '') {
    return this.request('/api/workflow/tasks/submit', {
      method: 'POST',
      body: JSON.stringify({ taskId, submissionUrl, submissionNotes })
    });
  }
  getPendingReviewTasks() { return this.request('/api/workflow/tasks/pending-review'); }
  reviewTask(workflowTaskId, approved, feedbackComment = '') {
    return this.request(`/api/workflow/tasks/${encodeURIComponent(workflowTaskId)}/review`, {
      method: 'POST',
      body: JSON.stringify({ approved, feedbackComment })
    });
  }
  getPendingTestingTasks() { return this.request('/api/workflow/tasks/pending-testing'); }
  qaTestTask(workflowTaskId, approved, feedbackComment = '') {
    return this.request(`/api/workflow/tasks/${encodeURIComponent(workflowTaskId)}/qa`, {
      method: 'POST',
      body: JSON.stringify({ approved, feedbackComment })
    });
  }
  getPendingReworkTasks(memberUsername = '') {
    const query = memberUsername ? `?memberUsername=${encodeURIComponent(memberUsername)}` : '';
    return this.request(`/api/workflow/tasks/pending-rework${query}`);
  }
  resubmitReworkTask(workflowTaskId, updatedNotes = '') {
    const query = updatedNotes ? `?updatedNotes=${encodeURIComponent(updatedNotes)}` : '';
    return this.request(`/api/workflow/tasks/${encodeURIComponent(workflowTaskId)}/resubmit${query}`, { method: 'POST' });
  }
  getProcessDefinitions() { return this.request('/api/workflow/definitions'); }
  getProcessHistory(processInstanceId) {
    return this.request(`/api/workflow/instances/${encodeURIComponent(processInstanceId)}/history`);
  }

  getEvents(projectId = '') {
    const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
    return this.request(`/api/events${query}`);
  }
  getNotifications() {
    return this.request('/api/notifications');
  }
  markNotificationRead(id) {
    return this.request(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
  }
  markAllNotificationsRead() {
    return this.request('/api/notifications/read-all', { method: 'PATCH' });
  }
  getChatMessages(projectId) { return this.request(`/api/chat/${encodeURIComponent(projectId)}`); }
  sendChatMessage(projectId, msg) {
    return this.request(`/api/chat/${encodeURIComponent(projectId)}`, { method: 'POST', body: JSON.stringify(msg) });
  }
  getDocumentsByAppId(appId) { return this.request(`/api/documents/by-app/${encodeURIComponent(appId)}`); }
  uploadDocuments(files, appId) {
    const fd = new FormData();
    Array.from(files).forEach(f => fd.append('files', f));
    fd.append('appId', appId);
    return this.request('/api/documents/upload', { method: 'POST', body: fd });
  }
  deleteDocument(id) {
    return this.request('/api/documents/delete', { method: 'POST', body: JSON.stringify({ id }) });
  }
  getDownloadUrl(docId) { return `${this.baseUrl}/api/documents/download/${docId}`; }
}

export const api = new TeamFlowApiClient();
