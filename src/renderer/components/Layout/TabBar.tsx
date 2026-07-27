import React from 'react'
import './TabBar.css'

interface Tab {
  key: string
  label: string
  icon: string
}

interface Props {
  tabs: Tab[]
  activeTab: string
  onTabChange: (key: string) => void
}

const TabBar: React.FC<Props> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <nav className="tab-bar">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          className={`tab-bar__item ${activeTab === tab.key ? 'tab-bar__item--active' : ''}`}
          onClick={() => onTabChange(tab.key)}
        >
          <span className="tab-bar__icon">{tab.icon}</span>
          <span className="tab-bar__label">{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}

export default TabBar
