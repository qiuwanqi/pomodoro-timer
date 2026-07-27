import React from 'react'
import { useTasks, useTaskDispatch } from '../../contexts/TaskContext'
import TaskInput from './TaskInput'
import TaskItem from './TaskItem'

const TaskPanel: React.FC = () => {
  const { tasks } = useTasks()
  const dispatch = useTaskDispatch()

  const handleAdd = (title: string) => {
    dispatch({ type: 'ADD_TASK', title })
  }

  const handleToggle = (id: string) => {
    dispatch({ type: 'TOGGLE_TASK', id })
  }

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_TASK', id })
  }

  const incomplete = tasks.filter((t) => !t.completed)
  const completed = tasks.filter((t) => t.completed)

  return (
    <div className="task-panel">
      <TaskInput onAdd={handleAdd} />

      {tasks.length === 0 && (
        <div className="task-empty">
          <p>还没有任务</p>
          <p>添加一个任务开始专注吧 🎯</p>
        </div>
      )}

      <div className="task-list">
        {incomplete.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
        {completed.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  )
}

export default TaskPanel
