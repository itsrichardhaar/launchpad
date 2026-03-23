import type { AccountSlot } from './auth'

export interface Task {
  id: string
  slot: AccountSlot
  taskListId: string
  taskListTitle: string
  title: string
  notes: string | null
  due: Date | null
  completed: boolean
  completedAt: Date | null
  position: string
  status: 'needsAction' | 'completed'
}

export interface TaskList {
  id: string
  slot: AccountSlot
  title: string
  updatedAt: Date
}

export interface NewTask {
  title: string
  notes?: string
  due?: Date
}
