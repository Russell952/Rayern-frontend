import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Check, WarningCircle } from '@phosphor-icons/react'

import api from '../../api/apiClient.js'
import { useAuth } from '../../context/authContext.jsx'
import { useWorkspace } from '../../context/workspaceContext.jsx'
import { workspaceErrorMessage } from '../../utils/workspaceErrors.js'
import styles from './invitePage.module.css'

function roleLabel(role) {
  if (!role) return 'Member'
  return role === 'admin' ? 'Admin' : 'Member'
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function InvitePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = (searchParams.get('token') || '').trim()
  const invitePath = `/invite?token=${encodeURIComponent(token)}`

  const { user, isAuthenticated, isLoading: isAuthLoading, logout } = useAuth()
  const { refreshWorkspaces, openWorkspace } = useWorkspace()

  const [invitation, setInvitation] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [acceptedWorkspace, setAcceptedWorkspace] = useState(null)
  const [isDeclined, setIsDeclined] = useState(false)

  useEffect(() => {
    let active = true

    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no network request is needed for a missing token
      setIsLoading(false)
      setLoadError('This invitation link is not valid.')
      return () => {
        active = false
      }
    }

    setIsLoading(true)
    setLoadError('')
    setActionError('')
    setAcceptedWorkspace(null)
    setIsDeclined(false)

    api
      .get(`/invitations/${encodeURIComponent(token)}`)
      .then((response) => {
        if (!active) return
        const next = response?.data?.invitation
        if (!next) {
          throw new Error('Invalid invitation response.')
        }
        setInvitation(next)
      })
      .catch((requestError) => {
        if (!active) return
        setInvitation(null)
        setLoadError(workspaceErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  const signedInEmail = (user?.email || '').trim().toLowerCase()
  const invitedEmail = (invitation?.email || '').trim().toLowerCase()
  const emailMatches = Boolean(signedInEmail) && signedInEmail === invitedEmail

  const handleAccept = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)
    setActionError('')

    try {
      const response = await api.post(
        `/invitations/${encodeURIComponent(token)}/accept`,
        {},
      )
      const result = response?.data || {}
      const workspace = result.workspace || result.invitedWorkspace || null
      setAcceptedWorkspace(workspace)
      await refreshWorkspaces()
    } catch (requestError) {
      setActionError(workspaceErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDecline = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)
    setActionError('')

    try {
      await api.post(`/invitations/${encodeURIComponent(token)}/decline`, {})
      setIsDeclined(true)
    } catch (requestError) {
      setActionError(workspaceErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSignOut = async () => {
    await logout()
    setActionError('')
  }

  if (isLoading || isAuthLoading) {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <div className={styles.brand}>
            <div className={styles.brandMark} aria-hidden="true">
              <img src="/rayern-favicons.webp" alt="" />
            </div>
            <div>
              <strong>RAYERN</strong>
              <span>Workspace invitation</span>
            </div>
          </div>
          <p className={styles.muted}>Loading invitation...</p>
        </div>
      </main>
    )
  }

  if (!invitation) {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <div className={styles.brand}>
            <div className={styles.brandMark} aria-hidden="true">
              <img src="/rayern-favicons.webp" alt="" />
            </div>
            <div>
              <strong>RAYERN</strong>
              <span>Workspace invitation</span>
            </div>
          </div>

          <div className={styles.errorState} role="alert">
            <WarningCircle size={36} weight="duotone" aria-hidden="true" />
            <h1>Invitation unavailable</h1>
            <p>{loadError || 'This invitation link is not valid.'}</p>
          </div>

          <div className={styles.actions}>
            {isAuthenticated ? (
              <Link className="primary-btn" to="/dashboard">
                Go to dashboard
              </Link>
            ) : (
              <Link className="ghost-btn" to="/login">
                Back to sign in
              </Link>
            )}
          </div>
        </div>
      </main>
    )
  }

  const inviterName =
    invitation.inviter?.name ||
    [invitation.inviter?.firstName, invitation.inviter?.lastName]
      .filter(Boolean)
      .join(' ') ||
    'A workspace team member'

  if (acceptedWorkspace) {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <div className={styles.brand}>
            <div className={styles.brandMark} aria-hidden="true">
              <img src="/rayern-favicons.webp" alt="" />
            </div>
            <div>
              <strong>RAYERN</strong>
              <span>Workspace invitation</span>
            </div>
          </div>

          <div className={styles.successState} role="status">
            <span className={styles.successIcon} aria-hidden="true">
              <Check size={26} weight="bold" />
            </span>
            <span className={styles.eyebrow}>Invitation accepted</span>
            <h1>Welcome to {acceptedWorkspace.name}</h1>
            <p>
              You joined as {roleLabel(acceptedWorkspace.role)}. Your own
              workspaces and billing stay unchanged.
            </p>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className="primary-btn"
              onClick={() => openWorkspace(acceptedWorkspace.id, '/dashboard')}
            >
              Open {acceptedWorkspace.name}
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => navigate('/dashboard', { replace: true })}
            >
              Go to dashboard
            </button>
          </div>
        </div>
      </main>
    )
  }

  if (isDeclined) {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <div className={styles.brand}>
            <div className={styles.brandMark} aria-hidden="true">
              <img src="/rayern-favicons.webp" alt="" />
            </div>
            <div>
              <strong>RAYERN</strong>
              <span>Workspace invitation</span>
            </div>
          </div>

          <div className={styles.successState} role="status">
            <span className={styles.eyebrow}>Invitation declined</span>
            <h1>You declined this invitation</h1>
            <p>
              The invitation link is no longer active. Ask a workspace Owner or
              Admin if you need a new invitation.
            </p>
          </div>

          <div className={styles.actions}>
            {isAuthenticated ? (
              <Link className="primary-btn" to="/dashboard">
                Go to dashboard
              </Link>
            ) : (
              <Link className="ghost-btn" to="/login">
                Back to sign in
              </Link>
            )}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <div className={styles.brandMark} aria-hidden="true">
            <img src="/rayern-favicons.webp" alt="" />
          </div>
          <div>
            <strong>RAYERN</strong>
            <span>Workspace invitation</span>
          </div>
        </div>

        <div className={styles.hero}>
          <span className={styles.eyebrow}>You are invited</span>
          <h1>Join {invitation.workspaceName}</h1>
          <p>
            <strong>{inviterName}</strong> invited this email address to join
            the workspace as <strong>{roleLabel(invitation.role)}</strong>.
          </p>
        </div>

        <dl className={styles.details}>
          <div>
            <dt>Invited email</dt>
            <dd>{invitation.email}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{roleLabel(invitation.role)}</dd>
          </div>
          <div>
            <dt>Invited by</dt>
            <dd>{inviterName}</dd>
          </div>
          <div>
            <dt>Expires</dt>
            <dd>{formatDate(invitation.expiresAt)}</dd>
          </div>
        </dl>

        {actionError ? (
          <div className={styles.errorBox} role="alert">
            <WarningCircle size={18} weight="fill" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        ) : null}

        {isAuthenticated ? (
          emailMatches ? (
            <div className={styles.actions}>
              <button
                type="button"
                className="primary-btn"
                onClick={handleAccept}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Working...' : 'Accept invitation'}
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={handleDecline}
                disabled={isSubmitting}
              >
                Decline
              </button>
            </div>
          ) : (
            <div className={styles.identityNotice}>
              <p>
                This invitation is for <strong>{invitation.email}</strong>. You
                are signed in as <strong>{user?.email}</strong>. Sign out and
                sign in with the invited email address to accept.
              </p>
              <div className={styles.actions}>
                <button
                  type="button"
                  className="primary-btn"
                  onClick={handleSignOut}
                >
                  Sign out
                </button>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={handleDecline}
                  disabled={isSubmitting}
                >
                  Decline invitation
                </button>
              </div>
            </div>
          )
        ) : (
          <div className={styles.signedOut}>
            <p className={styles.muted}>
              Sign in with the invited email address, or create an account with
              it. Your invitation stays here while you do.
            </p>

            <div className={styles.actions}>
              <Link
                className="primary-btn"
                to="/login"
                state={{ from: invitePath }}
              >
                Sign in to accept
              </Link>
              <Link
                className="ghost-btn"
                to="/signup"
                state={{ from: invitePath }}
              >
                Create an account
              </Link>
            </div>

            <button
              type="button"
              className={styles.declineTextButton}
              onClick={handleDecline}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Working...' : 'Decline invitation'}
            </button>
          </div>
        )}

        <p className={styles.footnote}>
          Invitations are single use, expire after 7 days, and only work for the
          invited email address.
        </p>
      </div>
    </main>
  )
}
