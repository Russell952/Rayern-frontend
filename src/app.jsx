import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import './app.css'

import ProtectedRoute from './components/routing/protectedRoute/protectedRoute.jsx'
import PublicRoute from './components/routing/publicRoute/publicRoute.jsx'
import RouteDataProviders from './components/routing/routeDataProviders/routeDataProviders.jsx'
import CookieBanner from './components/consent/cookieBanner.jsx'
import BarLoader from './components/barLoader/barLoader.jsx'
import { useConsent } from './context/consentContext.jsx'
import { FeatureFlagProvider, useFeatureFlags } from './context/featureFlagContext.jsx'
import { DeliverableProvider } from './context/deliverableContext.jsx'
import { recordVisit } from './utils/visitorMeasurement.js'

const DashboardPage = lazy(() => import('./pages/dashboardPage/dashboardPage.jsx'))
const ClientsPage = lazy(() => import('./pages/clientsPage/clientsPage.jsx'))
const ClientProfilePage = lazy(() => import('./pages/clientProfilePage/clientProfilePage.jsx'))
const LeadsPage = lazy(() => import('./pages/leadsPage/leadsPage.jsx'))
const LeadsProfilePage = lazy(() => import('./pages/leadsProfilePage/leadsProfilePage.jsx'))
const ProjectsPage = lazy(() => import('./pages/projectsPage/projectsPage.jsx'))
const TasksPage = lazy(() => import('./pages/tasksPage/tasksPage.jsx'))
const DocumentsPage = lazy(() => import('./pages/documentsPage/documentsPage.jsx'))
const SettingsPage = lazy(() => import('./pages/settingsPage/settingsPage.jsx'))
const DeliverablesPage = lazy(() => import('./pages/deliverablesPage/deliverablesPage.jsx'))
const ReviewPage = lazy(() => import('./pages/reviewPage/reviewPage.jsx'))
const PublicReviewPage = lazy(() => import('./pages/reviewPage/publicReviewPage.jsx'))
const BillingPage = lazy(() => import('./pages/billingsPage/billingsPage.jsx'))
const NotificationsPage = lazy(() => import('./pages/notificationsPage/notificationsPage.jsx'))
const ProfileSettingsPage = lazy(() => import('./pages/profileSettingsPage/profileSettingsPage.jsx'))
const WorkspaceSettingsPage = lazy(() => import('./pages/workspaceSettingsPage/workspaceSettingsPage.jsx'))
const MeetingsPage = lazy(() => import('./pages/meetingsPage/meetingsPage.jsx'))
const MeetingProvider = lazy(() =>
  import('./context/meetingContext.jsx').then((module) => ({
    default: module.MeetingProvider,
  })),
)
const ProjectProfilePage = lazy(() => import('./pages/projectProfilePage/projectProfilePage.jsx'))
const TaskProfilePage = lazy(() => import('./pages/taskProfilePage/taskProfilePage.jsx'))
const LoginPage = lazy(() => import('./pages/loginPage/loginPage.jsx'))
const SignupPage = lazy(() => import('./pages/signupPage/signupPage.jsx'))
const ForgotPasswordPage = lazy(() => import('./pages/forgotPasswordPage/forgotPasswordPage.jsx'))
const ResetPasswordPage = lazy(() => import('./pages/resetPasswordPage/resetPasswordPage.jsx'))
const VerifyEmailPage = lazy(() => import('./pages/verifyEmailPage/verifyEmailPage.jsx'))
const NotificationSettingsPage = lazy(() => import('./pages/notificationSettingsPage/notificationSettingsPage.jsx'))
const AdminWaitlistPage = lazy(() => import('./pages/adminWaitlistPage/adminWaitlistPage.jsx'))
const ActionCenterPage = lazy(() => import('./pages/actionCenterPage/actionCenterPage.jsx'))
const FollowUpsPage = lazy(() => import('./pages/followUpsPage/followUpsPage.jsx'))
const AccountDeletedPage = lazy(() => import('./pages/accountDeletedPage/accountDeletedPage.jsx'))
const UnsubscribePage = lazy(() => import('./pages/unsubscribePage/unsubscribePage.jsx'))
const TermsPage = lazy(() => import('./pages/termsPage/termsPage.jsx'))
const PrivacyPage = lazy(() => import('./pages/privacyPage/privacyPage.jsx'))
const RefundPage = lazy(() => import('./pages/refundPage/refundPage.jsx'))
const InvitePage = lazy(() => import('./pages/invitePage/invitePage.jsx'))
const WorkspacesPage = lazy(() => import('./pages/workspacesPage/workspacesPage.jsx'))
const MembersPage = lazy(() => import('./pages/membersPage/membersPage.jsx'))
const RecycleBinPage = lazy(() => import('./pages/recycleBinPage/recycleBinPage.jsx'))
const WorkspaceDeletePage = lazy(() => import('./pages/workspaceDeletePage/workspaceDeletePage.jsx'))

