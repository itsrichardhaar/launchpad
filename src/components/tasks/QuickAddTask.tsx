import { useState, useRef, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useTaskLists, useCreateTask } from '@/hooks/useTasks'
import type { AccountSlot } from '@/types/auth'

export function QuickAddTask() {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [slot, setSlot] = useState<AccountSlot>('work')
  const [listId, setListId] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const { accounts } = useAuthStore()

  const { data: workLists } = useTaskLists('work')
  const { data: personalLists } = useTaskLists('personal')

  const lists = slot === 'work' ? (workLists ?? []) : (personalLists ?? [])
  const selectedList = lists.find((l) => l.id === listId) ?? lists[0]

  const createMutation = useCreateTask(slot, selectedList?.id ?? '', selectedList?.title ?? '')

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus()
  }, [open])

  useEffect(() => {
    if (lists.length > 0 && !listId) setListId(lists[0].id)
  }, [lists, listId])

  // Cmd+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === 'k') {
        e.preventDefault()
        setOpen(true)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !selectedList) return
    createMutation.mutate(
      { title: title.trim() },
      {
        onSuccess: () => {
          setTitle('')
          setOpen(false)
        },
      },
    )
  }

  const hasAccounts = accounts.work || accounts.personal

  if (!hasAccounts) return null

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>Add task</span>
        <kbd className="ml-auto text-xs bg-neutral-100 text-neutral-400 px-1.5 py-0.5 rounded">⌘K</kbd>
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 rounded-lg p-3 shadow-sm">
      <input
        ref={inputRef}
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title..."
        className="w-full text-sm outline-none text-neutral-800 placeholder:text-neutral-400"
      />
      <div className="flex items-center gap-2 mt-2 pt-2 border-t border-neutral-100">
        {(accounts.work || accounts.personal) && (
          <select
            value={slot}
            onChange={(e) => {
              setSlot(e.target.value as AccountSlot)
              setListId('')
            }}
            className="text-xs text-neutral-600 border border-neutral-200 rounded px-1.5 py-1 outline-none"
          >
            {accounts.work && <option value="work">Work</option>}
            {accounts.personal && <option value="personal">Personal</option>}
          </select>
        )}
        {lists.length > 1 && (
          <select
            value={listId}
            onChange={(e) => setListId(e.target.value)}
            className="text-xs text-neutral-600 border border-neutral-200 rounded px-1.5 py-1 outline-none flex-1"
          >
            {lists.map((l) => (
              <option key={l.id} value={l.id}>{l.title}</option>
            ))}
          </select>
        )}
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={() => { setOpen(false); setTitle('') }}
            className="text-xs text-neutral-400 hover:text-neutral-600 px-2 py-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim() || createMutation.isPending}
            className="text-xs bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            {createMutation.isPending ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>
    </form>
  )
}
