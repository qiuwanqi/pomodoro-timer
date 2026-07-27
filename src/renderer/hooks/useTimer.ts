import { useEffect, useRef } from 'react'
import { useTimerState, useTimerDispatch } from '../contexts/TimerContext'
import { useSettings } from '../contexts/SettingsContext'
import { MODE_LABELS } from '../utils/constants'
import { formatTime } from '../utils/formatTime'

export function useTimer() {
  const state = useTimerState()
  const dispatch = useTimerDispatch()
  const settings = useSettings()
  const endTimeRef = useRef<number>(0)
  const stateRef = useRef(state)

  // Keep ref in sync for tray event handlers
  useEffect(() => {
    stateRef.current = state
  }, [state])

  // Core timer: drift-resistant interval
  useEffect(() => {
    if (!state.isRunning) return

    endTimeRef.current = Date.now() + state.timeRemaining * 1000

    const intervalId = setInterval(async () => {
      const now = Date.now()
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - now) / 1000))

      if (remaining <= 0) {
        clearInterval(intervalId)

        // Record completed focus session
        if (state.mode === 'focus') {
          const record = {
            date: new Date().toISOString().split('T')[0],
            timestamp: Date.now()
          }
          window.electronAPI.store.addPomodoroRecord(record)

          // Deal damage to active boss
          const bosses = await window.electronAPI.store.getBosses()
          const activeBoss = bosses.find((b) => !b.defeated)
          if (activeBoss) {
            const updatedBoss = await window.electronAPI.store.damageBoss(activeBoss.id)

            // Notify BossContext to refresh
            window.dispatchEvent(new CustomEvent('boss:refresh'))

            // Notification
            if (settings.notificationsEnabled) {
              if (updatedBoss?.defeated) {
                window.electronAPI.notification.show(
                  'BOSS 击败！🎉',
                  `「${updatedBoss.name}」已被击败！`
                )
              } else if (updatedBoss) {
                const hpLeft = updatedBoss.currentHP
                window.electronAPI.notification.show(
                  '专注时间结束！',
                  `⚔️ 对「${updatedBoss.name}」造成 ${activeBoss.damagePerPomodoro} 点伤害！剩余 HP: ${hpLeft}`
                )
              } else {
                window.electronAPI.notification.show(
                  '专注时间结束！',
                  '干得漂亮，休息一下吧 ☕'
                )
              }
            }
          } else {
            // Notification (no boss)
            if (settings.notificationsEnabled) {
              window.electronAPI.notification.show(
                '专注时间结束！',
                '干得漂亮，休息一下吧 ☕'
              )
            }
          }
        } else {
          if (settings.notificationsEnabled) {
            window.electronAPI.notification.show(
              '休息时间结束！',
              '准备开始新的专注时段 💪'
            )
          }
        }

        dispatch({ type: 'COMPLETE_SESSION' })
        return
      }

      dispatch({ type: 'TICK', payload: remaining })
    }, 250)

    return () => clearInterval(intervalId)
  }, [state.isRunning])

  // Update tray tooltip when time/timer changes
  useEffect(() => {
    const modeLabel = MODE_LABELS[state.mode]
    window.electronAPI.tray.updateTooltip(
      `Pomodoro - ${modeLabel} ${formatTime(state.timeRemaining)}`
    )
  }, [state.timeRemaining, state.mode])

  // Update tray menu when running state or mode changes
  useEffect(() => {
    window.electronAPI.tray.updateMenu(state.isRunning, state.mode)
  }, [state.isRunning, state.mode])

  // Listen for tray menu events
  useEffect(() => {
    const unsubPause = window.electronAPI.tray.onTogglePause(() => {
      const s = stateRef.current
      if (s.isRunning) {
        dispatch({ type: 'PAUSE' })
      } else if (s.isPaused) {
        dispatch({ type: 'RESUME' })
      } else {
        dispatch({ type: 'START' })
      }
    })

    const unsubSkip = window.electronAPI.tray.onSkip(() => {
      dispatch({ type: 'SKIP' })
    })

    return () => {
      unsubPause()
      unsubSkip()
    }
  }, [])

  const start = () => dispatch({ type: 'START' })
  const pause = () => dispatch({ type: 'PAUSE' })
  const resume = () => dispatch({ type: 'RESUME' })
  const skip = () => dispatch({ type: 'SKIP' })

  return {
    state,
    start,
    pause,
    resume,
    skip
  }
}
