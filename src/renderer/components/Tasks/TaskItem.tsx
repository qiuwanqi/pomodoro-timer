import React from 'react'
import type { Task } from '../../types'
import './TaskItem.css'

interface Props {
  task: Task
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}

const TaskItem: React.FC<Props> = ({ task, onToggle, onDelete }) => {
  return (
    <div className={`task-item ${task.completed ? 'task-item--done' : ''}`}>
      <button
        className={`task-checkbox ${task.completed ? 'task-checkbox--checked' : ''}`}
        onClick={() => onToggle(task.id)}
      >
        {task.completed && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </button>
      <span className="task-title" onClick={() => onToggle(task.id)}>
        {task.title}
      </span>
      <button className="btn btn--danger task-delete" onClick={() => onDelete(task.id)}>
        ✕
      </button>
    </div>
  )
}

export default TaskItem
