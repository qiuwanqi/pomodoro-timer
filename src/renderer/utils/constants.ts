import type { Settings, TimerMode } from '../types'

export const DEFAULT_SETTINGS: Settings = {
  focusDurationMin: 25,
  shortBreakDurationMin: 5,
  longBreakDurationMin: 15,
  longBreakInterval: 4,
  notificationsEnabled: true,
  autoStartBreaks: false
}

export const MODE_LABELS: Record<TimerMode, string> = {
  focus: '专注',
  shortBreak: '短休',
  longBreak: '长休'
}

export const MODE_COLORS: Record<TimerMode, string> = {
  focus:       '#c06028',  // 暖铁锈橙
  shortBreak:  '#708040',  // 橄榄绿
  longBreak:   '#6890b0'   // 灰蓝
}
