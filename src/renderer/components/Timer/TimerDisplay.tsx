import React, { useState, useEffect, useRef } from 'react'
import type { TimerState } from '../../types'
import { MODE_LABELS, MODE_COLORS } from '../../utils/constants'
import { formatTime } from '../../utils/formatTime'
import './TimerDisplay.css'

interface Props {
  state: TimerState
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onSkip: () => void
}

const TimerDisplay: React.FC<Props> = ({ state, onStart, onPause, onResume, onSkip }) => {
  const { mode, timeRemaining, totalDuration, endTime, completedSessions, isRunning } = state
  const radius = 130
  const strokeWidth = 6
  const circumference = 2 * Math.PI * radius
  const color = MODE_COLORS[mode]

  // Smooth ring via requestAnimationFrame
  const [smoothProgress, setSmoothProgress] = useState(0)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!isRunning || endTime <= 0) {
      setSmoothProgress(1 - timeRemaining / totalDuration)
      return
    }
    const update = () => {
      const now = Date.now()
      const remaining = Math.max(0, endTime - now)
      const elapsed = totalDuration * 1000 - remaining
      setSmoothProgress(Math.min(elapsed / (totalDuration * 1000), 1))
      rafRef.current = requestAnimationFrame(update)
    }
    rafRef.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafRef.current)
  }, [isRunning, endTime, totalDuration, timeRemaining])

  const strokeDashoffset = circumference * (1 - smoothProgress)

  const handleMainClick = () => {
    if (state.isRunning) onPause()
    else if (state.isPaused) onResume()
    else onStart()
  }

  const buttonLabel = state.isRunning ? '⏸' : state.isPaused ? '▶' : '▶'

  return (
    <div className="timer-display">
      <div className="timer-ring-wrap">
        <svg
          className="timer-ring"
          width={radius * 2 + strokeWidth * 2 + 8}
          height={radius * 2 + strokeWidth * 2 + 8}
          viewBox={`0 0 ${radius * 2 + strokeWidth * 2 + 8} ${radius * 2 + strokeWidth * 2 + 8}`}
        >
          <circle
            cx={radius + strokeWidth + 4}
            cy={radius + strokeWidth + 4}
            r={radius}
            fill="none"
            stroke="var(--ring-bg)"
            strokeWidth={strokeWidth}
          />
          <circle
            className="timer-ring-progress"
            cx={radius + strokeWidth + 4}
            cy={radius + strokeWidth + 4}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform={`rotate(-90 ${radius + strokeWidth + 4} ${radius + strokeWidth + 4})`}
          />
        </svg>

        <div className="timer-center">
          <div className="timer-time">{formatTime(timeRemaining)}</div>
          <div className="timer-mode" style={{ color }}>{MODE_LABELS[mode]}</div>

          <div className="timer-actions">
            <button
              className="timer-main-btn"
              onClick={handleMainClick}
              style={{ backgroundColor: color }}
            >
              {buttonLabel}
            </button>
            <button className="timer-skip-btn" onClick={onSkip} title="跳过">
              ⏭
            </button>
          </div>

          <div className="timer-sessions">
            {Array.from({ length: 4 }, (_, i) => (
              <span
                key={i}
                className={`session-dot ${i < completedSessions ? 'session-dot--done' : ''}`}
                style={{ backgroundColor: i < completedSessions ? color : 'var(--ring-bg)' }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TimerDisplay
