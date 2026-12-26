import { createContext, useContext, useEffect, useState } from 'react'

import api from '../api/apiClient.js'
import { useAuth } from './authContext.jsx'

const FeatureFlagContext = createContext(null)

export function FeatureFlagProvider({ children }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [flags, setFlags] = useState({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadFlags() {
      if (authLoading) return

      if (!isAuthenticated) {
        if (active) {
          setFlags({})
          setIsLoading(false)
        }
        return
      }

      setIsLoading(true)

      try {
        const response = await api.get('/feature-flags')
        const list = response?.data?.featureFlags || response?.featureFlags || []

        if (!active) return

        const next = {}
        for (const flag of list) {
          if (flag && typeof flag.key === 'string') {
            next[flag.key] = flag.enabled === true
          }
        }

        setFlags(next)
      } catch {
        if (active) {
          // Fail open: a flag read failure must not lock users out.
          setFlags({})
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadFlags()

    return () => {
      active = false
    }
  }, [isAuthenticated, authLoading])

  const isEnabled = (key) => {
    if (Object.prototype.hasOwnProperty.call(flags, key)) {
      return flags[key] === true
    }

    // Unknown or not-yet-loaded flags default to enabled.
    return true
  }

  return (
    <FeatureFlagContext.Provider value={{ flags, isLoading, isEnabled }}>
      {children}
    </FeatureFlagContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components -- hooks live beside their provider by project convention
export function useFeatureFlags() {
  const context = useContext(FeatureFlagContext)

  if (!context) {
    return {
      flags: {},
      isLoading: false,
      isEnabled: () => true,
    }
  }

  return context
}
