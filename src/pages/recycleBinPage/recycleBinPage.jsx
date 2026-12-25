import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import PageSection from '../../components/ui/pageSection/pageSection.jsx'
import ConfirmDialog from '../../components/ui/confirmDialog/confirmDialog.jsx'
import Toast from '../../components/ui/toast/toast.jsx'
import { useWorkspace } from '../../context/workspaceContext.jsx'
import api from '../../api/apiClient.js'
import {
  canManageRecycleBin,
  workspaceErrorMessage,
} from '../../utils/workspaceErrors.js'
import styles from './recycleBinPage.module.css'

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

export default function RecycleBinPage() {
  const { currentRole } = useWorkspace()
  const canManage = canManageRecycleBin(currentRole)

  const [items, setItems] = useState([])
  const [retentionDays, setRetentionDays] = useState(30)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyKey, setBusyKey] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const [toast, setToast] = useState('')

  const loadItems = useCallback(async () => {
    setError('')
    try {
      const response = await api.get('/recycle-bin')
      setItems(Array.isArray(response?.items) ? response.items : [])
      setRetentionDays(response?.retentionDays ?? 30)
    } catch (requestError) {
      setError(workspaceErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads recycle bin data from the API
    loadItems()
  }, [loadItems])

  const canRestoreItem = (item) =>
    canManage || item.type === 'subtasks'

  const handleRestore = async (item) => {
    if (!canRestoreItem(item) || busyKey) return
    const key = `${item.type}:${item.id}`
    setBusyKey(key)
    setError('')
    try {
      await api.post(`/recycle-bin/${item.type}/${item.id}/restore`)
      await loadItems()
      setToast(`"${item.title}" restored.`)
    } catch (requestError) {
      setError(workspaceErrorMessage(requestError))
    } finally {
      setBusyKey('')
    }
  }

  const handlePermanentDelete = async () => {
    if (!toDelete || !canManage) return
    const target = toDelete
    setToDelete(null)
    const key = `${target.type}:${target.id}`
    setBusyKey(key)
    setError('')
    try {
      await api.delete(`/recycle-bin/${target.type}/${target.id}`)
      await loadItems()
      setToast(`"${target.title}" permanently deleted.`)
    } catch (requestError) {
      setError(workspaceErrorMessage(requestError))
    } finally {
      setBusyKey('')
    }
  }

  return (
    <PageLayout
      title="Recycle bin"
      subtitle="Workspace data lifecycle"
      actions={
        <Link className="ghost-btn" to="/settings">
          Back to settings
        </Link>
      }
    >
      <PageSection>
        <div className={styles.page}>
          <section className={styles.hero}>
            <div>
              <span className={styles.eyebrow}>Removed records</span>
              <h2>Recycle bin</h2>
              <p>
                Deleted clients, leads, projects, tasks, subtasks,
                deliverables, documents, meetings, follow-ups and project
                templates stay here for {retentionDays} days. Restore a
                record with its children, or delete it permanently now.
              </p>
            </div>
            <span className={styles.retentionBadge}>
              Kept for {retentionDays} days
            </span>
          </section>

          {!canManage ? (
            <div className={styles.notice}>
              You can view the recycle bin and restore deleted subtasks. Only a
              workspace Owner or Admin can restore other records or delete
              records permanently.
            </div>
          ) : null}

          {error ? (
            <div className={styles.error} role="alert">
              {error}
            </div>
          ) : null}

          {isLoading ? (
            <div className={styles.empty}>
              <p>Loading recycle bin...</p>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.empty}>
              <strong>The recycle bin is empty</strong>
              <p>Records you delete appear here for {retentionDays} days.</p>
            </div>
          ) : (
            <div className={styles.list}>
              {items.map((item) => {
                const key = `${item.type}:${item.id}`
                return (
                  <article className={styles.item} key={key}>
                    <div className={styles.itemCopy}>
                      <span className={styles.type}>{item.label}</span>
                      <strong>{item.title || 'Untitled record'}</strong>
                      <p>
                        Deleted {formatDate(item.deletedAt)}
                        {item.deletedBy?.name
                          ? ` by ${item.deletedBy.name}`
                          : ''}
                        {' · '}
                        Permanent deletion after {formatDate(item.expiresAt)}
                      </p>
                    </div>

                    {canRestoreItem(item) ? (
                      <div className={styles.itemActions}>
                        <button
                          className={styles.restoreButton}
                          type="button"
                          onClick={() => handleRestore(item)}
                          disabled={Boolean(busyKey)}
                        >
                          {busyKey === key ? 'Restoring...' : 'Restore'}
                        </button>
                        {canManage ? (
                          <button
                            className={styles.deleteButton}
                            type="button"
                            onClick={() => setToDelete(item)}
                            disabled={Boolean(busyKey)}
                          >
                            Delete permanently
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </PageSection>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete permanently"
        message={`Permanently delete "${toDelete?.title ?? ''}" and its children? This cannot be undone.`}
        confirmLabel="Delete permanently"
        onClose={() => setToDelete(null)}
        onConfirm={handlePermanentDelete}
      />

      <Toast
        title="Recycle bin"
        message={toast}
        visible={Boolean(toast)}
        onClose={() => setToast('')}
      />
    </PageLayout>
  )
}
