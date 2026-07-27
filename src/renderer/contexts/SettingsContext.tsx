import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react'
import type { Settings } from '../types'
import { DEFAULT_SETTINGS } from '../utils/constants'

type SettingsAction =
  | { type: 'SET_SETTINGS'; settings: Settings }
  | { type: 'UPDATE'; field: keyof Settings; value: number | boolean }

const SettingsContext = createContext<Settings>(DEFAULT_SETTINGS)
const SettingsDispatchContext = createContext<React.Dispatch<SettingsAction>>(() => {})

function settingsReducer(state: Settings, action: SettingsAction): Settings {
  switch (action.type) {
    case 'SET_SETTINGS':
      return action.settings
    case 'UPDATE':
      return { ...state, [action.field]: action.value }
    default:
      return state
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, dispatch] = useReducer(settingsReducer, DEFAULT_SETTINGS)

  // Load settings on mount
  useEffect(() => {
    window.electronAPI.store.getSettings().then((s) => {
      if (s) {
        dispatch({ type: 'SET_SETTINGS', settings: s })
      }
    })
  }, [])

  // Persist settings on change
  useEffect(() => {
    // Skip persisting initial default values before load
    if (settings === DEFAULT_SETTINGS) return
    window.electronAPI.store.setSettings(settings)
  }, [settings])

  return (
    <SettingsContext.Provider value={settings}>
      <SettingsDispatchContext.Provider value={dispatch}>
        {children}
      </SettingsDispatchContext.Provider>
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}

export function useSettingsDispatch() {
  return useContext(SettingsDispatchContext)
}
