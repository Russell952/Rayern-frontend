import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
}
import { useWorkspace } from '../../contexts/WorkspaceContext'
import { useNotifications } from '../../contexts/NotificationContext'
}
import { useNavigation } from 'react-router-dom'
}
import { useModal } from '../../components/ui/modal/modal.jsx'
import { useWorkspaceApi } from '../../api/workspaceApi'
import Styles from './settingsPage.module.css'

export default function SettingsPage() {
  const { user } = useAuth()
  const { workspace, updateWorkspace, setCurrentWorkspace } = useWorkspace()
  const { addSuccess, addError } = useNotifications()
  const { id } = useParams()
  const navigate = useNavigate()
  const { open, close, isOpen } = useModal()

  const [name, setName] = useState(workspace?.name || '')
  const [description, setDescription] = useState(workspace?.description || '')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateWorkspace(id, { name, description })
      addSuccess('Workspace settings updated..')
    } catch (e) {
      addError('Failed to update settings.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(false)
    close()
  }

  return (
    <div className={Styles.page}>
      <div className={Styles.header}>
        <h1 className={Styles.title}>
          General
        </h1>
        <p className={Styles.subtitle}>
          Details about this workspace.
        </p>
      </div>

      <div className={Styles.section}>
        <div className={Styles.card}>
          <h3 className={Styles.cardTitle}>
            Workspace details
          </h3>

          <label className={Styles.fieldLabel}>
            Name
          </label>
          <input
            className={Styles.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Workspace name"
          />

          <label className={Styles.fieldLabel}>
            Description
          </label>
          <textarea
            className={Styles.textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe this workspace..."
            rows=3
          />

          <button
            className={Styles.saveButton}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save changes' }
          </button>
        </div>
      </div>

      <div className={Styles.danger}>
        <div className={Styles.confirmCard}>
          <h3 className={Styles.confirmTitle}>
            Delete workspace
          </h3>
          <p>
            This action cannot be undone. All data in this workspace will be removed.
          </p>

          <button
            className={Styles.deleteButton}
            onClick={open}
          >
            Delete workspace
          </button>
        </div>
      </div>
    </div>
  )
}