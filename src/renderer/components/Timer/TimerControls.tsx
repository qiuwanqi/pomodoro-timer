import React from 'react'
import type { TimerState } from '../../types'
import './TimerControls.css'

interface Props {
  state: TimerState
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onSkip: () => void
}

const TimerControls: React.FC<Props> = ({ onSkip }) => {
  return (
    <div className="timer-controls">
      <button className="btn btn--ghost" onClick={onSkip}>
        ⏭ 跳过
      </button>
    </div>
  )
}

export default TimerControls
