import { contextBridge, ipcRenderer } from 'electron'

export interface ElectronAPI {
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

const api: ElectronAPI = {
  store: {
    getTasks: () => ipcRenderer.invoke('store:get-tasks'),
    setTasks: (tasks) => ipcRenderer.invoke('store:set-tasks', tasks),
    getSettings: () => ipcRenderer.invoke('store:get-settings'),
    setSettings: (settings) => ipcRenderer.invoke('store:set-settings', settings),
    getHistory: () => ipcRenderer.invoke('store:get-history'),
    addPomodoroRecord: (record) => ipcRenderer.invoke('store:add-record', record),
    getDailyStats: (days = 7) => ipcRenderer.invoke('store:get-daily-stats', days),
    getWeeklyStats: (weeks = 4) => ipcRenderer.invoke('store:get-weekly-stats', weeks),
    getBosses: () => ipcRenderer.invoke('store:get-bosses'),
    setBosses: (bosses) => ipcRenderer.invoke('store:set-bosses', bosses),
    damageBoss: (bossId) => ipcRenderer.invoke('store:damage-boss', bossId)
  },
  notification: {
    show: (title, body) => ipcRenderer.invoke('notification:show', title, body)
  },
  tray: {
    updateTooltip: (text) => ipcRenderer.invoke('tray:update-tooltip', text),
    updateMenu: (isRunning, mode) => ipcRenderer.invoke('tray:update-menu', isRunning, mode),
    onTogglePause: (callback) => {
      const handler = () => callback()
      ipcRenderer.on('tray:toggle-pause', handler)
      return () => ipcRenderer.removeListener('tray:toggle-pause', handler)
    },
    onSkip: (callback) => {
      const handler = () => callback()
      ipcRenderer.on('tray:skip', handler)
      return () => ipcRenderer.removeListener('tray:skip', handler)
    }
  },
  app: {
    quit: () => ipcRenderer.invoke('app:quit')
  }
}

contextBridge.exposeInMainWorld('electronAPI', api)
