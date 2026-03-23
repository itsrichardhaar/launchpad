import { CheckSquare } from 'lucide-react'
import { TaskItem } from './TaskItem'
import { QuickAddTask } from './QuickAddTask'
import { PanelLoading } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { useAllTasks } from '@/hooks/useTasks'

export function TaskPanel() {
  const { tasks, isLoading, isError } = useAllTasks()

  const overdue = tasks.filter((t) => t.due && t.due < new Date() && !t.completed)
  const today = tasks.filter((t) => {
    if (!t.due) return false
    const d = new Date(t.due)
    const now = new Date()
    return d.toDateString() === now.toDateString() && !t.completed
  })
  const upcoming = tasks.filter((t) => {
    if (t.completed || !t.due) return false
    return !overdue.includes(t) && !today.includes(t)
  })
  const noDue = tasks.filter((t) => !t.due && !t.completed)

  return (
    <div className="flex flex-col gap-3">
      <QuickAddTask />

      {isLoading && <PanelLoading />}
      {isError && <p className="text-sm text-red-500">Failed to load tasks.</p>}

      {!isLoading && !isError && tasks.length === 0 && (
        <EmptyState icon={CheckSquare} title="No tasks" description="Add a task with ⌘K" />
      )}

      {overdue.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-red-500 uppercase tracking-wider mb-1">Overdue</h3>
          {overdue.map((t) => <TaskItem key={t.id} task={t} />)}
        </section>
      )}

      {today.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">Today</h3>
          {today.map((t) => <TaskItem key={t.id} task={t} />)}
        </section>
      )}

      {upcoming.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">Upcoming</h3>
          {upcoming.map((t) => <TaskItem key={t.id} task={t} />)}
        </section>
      )}

      {noDue.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">No due date</h3>
          {noDue.map((t) => <TaskItem key={t.id} task={t} />)}
        </section>
      )}
    </div>
  )
}
