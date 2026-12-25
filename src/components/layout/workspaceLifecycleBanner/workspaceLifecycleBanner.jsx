import { Link } from 'react-router-dom'
import { useWorkspace } from '../../../context/workspaceContext.jsx'
import styles from './workspaceLifecycleBanner.module.css'

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function WorkspaceLifecycleBanner() {
  const { currentWorkspace, currentRole } = useWorkspace()

  if (!currentWorkspace) return null

  const status = currentWorkspace.status ?? 'active'
  const isOwner = currentRole === 'owner'
  const canManageBilling = Boolean(currentWorkspace.canManageBilling)
  const paymentFailed = currentWorkspace.pausedReason === 'payment_failed'

  if (status === 'paused') {
    return (
      <div className={styles.banner} role="status" aria-live="polite">
        <div className={styles.copy}>
          <strong>This workspace is paused and read-only</strong>
          <p>
            {paymentFailed
              ? 'Your last payment did not go through, so this workspace is paused. You can still read and export data. Writes, new records and invitations are blocked.'
              : 'Your plan\'s limit for active workspaces was reached, so this workspace is paused. You can still read and export data. Writes, new records and invitations are blocked.'}
          </p>
          <p className={styles.fix}>
            {paymentFailed
              ? 'Fix: update your payment method in Billing, or open Workspaces and choose which workspace stays active.'
              : 'Fix: upgrade your plan, or open Workspaces and choose which workspace stays active.'}
            {isOwner ? '' : ' Ask the workspace Owner to choose.'}
          </p>
        </div>
        <div className={styles.actions}>
          <Link className="ghost-btn" to="/settings/workspaces">
            Open workspaces
          </Link>
          {canManageBilling ? (
            <Link className="primary-btn" to="/settings/billing">
              {paymentFailed ? 'Update billing' : 'View plans'}
            </Link>
          ) : null}
        </div>
      </div>
    )
  }

  if (status === 'pending_deletion') {
    return (
      <div
        className={`${styles.banner} ${styles.danger}`}
        role="status"
        aria-live="polite"
      >
        <div className={styles.copy}>
          <strong>This workspace is pending deletion and read-only</strong>
          <p>
            Scheduled for permanent deletion on{' '}
            {formatDate(currentWorkspace.deletionScheduledFor) || 'a future date'}.
            Data is still readable until then.
          </p>
          <p className={styles.fix}>
            Fix: cancel the deletion request before the scheduled date to keep
            this workspace and its data.
          </p>
        </div>
        <div className={styles.actions}>
          <Link className="ghost-btn" to="/settings/workspace/delete">
            Manage deletion
          </Link>
        </div>
      </div>
    )
  }

  return null
}
