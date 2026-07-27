import React from 'react'
import './StatisticsPanel.css'

interface Props {
  label: string
  value: number
  icon: string
}

const StatsCard: React.FC<Props> = ({ label, value, icon }) => {
  return (
    <div className="stats-card">
      <span className="stats-card__icon">{icon}</span>
      <div className="stats-card__content">
        <span className="stats-card__value">{value}</span>
        <span className="stats-card__label">{label}</span>
      </div>
    </div>
  )
}

export default StatsCard
