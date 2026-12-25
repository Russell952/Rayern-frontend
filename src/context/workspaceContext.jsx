import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

import api, {
  getCurrentWorkspaceId,
  setCurrentWorkspaceId,
} from '../api/apiClient.js'
import { CURRENT_WORKSPACE_KEY } from '../utils/sessionKeys.js'
import { useAuth } from './authContext.jsx'

const WorkspaceContext = createContext(null)

export function WorkspaceProvider({ children }) {
  const { isAuthenticated, user } = useAuth()

  const [workspaces, setWorkspaces] = useState([])
  const [limits, setLimits] = useState({
    ownedWorkspaces: null,
    ownedWorkspaceCount: 0,
  })
  const [storedId, setStoredId] = useState(() => getCurrentWorkspaceId())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const markStoredId = useCallback((id) => {
    setCurrentWorkspaceId(id)
    setStoredId(id || null)
  }, [])

  const refreshWorkspaces = useCallback(async ({ reloadOnStale = true } = {}) => {
    if (!isAuthenticated) {
      setWorkspaces([])
      setLimits({ ownedWorkspaces: null, ownedWorkspaceCount: 0 })
      return null
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await api.get('/workspaces')
      const data = response?.data || response || {}
      const nextWorkspaces = Array.isArray(data.workspaces)
        ? data.workspaces
        : []
      const nextLimits = data.limits || {
        ownedWorkspaces: null,
        ownedWorkspaceCount: 0,
      }

      setWorkspaces(nextWorkspaces)
      setLimits(nextLimits)

      const savedId =
        getCurrentWorkspaceId() ||
        (typeof localStorage !== 'undefined'
          ? localStorage.getItem(CURRENT_WORKSPACE_KEY)
          : null)
      const savedIsValid = nextWorkspaces.some(
        (workspace) => String(workspace.id) === String(savedId),
      )

      if (savedIsValid) {
        markStoredId(savedId)
      } else if (nextWorkspaces[0]) {
        // Clear a stale id (for example a workspace the user left or was
        // removed from). Reload once so page providers fetch with the new
        // header instead of keeping an error from the stale selection.
        markStoredId(nextWorkspaces[0].id)
        if (savedId && reloadOnStale && typeof window !== 'undefined') {
          window.location.reload()
          return data
        }
      } else {
        markStoredId(null)
      }

      return data
    } catch (requestError) {
      setError(requestError?.message || 'Unable to load workspaces.')
      return null
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated, markStoredId])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads workspace data for the authenticated user from the API
    refreshWorkspaces()
  }, [refreshWorkspaces, user?.id])

  const currentWorkspace =
    workspaces.find(
      (workspace) => String(workspace.id) === String(storedId),
    ) || workspaces[0] || null
  const currentStatus = currentWorkspace?.status ?? 'active'
  const isReadOnly =
    currentStatus === 'paused' || currentStatus === 'pending_deletion'

  const switchWorkspace = useCallback(
    (workspaceId) => {
      markStoredId(workspaceId)
      // Reload the current page so every provider and page fetches data for
      // the newly selected workspace from its first render.
      if (typeof window !== 'undefined') {
        window.location.reload()
      }
    },
    [markStoredId],
  )

  const openWorkspace = useCallback(
    (workspaceId, destination = '/dashboard') => {
      markStoredId(workspaceId)
      if (typeof window !== 'undefined') {
        window.location.assign(destination)
      }
    },
    [markStoredId],
  )

  const createWorkspace = useCallback(
    async (name) => {
      const response = await api.post('/workspaces', { name })
      const workspace = response?.data?.workspace

      if (!workspace) {
        throw new Error('Invalid workspace response.')
      }

      setWorkspaces((current) => [...current, workspace])
      setLimits((current) => ({
        ownedWorkspaces: workspace.limits?.ownedWorkspaces ?? current.ownedWorkspaces,
        ownedWorkspaceCount:
          workspace.limits?.ownedWorkspaceCount ??
          (current.ownedWorkspaceCount ?? 0) + 1,
      }))

      return workspace
    },
    [],
  )

  const value = {
    workspaces,
    limits,
    currentWorkspace,
    currentWorkspaceId: currentWorkspace?.id ?? null,
    currentRole: currentWorkspace?.role ?? null,
    currentStatus,
    isReadOnly,
    isLoading,
    error,
    refreshWorkspaces,
    switchWorkspace,
    openWorkspace,
    createWorkspace,
  }

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components -- hooks live beside their provider by project convention
export function useWorkspace() {
  const context = useContext(WorkspaceContext)

  if (!context) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider')
  }

  return context
}
