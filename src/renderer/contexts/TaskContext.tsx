import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react'
import type { Task } from '../types'

type TaskAction =
  | { type: 'SET_TASKS'; tasks: Task[] }
  | { type: 'ADD_TASK'; title: string }
  | { type: 'TOGGLE_TASK'; id: string }
  | { type: 'DELETE_TASK'; id: string }

interface TaskState {
  tasks: Task[]
}

const TaskContext = createContext<TaskState>({ tasks: [] })
const TaskDispatchContext = createContext<React.Dispatch<TaskAction>>(() => {})

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'SET_TASKS':
      return { tasks: action.tasks }
    case 'ADD_TASK': {
      const newTask: Task = {
        id: crypto.randomUUID(),
        title: action.title,
        completed: false,
        createdAt: Date.now(),
        completedAt: null
      }
      return { tasks: [...state.tasks, newTask] }
    }
    case 'TOGGLE_TASK': {
      const tasks = state.tasks.map((t) =>
        t.id === action.id
          ? { ...t, completed: !t.completed, completedAt: !t.completed ? Date.now() : null }
          : t
      )
      return { tasks }
    }
    case 'DELETE_TASK':
      return { tasks: state.tasks.filter((t) => t.id !== action.id) }
    default:
      return state
  }
}

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, { tasks: [] })

  useEffect(() => {
    window.electronAPI.store.getTasks().then((tasks) => {
      if (tasks && tasks.length > 0) {
        dispatch({ type: 'SET_TASKS', tasks })
      }
    })
  }, [])

  useEffect(() => {
    window.electronAPI.store.setTasks(state.tasks)
  }, [state.tasks])

  return (
    <TaskContext.Provider value={state}>
      <TaskDispatchContext.Provider value={dispatch}>
        {children}
      </TaskDispatchContext.Provider>
    </TaskContext.Provider>
  )
}

export function useTasks() {
  return useContext(TaskContext)
}

export function useTaskDispatch() {
  return useContext(TaskDispatchContext)
}
