import React, { createContext, useContext, useReducer, type ReactNode } from 'react'
import type { TimerState, TimerMode } from '../types'
import { useSettings } from './SettingsContext'

type TimerAction =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'TICK'; payload: number }
  | { type: 'SKIP' }
  | { type: 'COMPLETE_SESSION' }

const defaultEndTime = 0

const TimerContext = createContext<TimerState>({
  mode: 'focus',
  timeRemaining: 25 * 60,
  totalDuration: 25 * 60,
  endTime: defaultEndTime,
  isRunning: false,
  isPaused: false,
  completedSessions: 0
})
const TimerDispatchContext = createContext<React.Dispatch<TimerAction>>(() => {})

export function TimerProvider({ children }: { children: ReactNode }) {
  const settings = useSettings()
  const initialDuration = settings.focusDurationMin * 60

  function timerReducer(state: TimerState, action: TimerAction): TimerState {
    switch (action.type) {
      case 'START':
        return {
          ...state,
          isRunning: true,
          isPaused: false,
          endTime: Date.now() + state.timeRemaining * 1000
        }

      case 'PAUSE':
        return { ...state, isRunning: false, isPaused: true }

      case 'RESUME':
        return {
          ...state,
          isRunning: true,
          isPaused: false,
          endTime: Date.now() + state.timeRemaining * 1000
        }

      case 'TICK':
        return { ...state, timeRemaining: action.payload }

      case 'COMPLETE_SESSION': {
        if (state.mode === 'focus') {
          const newCompleted = state.completedSessions + 1
          const isLong = newCompleted % settings.longBreakInterval === 0
          const newMode: TimerMode = isLong ? 'longBreak' : 'shortBreak'
          const duration = isLong
            ? settings.longBreakDurationMin * 60
            : settings.shortBreakDurationMin * 60
          const running = settings.autoStartBreaks
          return {
            mode: newMode,
            timeRemaining: duration,
            totalDuration: duration,
            endTime: running ? Date.now() + duration * 1000 : 0,
            isRunning: running,
            isPaused: !running,
            completedSessions: newCompleted % settings.longBreakInterval
          }
        } else {
          const focusDuration = settings.focusDurationMin * 60
          return {
            mode: 'focus',
            timeRemaining: focusDuration,
            totalDuration: focusDuration,
            endTime: 0,
            isRunning: false,
            isPaused: false,
            completedSessions: state.completedSessions
          }
        }
      }

      case 'SKIP': {
        if (state.mode === 'focus') {
          const newCompleted = state.completedSessions + 1
          const isLong = newCompleted % settings.longBreakInterval === 0
          const newMode: TimerMode = isLong ? 'longBreak' : 'shortBreak'
          const duration = isLong
            ? settings.longBreakDurationMin * 60
            : settings.shortBreakDurationMin * 60
          return {
            mode: newMode,
            timeRemaining: duration,
            totalDuration: duration,
            endTime: 0,
            isRunning: false,
            isPaused: false,
            completedSessions: newCompleted % settings.longBreakInterval
          }
        } else {
          const focusDuration = settings.focusDurationMin * 60
          return {
            mode: 'focus',
            timeRemaining: focusDuration,
            totalDuration: focusDuration,
            endTime: 0,
            isRunning: false,
            isPaused: false,
            completedSessions: state.completedSessions
          }
        }
      }

      default:
        return state
    }
  }

  const [state, dispatch] = useReducer(timerReducer, {
    mode: 'focus',
    timeRemaining: initialDuration,
    totalDuration: initialDuration,
    endTime: defaultEndTime,
    isRunning: false,
    isPaused: false,
    completedSessions: 0
  })

  return (
    <TimerContext.Provider value={state}>
      <TimerDispatchContext.Provider value={dispatch}>
        {children}
      </TimerDispatchContext.Provider>
    </TimerContext.Provider>
  )
}

export function useTimerState() {
  return useContext(TimerContext)
}

export function useTimerDispatch() {
  return useContext(TimerDispatchContext)
}
