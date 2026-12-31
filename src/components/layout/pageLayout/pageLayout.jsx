import Sidebar from '../sidebar/sidebar.jsx'
import NotificationBell from '../notificationBell/notificationBell.jsx'
import WorkspaceLifecycleBanner from '../workspaceLifecycleBanner/workspaceLifecycleBanner.jsx'
import { useWorkspace } from '../../../context/workspaceContext.jsx'
import { useFeatureFlags } from '../../../context/featureFlagContext.jsx'

export default function PageLayout({
  children,
  title,
  subtitle,
  actions,
}) {
  const { isReadOnly } = useWorkspace()
  const { isEnabled } = useFeatureFlags()

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Sidebar />

      <main id="main-content" tabIndex={-1} className="content-area">
        <header className="topbar">
          <div className="topbar-copy">
            <p className="eyebrow">
              {subtitle}
            </p>

            <h1>{title}</h1>
          </div>

          <div className="topbar-actions">
            {isEnabled('notifications') ? <NotificationBell /> : null}

            {actions}
          </div>
        </header>

        <WorkspaceLifecycleBanner />

        {isReadOnly ? (
          <fieldset
            disabled
            aria-label="Read-only workspace"
            style={{
              border: 0,
              margin: 0,
              padding: 0,
              minWidth: 0,
              width: '100%',
            }}
          >
            {children}
          </fieldset>
        ) : (
          children
        )}
      </main>
    </div>
  )
}
