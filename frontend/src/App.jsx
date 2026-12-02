import React from 'react';
import { LanguageProvider } from './context/LanguageContext';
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
  const { session, route, sidebarCollapsed } = useApp();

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
        <main className="app-content">{renderPage()}</main>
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
