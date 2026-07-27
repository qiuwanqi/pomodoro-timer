import { ipcMain, BrowserWindow, Tray } from 'electron'
import { store } from './store'
import { showNotification } from './notification'
import { updateTrayMenu } from './tray'

export function registerIpcHandlers(mainWindow: BrowserWindow, tray: Tray): void {
  // ─── Tasks ────────────────────────────────────────────
  ipcMain.handle('store:get-tasks', () => {
    return store.get('tasks')
  })

  ipcMain.handle('store:set-tasks', (_event, tasks) => {
    store.set('tasks', tasks)
  })

  // ─── Settings ─────────────────────────────────────────
  ipcMain.handle('store:get-settings', () => {
    return store.get('settings')
  })

  ipcMain.handle('store:set-settings', (_event, settings) => {
    store.set('settings', settings)
  })

  // ─── History ─────────────────────────────────────────
  ipcMain.handle('store:get-history', () => {
    return store.get('history')
  })

  ipcMain.handle('store:add-record', (_event, record) => {
    const history = store.get('history')
    history.push(record)
    store.set('history', history)
  })

  // ─── Bosses ───────────────────────────────────────────
  ipcMain.handle('store:get-bosses', () => {
    return store.get('bosses')
  })

  ipcMain.handle('store:set-bosses', (_event, bosses) => {
    store.set('bosses', bosses)
  })

  ipcMain.handle('store:damage-boss', (_event, bossId: string) => {
    const bosses = store.get('bosses')
    const boss = bosses.find((b) => b.id === bossId)
    if (boss && !boss.defeated) {
      boss.currentHP = Math.max(0, boss.currentHP - boss.damagePerPomodoro)
      boss.totalPomodorosDealt += 1
      if (boss.currentHP <= 0) {
        boss.defeated = true
        boss.defeatedAt = Date.now()
      }
      store.set('bosses', bosses)
    }
    return boss
  })

  // ─── Statistics ──────────────────────────────────────
  ipcMain.handle('store:get-daily-stats', (_event, days: number = 7) => {
    const history = store.get('history')
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)
    const cutoffStr = cutoff.toISOString().split('T')[0]

    const counts: Record<string, number> = {}
    for (const record of history) {
      if (record.date >= cutoffStr) {
        counts[record.date] = (counts[record.date] || 0) + 1
      }
    }

    const result: Array<{ date: string; count: number }> = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      result.push({ date: dateStr, count: counts[dateStr] || 0 })
    }
    return result
  })

  ipcMain.handle('store:get-weekly-stats', (_event, weeks: number = 4) => {
    const history = store.get('history')
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - weeks * 7)

    const weekCounts: Record<string, number> = {}
    for (const record of history) {
      if (record.timestamp >= cutoff.getTime()) {
        const d = new Date(record.timestamp)
        const weekStart = getWeekStart(d)
        const weekKey = weekStart.toISOString().split('T')[0]
        weekCounts[weekKey] = (weekCounts[weekKey] || 0) + 1
      }
    }

    const result: Array<{ week: string; count: number }> = []
    for (let i = weeks - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i * 7)
      const weekStart = getWeekStart(d)
      const weekKey = weekStart.toISOString().split('T')[0]
      result.push({ week: weekKey, count: weekCounts[weekKey] || 0 })
    }
    return result
  })

  // ─── Notification ─────────────────────────────────────
  ipcMain.handle('notification:show', (_event, title: string, body: string) => {
    showNotification(title, body)
  })

  // ─── Tray ─────────────────────────────────────────────
  ipcMain.handle('tray:update-tooltip', (_event, text: string) => {
    tray.setToolTip(text)
  })

  ipcMain.handle('tray:update-menu', (_event, isRunning: boolean, mode: string) => {
    updateTrayMenu(tray, mainWindow, isRunning, mode)
  })

  // ─── App ──────────────────────────────────────────────
  ipcMain.handle('app:quit', () => {
    const { app } = require('electron')
    app.quit()
  })
}

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Monday start
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}
