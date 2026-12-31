import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  House,
  Users,
  Handshake,
  Kanban,
  CheckSquare,
  CalendarCheck,
  Files,
  Package,
  ChatCircleText,
  Gear,
  Trash,
  List,
  X,
  SignOut,
} from '@phosphor-icons/react'

import logo from '/rayern-favicons.webp'

import { useAuth } from '../../../context/authContext.jsx'
import { useFeatureFlags } from '../../../context/featureFlagContext.jsx'
import FeedbackModal from '../../feedbackModal/feedbackModal.jsx'
import CookiePreferencesButton from '../../consent/cookiePreferencesButton.jsx'
import WorkspaceSwitcher from '../workspaceSwitcher/workspaceSwitcher.jsx'

const items = [
  { to: '/dashboard', label: 'Dashboard', Icon: House },
  { to: '/clients', label: 'Clients', Icon: Users, feature: 'clients' },
  { to: '/leads', label: 'Leads', Icon: Handshake, feature: 'leads' },
  { to: '/projects', label: 'Projects', Icon: Kanban, feature: 'projects' },
  { to: '/tasks', label: 'Tasks', Icon: CheckSquare, feature: 'tasks' },
  { to: '/follow-ups', label: 'Follow-ups', Icon: CalendarCheck, feature: 'followups' },
  { to: '/documents', label: 'Documents', Icon: Files, feature: 'documents' },
  { to: '/deliverables', label: 'Deliverables', Icon: Package, feature: 'deliverables' },
  { to: '/settings/recycle-bin', label: 'Recycle bin', Icon: Trash, feature: 'recyclebin' },
  { to: '/settings', label: 'Settings', Icon: Gear },
]

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false)

  const navigate = useNavigate()
  const toggleRef = useRef(null)

  const { logout } = useAuth()
  const { isEnabled } = useFeatureFlags()

  const closeSidebar = () => setIsOpen(false)

  // On small screens the sidebar is an off-canvas panel.
  // Escape closes it and returns focus to the toggle button.
  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        toggleRef.current?.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  const handleSignOut = async () => {
    if (isSigningOut) return

    setIsSigningOut(true)
    closeSidebar()

    await logout()

    navigate('/login', { replace: true })
  }

  return (
    <div className="sidebar-shell">
      <button
        ref={toggleRef}
        className="sidebar-toggle"
        type="button"
        aria-label={isOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={isOpen}
        aria-controls="workspace-sidebar"
        onClick={() => setIsOpen((value) => !value)}
      >
        {isOpen ? <X weight="bold" /> : <List weight="bold" />}
      </button>

      <button className={`sidebar-overlay ${isOpen ? 'is-visible' : ''}`} type="button" aria-label="Close navigation" onClick={closeSidebar} />

      <aside id="workspace-sidebar" className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Workspace navigation">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true">
            <img src={logo} alt="" className='rayern-logo' />
          </div>
          <div>
            <h2>RAYERN</h2>
            <p className="eyebrow">Client Workspace</p>
          </div>
        </div>

        <WorkspaceSwitcher />

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {items.filter(({ feature }) => !feature || isEnabled(feature)).map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => (isActive ? 'active' : '')}
              end={to === '/dashboard'}
              onClick={closeSidebar}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className="sidebar-nav-icon"
                    weight={isActive ? 'bold' : 'regular'}
                  />
                  {label}
                </>
              )}
            </NavLink>
          ))}

          {isEnabled('feedback') ? (
          <button
            type="button"
            className="sidebar-nav-link"
            onClick={() => {
              closeSidebar()
              setIsFeedbackOpen(true)
            }}
          >
            <ChatCircleText className="sidebar-nav-icon" weight="regular" />
            Feedback
          </button>
          ) : null}
        </nav>

        <div className="sidebar-footer">
          <CookiePreferencesButton className="sidebar-preferences" />

          <button
            className="sidebar-signout"
            type="button"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            <SignOut className="sidebar-nav-icon" />
            {isSigningOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </aside>

      <FeedbackModal
        open={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </div>
  )
}