import HomeRoute from './components/routing/homeRoute/homeRoute.jsx'

function FeatureRoute({ feature, children }) {
  const { isEnabled } = useFeatureFlags()

  if (!isEnabled(feature)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function App() {
  const { analytics, status } = useConsent()
  const location = useLocation()

  // App-side visit beacon for every route except the landing page,
  // which records its own "landing" surface after it mounts. The
  // once-per-day guard lives in recordVisit; consent is required.
  useEffect(() => {
    if (analytics && location.pathname !== '/') {
      recordVisit('app')
    }
  }, [analytics, location.pathname])

  return (
    <>
      <Suspense fallback={<div className="route-loading"><BarLoader /> Loading Rayern...</div>}>
        <Routes>
      {/* Root entry */}
      <Route
        path="/"
        element={<HomeRoute />}
      />

      {/* Public routes */}
      <Route element={<PublicRoute />}>
        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/signup"
          element={<SignupPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />
      </Route>

      {/* Email verification. Deliberately outside PublicRoute: a freshly
          registered user is already holding a session, and must still be
          able to reach this screen (and its resend action). */}
      <Route
        path="/verify-email"
        element={<VerifyEmailPage />}
      />

      {/* Signed-out confirmation after an account deletion. Outside
          ProtectedRoute AND PublicRoute: it must never bounce the
          visitor back into the dashboard or the login redirect. */}
      <Route
        path="/account-deleted"
        element={<AccountDeletedPage />}
      />

      {/* Marketing-email unsubscribe. Outside PublicRoute AND ProtectedRoute:
          the link must work signed in or signed out, and must never land on
          the dashboard catch-all. */}
      <Route
        path="/unsubscribe"
        element={<UnsubscribePage />}
      />

      {/* Public Terms of Service page. Available signed in or signed out. */}
      <Route
        path="/terms"
        element={<TermsPage />}
      />

      {/* Public Privacy Policy page. Available signed in or signed out. */}
      <Route
        path="/privacy"
        element={<PrivacyPage />}
      />

      {/* Public Refund Policy page. Available signed in or signed out. */}
      <Route
        path="/refund"
        element={<RefundPage />}
      />

      {/* Workspace invitation accept. Outside PublicRoute and ProtectedRoute
          so both signed-out and signed-in visitors can open the link. */}
      <Route
        path="/invite"
        element={<InvitePage />}
      />

      {/* Public client review */}
      <Route
        path="/public-review/:token"
        element={
          <DeliverableProvider loadOnMount={false}>
            <PublicReviewPage />
          </DeliverableProvider>
        }
      />

      {/* Protected routes */}
      <Route element={<FeatureFlagProvider><ProtectedRoute /></FeatureFlagProvider>}>
        <Route element={<RouteDataProviders />}>
        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />

        <Route
          path="/clients/:id"
          element={<FeatureRoute feature="clients"><ClientProfilePage /></FeatureRoute>}
        />

        <Route
          path="/clients"
          element={<FeatureRoute feature="clients"><ClientsPage /></FeatureRoute>}
        />

        <Route
          path="/leads"
          element={<FeatureRoute feature="leads"><LeadsPage /></FeatureRoute>}
        />

        <Route
          path="/leads/:id"
          element={<FeatureRoute feature="leads"><LeadsProfilePage /></FeatureRoute>}
        />

        <Route
          path="/projects"
          element={<FeatureRoute feature="projects"><ProjectsPage /></FeatureRoute>}
        />

        <Route
          path="/projects/:id"
          element={<FeatureRoute feature="projects"><ProjectProfilePage /></FeatureRoute>}
        />

        <Route
          path="/tasks"
          element={<FeatureRoute feature="tasks"><TasksPage /></FeatureRoute>}
        />

        <Route
          path="/tasks/:id"
          element={<FeatureRoute feature="tasks"><TaskProfilePage /></FeatureRoute>}
        />

        <Route
          path="/meetings"
          element={
            <Suspense fallback={<div className="route-loading">Loading meetings...</div>}>
              <MeetingProvider>
                <FeatureRoute feature="meetings"><MeetingsPage /></FeatureRoute>
              </MeetingProvider>
            </Suspense>
          }
        />

        <Route
          path="/documents"
          element={<FeatureRoute feature="documents"><DocumentsPage /></FeatureRoute>}
        />

        <Route
          path="/deliverables"
          element={<FeatureRoute feature="deliverables"><DeliverablesPage /></FeatureRoute>}
        />

        <Route
          path="/review/:id"
          element={<FeatureRoute feature="reviews"><ReviewPage /></FeatureRoute>}
        />

        <Route
          path="/settings"
          element={<SettingsPage />}
        />

        <Route
          path="/settings/billing"
          element={<FeatureRoute feature="billing"><BillingPage /></FeatureRoute>}
        />

        <Route
          path="/notifications"
          element={<FeatureRoute feature="notifications"><NotificationsPage /></FeatureRoute>}
        />

        <Route
          path="/settings/profile"
          element={<ProfileSettingsPage />}
        />

        <Route
          path="/settings/workspace"
          element={<WorkspaceSettingsPage />}
        />

        <Route
          path="/settings/members"
          element={<FeatureRoute feature="teams"><MembersPage /></FeatureRoute>}
        />

        <Route
          path="/settings/workspaces"
          element={<FeatureRoute feature="workspaces"><WorkspacesPage /></FeatureRoute>}
        />

        <Route
          path="/settings/recycle-bin"
          element={<FeatureRoute feature="recyclebin"><RecycleBinPage /></FeatureRoute>}
        />

        <Route
          path="/settings/workspace/delete"
          element={<WorkspaceDeletePage />}
        />

        <Route
          path="/settings/notifications"
          element={<NotificationSettingsPage />}
        />

        <Route
          path="/admin/waitlist"
          element={<FeatureRoute feature="waitlist"><AdminWaitlistPage /></FeatureRoute>}
        />

        <Route
          path="/action-center"
          element={<FeatureRoute feature="actioncenter"><ActionCenterPage /></FeatureRoute>}
        />

        <Route
          path="/follow-ups"
          element={<FeatureRoute feature="followups"><FollowUpsPage /></FeatureRoute>}
        />

        <Route
          path="*"
          element={<DashboardPage />}
        />
        </Route>
      </Route>
        </Routes>
      </Suspense>

      {/* Vercel Analytics starts only after an analytics choice that
          allows it, and never after a rejection. */}
      {analytics ? <Analytics /> : null}

      <CookieBanner />

      {/* Announced to screen readers after a choice is saved. */}
      <p
        role="status"
        aria-live="polite"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          margin: '-1px',
          padding: 0,
          overflow: 'hidden',
          clip: 'rect(0 0 0 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        {status}
      </p>
    </>
  )
}

export default App
