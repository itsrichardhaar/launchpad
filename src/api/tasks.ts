import { apiGet, apiPost, apiPatch, apiDelete } from './client'
import type { AccountSlot } from '@/types/auth'
import type { Task, TaskList, NewTask } from '@/types/tasks'
import { TASKS_API_BASE, DATA_START_DATE } from '@/config/google'

interface RawTaskList {
  id: string
  title: string
  updated: string
}

interface RawTask {
  id: string
  title: string
  notes?: string
  due?: string
  completed?: string
  position: string
  status: 'needsAction' | 'completed'
}

export async function listTaskLists(slot: AccountSlot): Promise<TaskList[]> {
  const res = await apiGet<{ items?: RawTaskList[] }>(slot, `${TASKS_API_BASE}/users/@me/lists`)
  return (res.items ?? []).map((l) => ({
    id: l.id,
    slot,
    title: l.title,
    updatedAt: new Date(l.updated),
  }))
}

export async function listTasks(slot: AccountSlot, taskListId: string, taskListTitle: string): Promise<Task[]> {
  const res = await apiGet<{ items?: RawTask[] }>(
    slot,
    `${TASKS_API_BASE}/lists/${encodeURIComponent(taskListId)}/tasks`,
    { showCompleted: 'false', maxResults: '100', dueMin: DATA_START_DATE.toISOString() },
  )
  return (res.items ?? []).map((t) => toUnifiedTask(t, slot, taskListId, taskListTitle))
}

export async function createTask(
  slot: AccountSlot,
  taskListId: string,
  taskListTitle: string,
  task: NewTask,
): Promise<Task> {
  const body: Record<string, string> = { title: task.title }
  if (task.notes) body.notes = task.notes
  if (task.due) body.due = task.due.toISOString()

  const raw = await apiPost<RawTask>(
    slot,
    `${TASKS_API_BASE}/lists/${encodeURIComponent(taskListId)}/tasks`,
    body,
  )
  return toUnifiedTask(raw, slot, taskListId, taskListTitle)
}

export async function completeTask(slot: AccountSlot, taskListId: string, taskId: string, taskListTitle: string): Promise<Task> {
  const raw = await apiPatch<RawTask>(
    slot,
    `${TASKS_API_BASE}/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
    { status: 'completed' },
  )
  return toUnifiedTask(raw, slot, taskListId, taskListTitle)
}

export async function deleteTask(slot: AccountSlot, taskListId: string, taskId: string): Promise<void> {
  await apiDelete(
    slot,
    `${TASKS_API_BASE}/lists/${encodeURIComponent(taskListId)}/tasks/${encodeURIComponent(taskId)}`,
  )
}

function toUnifiedTask(raw: RawTask, slot: AccountSlot, taskListId: string, taskListTitle: string): Task {
  return {
    id: `${slot}::${taskListId}::${raw.id}`,
    slot,
    taskListId,
    taskListTitle,
    title: raw.title,
    notes: raw.notes ?? null,
    due: raw.due ? new Date(raw.due) : null,
    completed: raw.status === 'completed',
    completedAt: raw.completed ? new Date(raw.completed) : null,
    position: raw.position,
    status: raw.status,
  }
}
