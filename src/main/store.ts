import { app } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'

export interface StoreSchema {
  tasks: Array<{
    id: string
    title: string
    completed: boolean
    createdAt: number
    completedAt: number | null
  }>
  settings: {
    focusDurationMin: number
    shortBreakDurationMin: number
    longBreakDurationMin: number
    longBreakInterval: number
    notificationsEnabled: boolean
    autoStartBreaks: boolean
  }
  history: Array<{
    date: string
    timestamp: number
  }>
  bosses: Array<{
    id: string
    name: string
    maxHP: number
    currentHP: number
    damagePerPomodoro: number
    defeated: boolean
    createdAt: number
    defeatedAt: number | null
    totalPomodorosDealt: number
  }>
}

const defaults: StoreSchema = {
  tasks: [],
  settings: {
    focusDurationMin: 25,
    shortBreakDurationMin: 5,
    longBreakDurationMin: 15,
    longBreakInterval: 4,
    notificationsEnabled: true,
    autoStartBreaks: false
  },
  history: [],
  bosses: []
}

const DATA_DIR = join(app.getPath('userData'), 'pomodoro-data')
const DATA_FILE = join(DATA_DIR, 'store.json')

function ensureDir(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true })
  }
}

function readStore(): StoreSchema {
  ensureDir()
  try {
    const raw = readFileSync(DATA_FILE, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return { ...defaults, tasks: [], settings: { ...defaults.settings }, history: [] }
  }
}

function writeStore(data: StoreSchema): void {
  ensureDir()
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8')
}

class Store {
  get<K extends keyof StoreSchema>(key: K): StoreSchema[K] {
    return readStore()[key]
  }

  set<K extends keyof StoreSchema>(key: K, value: StoreSchema[K]): void {
    const data = readStore()
    data[key] = value
    writeStore(data)
  }
}

export const store = new Store()
