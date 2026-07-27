declare interface ElectronAPI {
  store: {
    getTasks(): Promise<Array<{
      id: string
      title: string
      completed: boolean
      createdAt: number
      completedAt: number | null
    }>>
    setTasks(tasks: Array<{
      id: string
      title: string
      completed: boolean
      createdAt: number
      completedAt: number | null
    }>): Promise<void>
    getSettings(): Promise<{
      focusDurationMin: number
      shortBreakDurationMin: number
      longBreakDurationMin: number
      longBreakInterval: number
      notificationsEnabled: boolean
      autoStartBreaks: boolean
    }>
    setSettings(settings: {
      focusDurationMin: number
      shortBreakDurationMin: number
      longBreakDurationMin: number
      longBreakInterval: number
      notificationsEnabled: boolean
      autoStartBreaks: boolean
    }): Promise<void>
    getHistory(): Promise<Array<{ date: string; timestamp: number }>>
    addPomodoroRecord(record: { date: string; timestamp: number }): Promise<void>
    getDailyStats(days?: number): Promise<Array<{ date: string; count: number }>>
    getWeeklyStats(weeks?: number): Promise<Array<{ week: string; count: number }>>
    getBosses(): Promise<Array<{
      id: string
      name: string
      maxHP: number
      currentHP: number
      damagePerPomodoro: number
      defeated: boolean
      createdAt: number
      defeatedAt: number | null
      totalPomodorosDealt: number
    }>>
    setBosses(bosses: Array<{
      id: string
      name: string
      maxHP: number
      currentHP: number
      damagePerPomodoro: number
      defeated: boolean
      createdAt: number
      defeatedAt: number | null
      totalPomodorosDealt: number
    }>): Promise<void>
    damageBoss(bossId: string): Promise<{
      id: string
      name: string
      maxHP: number
      currentHP: number
      damagePerPomodoro: number
      defeated: boolean
      createdAt: number
      defeatedAt: number | null
      totalPomodorosDealt: number
    } | null>
  }
  notification: {
    show(title: string, body: string): Promise<void>
  }
  tray: {
    updateTooltip(text: string): Promise<void>
    updateMenu(isRunning: boolean, mode: string): Promise<void>
    onTogglePause(callback: () => void): () => void
    onSkip(callback: () => void): () => void
  }
  app: {
    quit(): Promise<void>
  }
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
