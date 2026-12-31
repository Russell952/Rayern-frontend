import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Buildings,
  CaretDown,
  Check,
  Plus,
} from '@phosphor-icons/react'

import { useWorkspace } from '../../../context/workspaceContext.jsx'
import { useFeatureFlags } from '../../../context/featureFlagContext.jsx'
import Modal from '../../ui/modal/modal.jsx'
import {
  isWorkspaceLimitError,
  workspaceErrorMessage,
} from '../../../utils/workspaceErrors.js'
import styles from './workspaceSwitcher.module.css'

function roleLabel(role) {
  if (!role) return ''
  return role.charAt(0).toUpperCase() + role.slice(1)
}

export default function WorkspaceSwitcher() {
  const {
    workspaces,
    currentWorkspace,
    switchWorkspace,
    createWorkspace,
    openWorkspace,
  } = useWorkspace()
  const { isEnabled } = useFeatureFlags()

  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [errorCode, setErrorCode] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  // Keyboard support: focus moves into the menu when it opens,
  // Escape closes it and returns focus to the trigger, and Tab
  // stays inside the menu while it is open.
  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const menu = menuRef.current
    const focusableSelector =
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    const firstFocusable = menu?.querySelector(focusableSelector)
    firstFocusable?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setIsOpen(false)
        triggerRef.current?.focus()
        return
      }

      if (event.key !== 'Tab' || !menu) {
        return
      }

      const options = Array.from(menu.querySelectorAll(focusableSelector))
      if (options.length === 0) return

      const first = options[0]
      const last = options[options.length - 1]

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  // Keep single-workspace users (most Starter accounts) clutter-free.
  if (workspaces.length <= 1 || !currentWorkspace) {
    return null
  }

  const closeMenus = () => setIsOpen(false)

  const handleSelect = (workspaceId) => {
    closeMenus()
    if (String(workspaceId) === String(currentWorkspace.id)) {
      return
    }
    switchWorkspace(workspaceId)
  }

  const openCreate = () => {
    closeMenus()
    setName('')
    setError('')
    setErrorCode('')
    setIsCreateOpen(true)
  }

  const closeCreate = () => {
    if (isCreating) return
    setIsCreateOpen(false)
    setError('')
    setErrorCode('')
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    const trimmed = name.trim()

    if (!trimmed) {
      setError('Enter a workspace name.')
      return
    }

    setIsCreating(true)
    setError('')
    setErrorCode('')

    try {
      const workspace = await createWorkspace(trimmed)
      setIsCreateOpen(false)
      setIsOpen(false)
      openWorkspace(workspace.id, '/dashboard')
    } catch (requestError) {
      setError(workspaceErrorMessage(requestError))
      setErrorCode(requestError?.code || '')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className={styles.switcher}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
      >
        <span className={styles.triggerIcon} aria-hidden="true">
          <Buildings size={17} weight="bold" />
        </span>
        <span className={styles.triggerCopy}>
          <span className={styles.eyebrow}>Workspace</span>
          <strong>{currentWorkspace.name}</strong>
        </span>
        <CaretDown
          size={15}
          weight="bold"
          aria-hidden="true"
          className={isOpen ? styles.caretOpen : ''}
        />
      </button>

      {isOpen ? (
        <>
          <button
            type="button"
            className={styles.backdrop}
            aria-label="Close workspace menu"
            onClick={closeMenus}
          />
          <div ref={menuRef} className={styles.menu} role="listbox" aria-label="Your workspaces">
            <div className={styles.menuList}>
              {workspaces.map((workspace) => {
                const isCurrent =
                  String(workspace.id) === String(currentWorkspace.id)

                return (
                  <button
                    key={workspace.id}
                    type="button"
                    role="option"
                    aria-selected={isCurrent}
                    className={
                      isCurrent
                        ? `${styles.option} ${styles.optionCurrent}`
                        : styles.option
                    }
                    onClick={() => handleSelect(workspace.id)}
                  >
                    <span className={styles.optionMain}>
                      <strong>{workspace.name}</strong>
                      <span>{roleLabel(workspace.role)}</span>
                    </span>
                    {isCurrent ? (
                      <Check
                        size={16}
                        weight="bold"
                        aria-hidden="true"
                        className={styles.check}
                      />
                    ) : null}
                  </button>
                )
              })}
            </div>

            {isEnabled('workspaces') ? (
            <div className={styles.menuFooter}>
              <button
                type="button"
                className={styles.createLink}
                onClick={openCreate}
              >
                <Plus size={15} weight="bold" aria-hidden="true" />
                Create workspace
              </button>
              <Link
                to="/settings/workspaces"
                className={styles.manageLink}
                onClick={closeMenus}
              >
                Manage workspaces
              </Link>
            </div>
            ) : null}
          </div>
        </>
      ) : null}

      <Modal
        open={isCreateOpen}
        onClose={closeCreate}
        title="Create workspace"
        subtitle="New workspace"
        footer={
          <>
            <button
              type="button"
              className="ghost-btn"
              onClick={closeCreate}
              disabled={isCreating}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="switcher-create-workspace"
              className="primary-btn"
              disabled={isCreating}
            >
              {isCreating ? 'Creating...' : 'Create workspace'}
            </button>
          </>
        }
      >
        <form
          id="switcher-create-workspace"
          className={styles.form}
          onSubmit={handleCreate}
        >
          <label htmlFor="switcher-workspace-name">Workspace name</label>
          <input
            id="switcher-workspace-name"
            name="workspaceName"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError('')
            }}
            placeholder="Your workspace name"
            maxLength={100}
            disabled={isCreating}
          />

          {error ? (
            <div className={styles.error} role="alert">
              <span>{error}</span>
              {(errorCode === 'WORKSPACE_LIMIT_REACHED' ||
                isWorkspaceLimitError({ code: errorCode })) &&
              currentWorkspace?.canManageBilling ? (
                <Link to="/settings/billing" onClick={closeCreate}>
                  View plans
                </Link>
              ) : null}
            </div>
          ) : null}
        </form>
      </Modal>
    </div>
  )
}
