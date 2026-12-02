/**
 * TeamFlow API Client
 * Kết nối đồng bộ và toàn diện với Spring Boot REST API & Camunda BPMN 2.0 Engine:
 * - /api/auth/* (Xác thực JWT Bearer token & đăng ký)
 * - /api/projects/* (Đề tài nhóm & phân quyền RBAC Leader/Member)
 * - /api/tasks/* (Nhiệm vụ, Kanban, trạng thái & checklist)
 * - /api/events/* (Lịch học, họp nhóm & deadline)
 * - /api/chat/* (Kênh trao đổi nhóm theo dự án)
 * - /api/workflow/* (Quy trình nghiệm thu Camunda BPMN)
 * - /api/documents/* (MinIO Object Storage & versioning)
 * - /api/students/* (Hồ sơ sinh viên)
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
        const defaultHeaders = {
            'Accept': 'application/json'
        };

        const token = this.getToken();
        if (token) {
            defaultHeaders['Authorization'] = `Bearer ${token}`;
        }

        if (!(options.body instanceof FormData)) {
            defaultHeaders['Content-Type'] = 'application/json';
        }

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...(options.headers || {})
            }
        };

        try {
            const response = await fetch(fullUrl, config);
            
            // Handle binary blob downloads
            const contentType = response.headers.get('content-type') || '';
            if (contentType.includes('application/octet-stream') || contentType.includes('application/pdf')) {
                if (!response.ok) {
                    throw new Error(`Lỗi tải tệp: HTTP ${response.status}`);
                }
                return await response.blob();
            }

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                const errorMsg = data && (data.message || data.error) 
                    ? (data.message || data.error) 
                    : `Lỗi HTTP ${response.status}`;
                const err = new Error(errorMsg);
                err.status = response.status;
                err.data = data;
                throw err;
            }

            return data;
        } catch (error) {
            console.warn(`[API Warning] ${options.method || 'GET'} ${url}:`, error.message);
            throw error;
        }
    }

    // ========================================================
    // 1. AUTHENTICATION & USERS (/api/auth)
    // ========================================================

    async login(username, password) {
        const data = await this.request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        if (data && data.token) {
            this.setToken(data.token);
        }
        return data;
    }

    async register(userData) {
        const data = await this.request('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        if (data && data.token) {
            this.setToken(data.token);
        }
        return data;
    }

    async getCurrentUser() {
        return await this.request('/api/auth/me');
    }

    // ========================================================
    // 2. DỰ ÁN & PHÂN QUYỀN (/api/projects)
    // ========================================================

    async getProjects() {
        return await this.request('/api/projects');
    }

    async getProjectById(id) {
        return await this.request(`/api/projects/${encodeURIComponent(id)}`);
    }

    async createProject(projectData) {
        return await this.request('/api/projects', {
            method: 'POST',
            body: JSON.stringify(projectData)
        });
    }

    async updateProject(id, projectData) {
        return await this.request(`/api/projects/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify(projectData)
        });
    }

    async deleteProject(id) {
        return await this.request(`/api/projects/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });
    }

    // Quản lý thành viên & vai trò trong nhóm
    async getProjectMembers(projectId) {
        return await this.request(`/api/projects/${encodeURIComponent(projectId)}/members`);
    }

    async addProjectMember(projectId, memberData) {
        return await this.request(`/api/projects/${encodeURIComponent(projectId)}/members`, {
            method: 'POST',
            body: JSON.stringify(memberData)
        });
    }

    async updateMemberRole(projectId, memberId, role) {
        return await this.request(`/api/projects/${encodeURIComponent(projectId)}/members/${encodeURIComponent(memberId)}/role?role=${encodeURIComponent(role)}`, {
            method: 'PUT'
        });
    }

    async removeProjectMember(projectId, memberId) {
        return await this.request(`/api/projects/${encodeURIComponent(projectId)}/members/${encodeURIComponent(memberId)}`, {
            method: 'DELETE'
        });
    }

    // ========================================================
    // 3. NHIỆM VỤ & KANBAN (/api/tasks)
    // ========================================================

    async getTasks(projectId = '', status = '', assignedTo = '') {
        const params = new URLSearchParams();
        if (projectId) params.append('projectId', projectId);
        if (status) params.append('status', status);
        if (assignedTo) params.append('assignedTo', assignedTo);
        const query = params.toString() ? `?${params.toString()}` : '';
        return await this.request(`/api/tasks${query}`);
    }

    async getTaskById(id) {
        return await this.request(`/api/tasks/${encodeURIComponent(id)}`);
    }

    async createTask(taskData) {
        return await this.request('/api/tasks', {
            method: 'POST',
            body: JSON.stringify(taskData)
        });
    }

    async updateTask(id, taskData) {
        return await this.request(`/api/tasks/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify(taskData)
        });
    }

    async updateTaskStatus(id, status) {
        return await this.request(`/api/tasks/${encodeURIComponent(id)}/status?status=${encodeURIComponent(status)}`, {
            method: 'PATCH'
        });
    }

    async deleteTask(id) {
        return await this.request(`/api/tasks/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });
    }

    // ========================================================
    // 4. LỊCH HỌC & SỰ KIỆN (/api/events)
    // ========================================================

    async getEvents(projectId = '') {
        const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
        return await this.request(`/api/events${query}`);
    }

    async createEvent(eventData) {
        return await this.request('/api/events', {
            method: 'POST',
            body: JSON.stringify(eventData)
        });
    }

    async deleteEvent(id) {
        return await this.request(`/api/events/${encodeURIComponent(id)}`, {
            method: 'DELETE'
        });
    }

    // ========================================================
    // 5. TRAO ĐỔI NHÓM (/api/chat)
    // ========================================================

    async getChatMessages(projectId) {
        return await this.request(`/api/chat/${encodeURIComponent(projectId)}`);
    }

    async sendChatMessage(projectId, messageData) {
        return await this.request(`/api/chat/${encodeURIComponent(projectId)}`, {
            method: 'POST',
            body: JSON.stringify(messageData)
        });
    }

    // ========================================================
    // 6. CAMUNDA WORKFLOW ENGINE (/api/workflow)
    // ========================================================

    async submitTaskForApproval(taskId, submissionUrl = '', submissionNotes = '') {
        return await this.request('/api/workflow/tasks/submit', {
            method: 'POST',
            body: JSON.stringify({ taskId, submissionUrl, submissionNotes })
        });
    }

    async getPendingReviewTasks() {
        return await this.request('/api/workflow/tasks/pending-review');
    }

    async reviewTask(camundaTaskId, approved, feedbackComment = '') {
        return await this.request(`/api/workflow/tasks/${encodeURIComponent(camundaTaskId)}/review`, {
            method: 'POST',
            body: JSON.stringify({ approved, feedbackComment })
        });
    }

    async getPendingTestingTasks() {
        return await this.request('/api/workflow/tasks/pending-testing');
    }

    async qaTestTask(camundaTaskId, approved, feedbackComment = '') {
        return await this.request(`/api/workflow/tasks/${encodeURIComponent(camundaTaskId)}/qa`, {
            method: 'POST',
            body: JSON.stringify({ approved, feedbackComment })
        });
    }

    async getPendingReworkTasks(memberUsername = '') {
        const query = memberUsername ? `?memberUsername=${encodeURIComponent(memberUsername)}` : '';
        return await this.request(`/api/workflow/tasks/pending-rework${query}`);
    }

    async resubmitReworkTask(camundaTaskId, updatedNotes = '') {
        const query = updatedNotes ? `?updatedNotes=${encodeURIComponent(updatedNotes)}` : '';
        return await this.request(`/api/workflow/tasks/${encodeURIComponent(camundaTaskId)}/resubmit${query}`, {
            method: 'POST'
        });
    }

    async getProcessHistory(processInstanceId) {
        return await this.request(`/api/workflow/instances/${encodeURIComponent(processInstanceId)}/history`);
    }

    async getProcessDefinitions() {
        return await this.request('/api/workflow/definitions');
    }

    // ========================================================
    // 7. TÀI LIỆU MINIO STORAGE (/api/documents)
    // ========================================================

    async uploadDocuments(files, appId) {
        if (!files || files.length === 0) {
            throw new Error(window.t ? window.t('toast_error_generic') : 'Không có tệp nào được chọn');
        }
        if (!appId) {
            throw new Error('Mã liên kết appId (Foreign Key) không được để trống');
        }

        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
            formData.append('files', files[i]);
        }
        formData.append('appId', appId);

        return await this.request('/api/documents/upload', {
            method: 'POST',
            body: formData
        });
    }

    async getDocumentsByAppId(appId) {
        return await this.request(`/api/documents/by-app/${encodeURIComponent(appId)}`);
    }

    async getDocumentHistory(fileName, appId) {
        return await this.request(`/api/documents/history?fileName=${encodeURIComponent(fileName)}&appId=${encodeURIComponent(appId)}`);
    }

    async deleteDocument(docId) {
        return await this.request('/api/documents/delete', {
            method: 'POST',
            body: JSON.stringify({ id: docId })
        });
    }

    getDownloadUrl(docId) {
        return `${this.baseUrl}/api/documents/download/${docId}`;
    }

    // ========================================================
    // 8. SINH VIÊN & HỒ SƠ (/api/students & /api/users)
    // ========================================================

    async getStudents() {
        return await this.request('/api/students');
    }

    async getStudentById(id) {
        return await this.request(`/api/students/${id}`);
    }

    async updateStudent(id, studentData) {
        return await this.request(`/api/students/${id}`, {
            method: 'PUT',
            body: JSON.stringify(studentData)
        });
    }

    async getUsers() {
        return await this.request('/api/users');
    }

    // ========================================================
    // 9. SCRUM SPRINTS (/api/sprints)
    // ========================================================

    async getSprints(projectId) {
        const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
        return await this.request(`/api/sprints${query}`);
    }

    async getSprintById(id) {
        return await this.request(`/api/sprints/${id}`);
    }

    async createSprint(sprintData) {
        return await this.request('/api/sprints', {
            method: 'POST',
            body: JSON.stringify(sprintData)
        });
    }

    async updateSprint(id, sprintData) {
        return await this.request(`/api/sprints/${id}`, {
            method: 'PUT',
            body: JSON.stringify(sprintData)
        });
    }

    async deleteSprint(id) {
        return await this.request(`/api/sprints/${id}`, {
            method: 'DELETE'
        });
    }

    // ========================================================
    // 10. REPOSITORIES & GIT (/api/repositories)
    // ========================================================

    async getRepositories(projectId) {
        const query = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';
        return await this.request(`/api/repositories${query}`);
    }

    async getRepositoryById(id) {
        return await this.request(`/api/repositories/${id}`);
    }

    async createRepository(repoData) {
        return await this.request('/api/repositories', {
            method: 'POST',
            body: JSON.stringify(repoData)
        });
    }
}

window.api = new TeamFlowApiClient();
