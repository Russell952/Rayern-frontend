import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import PageSection from '../../components/ui/pageSection/pageSection.jsx'
import Toast from '../../components/ui/toast/toast.jsx'
import { useWorkspace } from '../../context/workspaceContext.jsx'
import api from '../../api/apiClient.js'
import { workspaceErrorMessage } from '../../utils/workspaceErrors.js'
import styles from './workspaceDeletePage.module.css'

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function WorkspaceDeletePage() {
  const navigate = useNavigate()
  const {
    currentWorkspace,
    currentRole,
    refreshWorkspaces,
  } = useWorkspace()

  const [deletion, setDeletion] = useState(null)
  const [confirmation, setConfirmation] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const canManage =
    currentRole === 'owner' && currentWorkspace?.canDelete !== false

  useEffect(() => {
    let active = true

    api
      .get('/workspace/deletion')
      .then((response) => {
        if (active) {
          setDeletion(response?.data?.deletion ?? null)
        }
      })
      .catch((requestError) => {
        if (active) setError(workspaceErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const pending = deletion?.status === 'pending_deletion'
  const workspaceName = currentWorkspace?.name ?? deletion?.name ?? ''

  const handleRequest = async (event) => {
    event.preventDefault()
    if (isBusy || !canManage) return
    if (confirmation.trim() !== workspaceName) {
      setError('Type the workspace name exactly to confirm deletion.')
      return
    }

    setIsBusy(true)
    setError('')
    try {
      const response = await api.post('/workspace/deletion', {
        confirmation: confirmation.trim(),
      })
      setDeletion(response?.data?.deletion ?? null)
      setConfirmation('')
      await refreshWorkspaces()
      setToast('Deletion scheduled. The workspace is now read-only.')
    } catch (requestError) {
      setError(workspaceErrorMessage(requestError))
    } finally {
      setIsBusy(false)
    }
  }

  const handleCancel = async () => {
    if (isBusy || !canManage) return
    setIsBusy(true)
    setError('')
    try {
      const response = await api.delete('/workspace/deletion')
      setDeletion(response?.data?.deletion ?? null)
      await refreshWorkspaces()
      setToast('Workspace deletion cancelled.')
    } catch (requestError) {
      setError(workspaceErrorMessage(requestError))
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <PageLayout
      title="Delete workspace"
      subtitle="Workspace lifecycle"
      actions={
        <Link className="ghost-btn" to="/settings/workspace">
          Back to organisation settings
        </Link>
      }
    >
      <PageSection>
        <div className={styles.page}>
          {error ? (
            <div className={styles.error} role="alert">
              {error}
            </div>
          ) : null}

          {isLoading ? (
            <section className={styles.card}>
              <p>Loading workspace deletion status...</p>
            </section>
          ) : !canManage ? (
            <section className={styles.card}>
              <span className={styles.eyebrow}>Owner only</span>
              <h2>Only the workspace Owner can delete this workspace</h2>
              <p>
                Ask the workspace Owner to request or cancel deletion. No data
                was changed.
              </p>
              <div className={styles.actions}>
                <Link className="ghost-btn" to="/settings/workspace">
                  Back
                </Link>
              </div>
            </section>
          ) : pending ? (
            <section className={styles.card}>
              <span className={styles.eyebrow}>Pending deletion</span>
              <h2>{workspaceName} is scheduled for deletion</h2>
              <span className={styles.pendingDate}>
                Scheduled for {formatDate(deletion.deletionScheduledFor)}
              </span>
              <div className={styles.warning}>
                <strong>Pending period:</strong> this workspace is read-only
                while deletion is pending. Members keep read access. On the
                scheduled date, the workspace data and its memberships are
                permanently deleted. Nothing is deleted silently.
              </div>
              <div className={styles.actions}>
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={handleCancel}
                  disabled={isBusy}
                >
                  {isBusy ? 'Cancelling...' : 'Cancel deletion and keep workspace'}
                </button>
                <button
                  className="ghost-btn"
                  type="button"
                  onClick={() => navigate('/dashboard')}
                >
                  Return to dashboard
                </button>
              </div>
            </section>
          ) : (
            <section className={styles.card}>
              <span className={styles.eyebrow}>Danger zone</span>
              <h2>Delete {workspaceName}</h2>
              <p>
                This starts a pending deletion period. The workspace becomes
                read-only, and the Owner can cancel before the scheduled date.
                When the period ends, all workspace data and memberships are
                permanently removed.
              </p>
              <div className={styles.warning}>
                This cannot be undone after the pending period ends. Billing
                and exports stay open during the pending period.
              </div>
              <form className={styles.form} onSubmit={handleRequest}>
                <label htmlFor="delete-workspace-confirmation">
                  Type the workspace name &ldquo;{workspaceName}&rdquo; to confirm
                </label>
                <input
                  id="delete-workspace-confirmation"
                  type="text"
                  value={confirmation}
                  onChange={(event) => {
                    setConfirmation(event.target.value)
                    if (error) setError('')
                  }}
                  placeholder={workspaceName}
                  disabled={isBusy}
                  autoComplete="off"
                />
                <div className={styles.actions}>
                  <button
                    className={styles.dangerButton}
                    type="submit"
                    disabled={
                      isBusy || confirmation.trim() !== workspaceName || !workspaceName
                    }
                  >
                    {isBusy ? 'Scheduling...' : 'Request workspace deletion'}
                  </button>
                  <Link className="ghost-btn" to="/settings/workspace">
                    Keep workspace
                  </Link>
                </div>
              </form>
            </section>
          )}
        </div>
      </PageSection>

      <Toast
        title="Workspace deletion"
        message={toast}
        visible={Boolean(toast)}
        onClose={() => setToast('')}
      />
    </PageLayout>
  )
}
