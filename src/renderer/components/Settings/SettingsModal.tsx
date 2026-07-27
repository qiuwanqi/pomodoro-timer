import React from 'react'
import { useSettings, useSettingsDispatch } from '../../contexts/SettingsContext'
import type { Settings } from '../../types'
import './SettingsModal.css'

interface Props {
  onClose: () => void
}

const SettingsModal: React.FC<Props> = ({ onClose }) => {
  const settings = useSettings()
  const dispatch = useSettingsDispatch()

  const handleChange = (field: keyof Settings, value: number | boolean) => {
    dispatch({ type: 'UPDATE', field, value })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>设置</h2>
          <button className="btn btn--icon" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal__body">
          <div className="setting-group">
            <label className="setting-label">专注时长（分钟）</label>
            <input
              type="number"
              className="setting-input"
              value={settings.focusDurationMin}
              min={1}
              max={120}
              onChange={(e) =>
                handleChange('focusDurationMin', Math.max(1, parseInt(e.target.value) || 1))
              }
            />
          </div>

          <div className="setting-group">
            <label className="setting-label">短休时长（分钟）</label>
            <input
              type="number"
              className="setting-input"
              value={settings.shortBreakDurationMin}
              min={1}
              max={60}
              onChange={(e) =>
                handleChange('shortBreakDurationMin', Math.max(1, parseInt(e.target.value) || 1))
              }
            />
          </div>

          <div className="setting-group">
            <label className="setting-label">长休时长（分钟）</label>
            <input
              type="number"
              className="setting-input"
              value={settings.longBreakDurationMin}
              min={1}
              max={60}
              onChange={(e) =>
                handleChange('longBreakDurationMin', Math.max(1, parseInt(e.target.value) || 1))
              }
            />
          </div>

          <div className="setting-group">
            <label className="setting-label">长休间隔（番茄数）</label>
            <input
              type="number"
              className="setting-input"
              value={settings.longBreakInterval}
              min={1}
              max={10}
              onChange={(e) =>
                handleChange('longBreakInterval', Math.max(1, parseInt(e.target.value) || 1))
              }
            />
          </div>

          <div className="setting-divider" />

          <div className="setting-group setting-group--row">
            <label className="setting-label">启用通知</label>
            <button
              className={`toggle ${settings.notificationsEnabled ? 'toggle--on' : ''}`}
              onClick={() => handleChange('notificationsEnabled', !settings.notificationsEnabled)}
            >
              <span className="toggle__knob" />
            </button>
          </div>

          <div className="setting-group setting-group--row">
            <label className="setting-label">自动开始休息</label>
            <button
              className={`toggle ${settings.autoStartBreaks ? 'toggle--on' : ''}`}
              onClick={() => handleChange('autoStartBreaks', !settings.autoStartBreaks)}
            >
              <span className="toggle__knob" />
            </button>
          </div>
        </div>

        <div className="modal__footer">
          <button className="btn btn--primary" onClick={onClose}>
            完成
          </button>
        </div>
      </div>
    </div>
  )
}

export default SettingsModal
