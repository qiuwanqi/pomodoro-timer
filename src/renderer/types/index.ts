export type TimerMode = 'focus' | 'shortBreak' | 'longBreak'

export interface Task {
  id: string
  title: string
  completed: boolean
  createdAt: number
  completedAt: number | null
}

export interface Settings {
  focusDurationMin: number
  shortBreakDurationMin: number
  longBreakDurationMin: number
  longBreakInterval: number
  notificationsEnabled: boolean
  autoStartBreaks: boolean
}

export interface PomodoroRecord {
  date: string // "2026-07-26"
  timestamp: number // Date.now()
}

export interface TimerState {
  mode: TimerMode
  timeRemaining: number // seconds (for digital display)
  totalDuration: number // seconds for current mode
  endTime: number // Date.now() when this session will end (for smooth ring)
  isRunning: boolean
  isPaused: boolean
  completedSessions: number // 0-3, resets each cycle
}

export interface Boss {
  id: string
  name: string
  maxHP: number
  currentHP: number
  damagePerPomodoro: number
  defeated: boolean
  createdAt: number
  defeatedAt: number | null
  totalPomodorosDealt: number
}

export interface DailyStats {
  date: string
  count: number
}

export interface WeeklyStats {
  week: string
  count: number
}
