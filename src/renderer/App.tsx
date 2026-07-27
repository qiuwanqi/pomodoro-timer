import React, { useState, useEffect, useRef } from 'react'
import { SettingsProvider } from './contexts/SettingsContext'
import { TaskProvider } from './contexts/TaskContext'
import { TimerProvider } from './contexts/TimerContext'
import { BossProvider } from './contexts/BossContext'
import { useTimer } from './hooks/useTimer'
import Header from './components/Layout/Header'
import TabBar from './components/Layout/TabBar'
import TimerDisplay from './components/Timer/TimerDisplay'
import TaskPanel from './components/Tasks/TaskPanel'
import BossBar from './components/Boss/BossBar'
import BossPanel from './components/Boss/BossPanel'
import VictoryOverlay from './components/Boss/VictoryOverlay'
import StatisticsPanel from './components/Statistics/StatisticsPanel'
import SettingsModal from './components/Settings/SettingsModal'

const TABS = [
  { key: 'timer', label: '计时', icon: '⏱' },
  { key: 'boss', label: 'BOSS', icon: '⚔️' },
  { key: 'tasks', label: '任务', icon: '📋' },
  { key: 'stats', label: '统计', icon: '📊' }
]

const TimerTab: React.FC = () => {
  const { state, start, pause, resume, skip } = useTimer()
  const [todayCount, setTodayCount] = useState(0)
  const prevCount = useRef(0)
  const [dropAnim, setDropAnim] = useState(false)

  const refreshCount = async () => {
    const stats = await window.electronAPI.store.getDailyStats(1)
    const today = new Date().toISOString().split('T')[0]
    const todayData = stats.find((s) => s.date === today)
    const count = todayData?.count || 0
    if (count > prevCount.current) {
      setDropAnim(true)
      setTimeout(() => setDropAnim(false), 800)
    }
    prevCount.current = count
    setTodayCount(count)
  }

  useEffect(() => {
    refreshCount()
    const interval = setInterval(refreshCount, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (state.mode !== 'focus' && state.timeRemaining === state.totalDuration) {
      refreshCount()
    }
  }, [state.mode, state.timeRemaining, state.totalDuration])

  return (
    <div className="tab-content">
      <TimerDisplay
        state={state}
        onStart={start}
        onPause={pause}
        onResume={resume}
        onSkip={skip}
      />
      <BossBar />

      {/* Tomato status */}
      <div className={`tomato-status ${dropAnim ? 'tomato-status--pop' : ''}`}>
        <span className="tomato-status__label">
          今日 <strong>{todayCount}</strong> 个番茄
        </span>
        <span className="tomato-status__icons">
          {todayCount === 0
            ? '—'
            : Array.from({ length: Math.min(todayCount, 12) }, (_, i) => (
                <span key={i} className="tomato-status__icon">🍅</span>
              ))}
          {todayCount > 12 && <span className="tomato-status__more">+{todayCount - 12}</span>}
        </span>
      </div>
    </div>
  )
}

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('timer')
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <div className="app">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <TabBar tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="main-content">
        {activeTab === 'timer' && <TimerTab />}
        {activeTab === 'boss' && <BossPanel />}
        {activeTab === 'tasks' && <TaskPanel />}
        {activeTab === 'stats' && <StatisticsPanel />}
      </main>
      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      <VictoryOverlay />
    </div>
  )
}

const App: React.FC = () => {
  return (
    <SettingsProvider>
      <TimerProvider>
        <TaskProvider>
          <BossProvider>
            <AppContent />
          </BossProvider>
        </TaskProvider>
      </TimerProvider>
    </SettingsProvider>
  )
}

export default App
