import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import { WorkspaceProvider } from './contexts/WorkspaceContext'
}
import { NotificationProvider } from './contexts/NotificationContext'
}
import { TenantProvider } from './contexts/TenantContext'
}
import { SettingsProvider } from './contexts/SettingsContext'
  import ConsentBanner from './components/consent/ConsentBanner'
}
import { ModalProvider } from './components/ui/modal/modalProvider'
  import RouteGuard from './components/auth/RouteGuard'
}
import { TenantRouteGuard } from './components/auth/TenantRouteGuard'
}
import { AppShell } from './components/layout/AppShell'
  import CookiePreferencesModal from './components/consent/cookiePreferencesModal'
}
import { SettingsPage } from './pages/settingsPage/settingsPage'
  import HomePage from './pages/HomePage/HomePage'
  import AuthPage from './pages/authPage/authPage'
  import DashboardPage from './pages/dashboardPage/dashboardPage'
  import TasksPage from './pages/tasksPage/tasksPage'
  import TaskPage from './pages/taskPage/taskPage'
  import ProjectsPage from './pages/ProjectsPage/ProjectsPage'
  import ProjectPage from './pages/projectPage/projectPage'
  import BillingsPage from './pages/billingsPage/billingsPage'
  import WorkspaceSettingsPage from './pages/workspaceSettingsPage/workspaceSettingsPage'
  import MembersPage from './pages/membersPage/membersPage'
  import AuditPage from './pages/auditPage/auditPage'
  import ProfilePage from './pages/profilePage/profilePage'
  import PrivacyPage from './pages/privacyPage/privacyPage'
  import RefundPage from './pages/refundPage/refundPage'
  import TermsPage from './pages/termsPage/termsPage'
  import NotFoundPage from './pages/notFoundPage/notFoundPage'
  import SupportPage from './pages/supportPage/supportPage'
  import AuthCallbackPage from './pages/authCallbackPage/authCallbackPage'
  import LandingPage from './pages/LandingPage/LandingPage'
  import AdminPage from './pages/adminPage/adminPage'
  import PublicSharePage from './pages/PublicSharePage/PublicSharePage'
  import 'tailwindcss/tailwind.css'
  import './index.css'

  const MarketingPage = lazy(() => import('./pages/MarketingPage/MarketingPage'))
  const SecurityPage = lazy(() => import('./pages/SecurityPage/SecurityPage'))
  const AppShellComponent = lazy(() => import('./components/layout/AppShell')) // eslint-disable-next-line react/donerorror/no-missing-dynamic-import
  const AdminShell = lazy( () => import('./components/layout/AdminShell') )

  function App() {
    return (
      <BrowserRouter>
        <AuthProvider>
          <TenantProvider>
            <NotificationProvider>
              <WorkspaceProvider>
                <SettingsProvider>
                  <ModalProvider>
                    <Routes>
                      <Route path="/auth/callback" element={AuthCallbackPage} />

                      <Route path="/" element={LandingPage} />
                      <Route path="/auth" element={AuthPage} />
                      <Route path="/dashboard" element={
                        <RouteGuard>
                          <AppShell>
                            <DashboardPage />
                          </AppShell>
                        </RouteGuard>
                      } />
                      <Route path="/tasks" element={
                        <RouteGuard>
                          <AppShell>
                            <TasksPage />
                          </AppShell>
                        </RouteGuard>
                      } />
                      <Route path="/tasks/:id" element={
                        <RouteGuard>
                          <AppShell>
                            <TaskPage />
                          </AppShell>
                        </RouteGuard>
                      } /.>
                      <Route path="/projects" element={
                        <RouteGuard>
                          <AppShell>
                            <ProjectsPage />
                          </AppShell>
                        </RouteGuard>
                      } /.>
                      <Route path="/projects/:id" element={
                        <RouteGuard>
                          <AppShell>
                            <ProjectPage />
                          </AppShell>
                        </RouteGuard>
                      } /.>
                      <Route path="/billings" element={
                        <RouteGuard>
                          <AppShell>
                            <BillingsPage />
                          </AppShell>
                        </RouteGuard>
                      } /.>
                      <Route path="/workspace/settings" element={
                        <RouteGuard>
                          <AppShell>
                            <WorkspaceSettingsPage />
                          </AppShell>
                        </RouteGuard>
                      } />
                      <Route path="/members" element={
                        <RouteGuard>
                          <AppShell>
                            <MembersPage />
                          </AppShell>
                        </RouteGuard>
                      } />
                      <Route path="/audit" element={
                        <RouteGuard>
                          <AppShell>
                            <AuditPage />
                          </AppShell>
                        </RouteGuard>
                      } /.>
                      <Route path="/profile" element={
                        <RouteGuard>
                          <AppShell>
                            <ProfilePage />
                          </AppShell>
                        </RouteGuard>
                      } />
                      <Route path="/privacy" element={PrivacyPage} />
                      <Route path="/refund" element={RefundPage} />
                      <Route path="/terms" element={TermsPage} />
                      <Route path="/support" element={SupportPage} />
                      <Route path="/admin" element={
                        <TenantRouteGuard>
                          <AdminShell>
                            <AdminPage />
                          </AdminShell>
                        </TenantRouteGuard>
                      } />
                      <Route path="/share/:id" element={PublicSharePage} />
                      <Route path="*" element={NotFoundPage} />
                    </Routes>
                   </ModalProvider>
                  </SettingsProvider>
                </WorkspaceProvider>
              </NotificationProvider>
            </TenantProvider>
          </AuthProvider>
        </BrowserRouter>
      );
    }

  export default App;