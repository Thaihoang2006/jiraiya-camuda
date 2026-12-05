import React from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider, useApp } from './context/AppContext';
import AmbientCanvas from './components/AmbientCanvas';
import ToastContainer from './components/ToastContainer';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import IssueQuickDrawer from './components/IssueQuickDrawer';
import Modals from './components/Modals';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import InitiativesPage from './pages/InitiativesPage';
import SprintsPage from './pages/SprintsPage';
import BacklogPage from './pages/BacklogPage';
import SprintBoardPage from './pages/SprintBoardPage';
import IssuesPage from './pages/IssuesPage';
import IssueDetailPage from './pages/IssueDetailPage';
import CreateTaskPage from './pages/CreateTaskPage';
import WorkflowPage from './pages/WorkflowPage';
import RepositoriesPage from './pages/RepositoriesPage';
import RepositoryDetailPage from './pages/RepositoryDetailPage';
import ReportsPage from './pages/ReportsPage';
import MembersPage from './pages/MembersPage';
import NotificationsPage from './pages/NotificationsPage';
import SettingsPage from './pages/SettingsPage';

function WorkspaceRouter() {
  const { session, route, sidebarCollapsed, invitations = [], respondToInvitation } = useApp();
  const { isEn } = useLanguage();

  if (!session || route.tab === 'login') {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (route.tab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'project-detail':
        return <ProjectDetailPage />;
      case 'initiatives':
        return <InitiativesPage />;
      case 'sprints':
        return <SprintsPage />;
      case 'backlog':
        return <BacklogPage />;
      case 'sprint-board':
        return <SprintBoardPage />;
      case 'issues':
        return <IssuesPage onlyMine={false} />;
      case 'my-tasks':
        return <IssuesPage onlyMine />;
      case 'issue-detail':
        return <IssueDetailPage />;
      case 'create-task':
        return <CreateTaskPage />;
      case 'workflow':
        return <WorkflowPage />;
      case 'repositories':
        return <RepositoriesPage />;
      case 'repo-detail':
        return <RepositoryDetailPage />;
      case 'reports':
        return <ReportsPage />;
      case 'members':
        return <MembersPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div id="app-screen" className={`app-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar />
      <div className="app-main">
        <Topbar />
        <main className="app-content">
          {invitations.length > 0 && (
            <div
              className="card"
              style={{
                padding: '12px 16px',
                marginBottom: 16,
                border: '1px solid rgba(37, 99, 235, 0.35)',
                background: 'rgba(37, 99, 235, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              {invitations.map((inv) => (
                <div
                  key={`banner-inv-${inv.projectId}-${inv.memberId}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div style={{ fontSize: 13.5 }}>
                    <strong>
                      {isEn
                        ? `Project invitation: ${inv.projectName}`
                        : `Bạn được mời tham gia dự án: ${inv.projectName}`}
                    </strong>
                    <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: 12.5 }}>
                      ({isEn ? 'Leader' : 'Trưởng nhóm'}: {inv.leaderName || inv.leaderUsername})
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => respondToInvitation(inv.projectId, inv.memberId, true)}
                    >
                      {isEn ? 'Accept' : 'Đồng ý'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => respondToInvitation(inv.projectId, inv.memberId, false)}
                    >
                      {isEn ? 'Decline' : 'Từ chối'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {renderPage()}
        </main>
      </div>
      <IssueQuickDrawer />
      <Modals />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AppProvider>
          <AmbientCanvas />
          <WorkspaceRouter />
          <ToastContainer />
        </AppProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
