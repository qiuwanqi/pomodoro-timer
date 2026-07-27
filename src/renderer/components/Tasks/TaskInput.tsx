import React, { useState } from 'react'

interface Props {
  onAdd: (title: string) => void
}

const TaskInput: React.FC<Props> = ({ onAdd }) => {
  const [value, setValue] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (trimmed) {
      onAdd(trimmed)
      setValue('')
    }
  }

  return (
    <form className="task-input" onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="添加任务..."
        className="task-input__field"
      />
      <button type="submit" className="btn btn--primary btn--small" disabled={!value.trim()}>
        添加
      </button>
    </form>
  )
}

export default TaskInput
