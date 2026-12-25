import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Plus } from '@phosphor-icons/react'

import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import PageSection from '../../components/ui/pageSection/pageSection.jsx'
import Toast from '../../components/ui/toast/toast.jsx'
import { useWorkspace } from '../../context/workspaceContext.jsx'
import api from '../../api/apiClient.js'
import {
  isWorkspaceLimitError,
  workspaceErrorMessage,
} from '../../utils/workspaceErrors.js'
import styles from './workspacesPage.module.css'

function roleLabel(role) {
  if (!role) return ''
  return role.charAt(0).toUpperCase() + role.slice(1)
}

export default function WorkspacesPage() {
  const {
    workspaces,
    limits,
    currentWorkspace,
    createWorkspace,
    openWorkspace,
    refreshWorkspaces,
  } = useWorkspace()

  const [name, setName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const [toast, setToast] = useState('')
  const [activatingId, setActivatingId] = useState('')
  const [actionError, setActionError] = useState('')

  const handleActivate = async (workspace) => {
    if (activatingId) return
    setActivatingId(workspace.id)
    setActionError('')
    try {
      const response = await api.post(`/workspaces/${workspace.id}/activate`)
      await refreshWorkspaces()
      const pausedOthers = response?.data?.pausedWorkspaces ?? []
      setToast(
        pausedOthers.length > 0
          ? `${workspace.name} is active. ${pausedOthers.map((item) => item.name).join(', ')} ${pausedOthers.length === 1 ? 'is' : 'are'} now paused.`
          : `${workspace.name} is now active.`,
      )
    } catch (requestError) {
      setActionError(workspaceErrorMessage(requestError))
    } finally {
      setActivatingId('')
    }
  }

  const limit = limits?.ownedWorkspaces
  const ownedCount = limits?.ownedWorkspaceCount ?? 0
  const limitReached = limit !== null && limit !== undefined && ownedCount >= limit

  const handleCreate = async (event) => {
    event.preventDefault()

    if (isCreating) return

    const trimmed = name.trim()

    if (!trimmed) {
      setError('Enter a workspace name.')
      setErrorCode('')
      return
    }

    setIsCreating(true)
    setError('')
    setErrorCode('')

    try {
      const workspace = await createWorkspace(trimmed)
      setName('')
      setToast(`${workspace.name} created. Opening it now...`)
      openWorkspace(workspace.id, '/dashboard')
    } catch (requestError) {
      setError(workspaceErrorMessage(requestError))
      setErrorCode(requestError?.code || '')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <PageLayout
      title="Workspaces"
      subtitle="Your workspaces"
      actions={
        <Link className="ghost-btn" to="/settings">
          Back to settings
        </Link>
      }
    >
      <PageSection>
        <div className={styles.page}>
          {actionError ? (
            <div className={styles.error} role="alert">
              <span>{actionError}</span>
            </div>
          ) : null}

          <section className={styles.card}>
            <div className={styles.sectionHeader}>
              <div>
                <span className={styles.eyebrow}>Switch workspace</span>
                <h2>Your workspaces</h2>
                <p>
                  Choose a workspace to make it current. Switching reloads the
                  page data for that workspace.
                </p>
              </div>
            </div>

            <div className={styles.workspaceList}>
              {workspaces.map((workspace) => {
                const isCurrent =
                  String(workspace.id) === String(currentWorkspace?.id)

                return (
                  <div
                    key={workspace.id}
                    className={
                      isCurrent
                        ? `${styles.workspaceRow} ${styles.workspaceRowCurrent}`
                        : styles.workspaceRow
                    }
                  >
                    <div className={styles.workspaceCopy}>
                      <div className={styles.workspaceLogo} aria-hidden="true">
                        {workspace.name?.[0]?.toUpperCase() ?? 'W'}
                      </div>
                      <div>
                        <strong>{workspace.name}</strong>
                        <span>
                          {roleLabel(workspace.role)}
                          {isCurrent ? ' · Current workspace' : ''}
                          {workspace.status === 'paused'
                            ? ' · Paused (read-only)'
                            : workspace.status === 'pending_deletion'
                              ? ' · Pending deletion (read-only)'
                              : ''}
                        </span>
                        {workspace.status === 'paused' ? (
                          <span>
                            {workspace.pausedReason === 'payment_failed'
                              ? 'Paused because the last payment did not go through. Update billing or make this workspace active.'
                              : 'Plan active-workspace limit reached. Upgrade your plan or make this workspace active.'}
                          </span>
                        ) : null}
                        {workspace.status === 'pending_deletion' ? (
                          <span>
                            Scheduled for deletion{' '}
                            {workspace.deletionScheduledFor
                              ? new Date(
                                  workspace.deletionScheduledFor,
                                ).toLocaleDateString()
                              : ''}
                            . Cancel deletion from Organisation settings to keep it.
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className={styles.workspaceActions}>
                      {workspace.status === 'paused' && workspace.canDelete ? (
                        <button
                          type="button"
                          className="primary-btn"
                          onClick={() => handleActivate(workspace)}
                          disabled={Boolean(activatingId)}
                        >
                          {activatingId === workspace.id
                            ? 'Activating...'
                            : 'Make active'}
                        </button>
                      ) : null}

                      {isCurrent ? (
                        <span className={styles.currentBadge}>
                          <Check size={14} weight="bold" aria-hidden="true" />
                          Current
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="ghost-btn"
                          onClick={() => openWorkspace(workspace.id, '/dashboard')}
                        >
                          Open workspace
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className={styles.card}>
            <div className={styles.sectionHeader}>
              <div>
                <span className={styles.eyebrow}>Create</span>
                <h2>New workspace</h2>
                <p>
                  A new workspace starts on your current account plan. Billing
                  stays with this account.
                </p>
              </div>
              <span className={styles.limitBadge}>
                {limit === null || limit === undefined
                  ? `${ownedCount} owned · Unlimited`
                  : `${ownedCount} of ${limit} owned workspaces used`}
              </span>
            </div>

            {limitReached ? (
              <div className={styles.limitNotice} role="status">
                <div>
                  <strong>Workspace limit reached</strong>
                  <p>
                    Your plan allows {limit} owned workspace
                    {limit === 1 ? '' : 's'}. Upgrade your plan to create another
                    workspace.
                  </p>
                </div>
                {currentWorkspace?.canManageBilling ? (
                  <Link className="primary-btn" to="/settings/billing">
                    View plans
                  </Link>
                ) : null}
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleCreate}>
                <label htmlFor="workspace-name">Workspace name</label>
                <div className={styles.formRow}>
                  <input
                    id="workspace-name"
                    name="workspaceName"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value)
                      if (error) setError('')
                    }}
                    placeholder="For example, Northwind Studio"
                    maxLength={100}
                    disabled={isCreating}
                  />
                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={isCreating}
                  >
                    <Plus size={16} weight="bold" aria-hidden="true" />
                    {isCreating ? 'Creating...' : 'Create workspace'}
                  </button>
                </div>
              </form>
            )}

            {error ? (
              <div className={styles.error} role="alert">
                <span>{error}</span>
                {isWorkspaceLimitError({ code: errorCode }) ? (
                  <Link to="/settings/billing">View plans</Link>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>
      </PageSection>

      <Toast
        title="Workspaces"
        message={toast}
        visible={Boolean(toast)}
        onClose={() => setToast('')}
      />
    </PageLayout>
  )
}
