import React, { useEffect, useState } from 'react'
import StatsCard from './StatsCard'
import DailyChart from './DailyChart'
import WeeklyChart from './WeeklyChart'
import './StatisticsPanel.css'

const StatisticsPanel: React.FC = () => {
  const [todayCount, setTodayCount] = useState(0)
  const [weekCount, setWeekCount] = useState(0)
  const [totalCount, setTotalCount] = useState(0)

  useEffect(() => {
    const loadStats = async () => {
      const [dailyStats, weeklyStats, history] = await Promise.all([
        window.electronAPI.store.getDailyStats(7),
        window.electronAPI.store.getWeeklyStats(4),
        window.electronAPI.store.getHistory()
      ])

      // Today count
      const today = new Date().toISOString().split('T')[0]
      const todayData = dailyStats.find((s) => s.date === today)
      setTodayCount(todayData?.count || 0)

      // This week count
      const weekTotal = weeklyStats[weeklyStats.length - 1]?.count || 0
      setWeekCount(weekTotal)

      // Total all time
      setTotalCount(history.length)
    }

    loadStats()
  }, [])

  return (
    <div className="stats-panel">
      <div className="stats-cards">
        <StatsCard label="今日" value={todayCount} icon="🔥" />
        <StatsCard label="本周" value={weekCount} icon="📊" />
        <StatsCard label="总计" value={totalCount} icon="🏆" />
      </div>
      <DailyChart />
      <WeeklyChart />
    </div>
  )
}

export default StatisticsPanel
