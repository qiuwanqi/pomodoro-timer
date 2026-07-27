import React, { createContext, useContext, useReducer, useEffect, useRef, type ReactNode } from 'react'
import type { Boss } from '../types'

type BossAction =
  | { type: 'SET_BOSSES'; bosses: Boss[] }
  | { type: 'ADD_BOSS'; name: string; maxHP: number; damagePerPomodoro: number }
  | { type: 'UPDATE_BOSS'; boss: Boss }
  | { type: 'DELETE_BOSS'; id: string }
  | { type: 'RESET_BOSS'; id: string }
  | { type: 'CLEAR_VICTORY' }

interface BossState {
  bosses: Boss[]
  activeBoss: Boss | null
  victoryBoss: Boss | null
}

const initialState: BossState = { bosses: [], activeBoss: null, victoryBoss: null }

const BossContext = createContext<BossState>(initialState)
const BossDispatchContext = createContext<React.Dispatch<BossAction>>(() => {})

function bossReducer(state: BossState, action: BossAction): BossState {
  switch (action.type) {
    case 'SET_BOSSES': {
      const active = action.bosses.find((b) => !b.defeated) || null
      // Detect if the previous active boss was just defeated
      let victory: Boss | null = state.victoryBoss
      if (state.activeBoss && !active) {
        // Previous active boss is no longer active - check if it was defeated
        const prevBoss = action.bosses.find((b) => b.id === state.activeBoss!.id)
        if (prevBoss?.defeated) {
          victory = prevBoss
        }
      } else if (state.activeBoss && active && state.activeBoss.id !== active.id) {
        // Active boss changed - check if previous was defeated
        const prevBoss = action.bosses.find((b) => b.id === state.activeBoss!.id)
        if (prevBoss?.defeated) {
          victory = prevBoss
        }
      }
      return { bosses: action.bosses, activeBoss: active, victoryBoss: victory }
    }
    case 'ADD_BOSS': {
      const newBoss: Boss = {
        id: crypto.randomUUID(),
        name: action.name,
        maxHP: action.maxHP,
        currentHP: action.maxHP,
        damagePerPomodoro: action.damagePerPomodoro,
        defeated: false,
        createdAt: Date.now(),
        defeatedAt: null,
        totalPomodorosDealt: 0
      }
      const bosses = [...state.bosses, newBoss]
      return { bosses, activeBoss: newBoss, victoryBoss: state.victoryBoss }
    }
    case 'UPDATE_BOSS': {
      const bosses = state.bosses.map((b) => (b.id === action.boss.id ? action.boss : b))
      const active = bosses.find((b) => b.id === action.boss.id && !b.defeated) || null
      const victory = action.boss.defeated ? action.boss : state.victoryBoss
      return { bosses, activeBoss: active, victoryBoss: victory }
    }
    case 'DELETE_BOSS': {
      const bosses = state.bosses.filter((b) => b.id !== action.id)
      const active = bosses.find((b) => !b.defeated) || null
      return { bosses, activeBoss: active, victoryBoss: state.victoryBoss }
    }
    case 'RESET_BOSS': {
      const bosses = state.bosses.map((b) =>
        b.id === action.id
          ? { ...b, currentHP: b.maxHP, defeated: false, defeatedAt: null, totalPomodorosDealt: 0 }
          : b
      )
      const active = bosses.find((b) => b.id === action.id) || state.activeBoss
      return { bosses, activeBoss: active, victoryBoss: null }
    }
    case 'CLEAR_VICTORY':
      return { ...state, victoryBoss: null }
    default:
      return state
  }
}

export function BossProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(bossReducer, initialState)

  useEffect(() => {
    window.electronAPI.store.getBosses().then((bosses) => {
      if (bosses && bosses.length > 0) {
        dispatch({ type: 'SET_BOSSES', bosses })
      }
    })
  }, [])

  // Listen for damage events from useTimer
  useEffect(() => {
    const handleRefresh = async () => {
      const bosses = await window.electronAPI.store.getBosses()
      dispatch({ type: 'SET_BOSSES', bosses: bosses || [] })
    }
    window.addEventListener('boss:refresh', handleRefresh)
    return () => window.removeEventListener('boss:refresh', handleRefresh)
  }, [])

  useEffect(() => {
    window.electronAPI.store.setBosses(state.bosses)
  }, [state.bosses])

  return (
    <BossContext.Provider value={state}>
      <BossDispatchContext.Provider value={dispatch}>
        {children}
      </BossDispatchContext.Provider>
    </BossContext.Provider>
  )
}

export function useBosses() {
  return useContext(BossContext)
}

export function useBossDispatch() {
  return useContext(BossDispatchContext)
}
