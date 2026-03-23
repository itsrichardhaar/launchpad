import { format, isToday, isPast } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { AccountBadge } from '@/components/shared/AccountBadge'
import { useCompleteTask, useDeleteTask } from '@/hooks/useTasks'
import type { Task } from '@/types/tasks'
import { clsx } from 'clsx'

interface Props {
  task: Task
}

export function TaskItem({ task }: Props) {
  const completeMutation = useCompleteTask(task.slot, task.taskListId, task.taskListTitle)
  const deleteMutation = useDeleteTask(task.slot, task.taskListId)

  const rawTaskId = task.id.split('::')[2]
  const dueOverdue = task.due && isPast(task.due) && !isToday(task.due)

  return (
    <div className="flex items-start gap-3 py-2 px-1 group hover:bg-neutral-50 rounded-lg transition-colors">
      <button
        onClick={() => completeMutation.mutate(rawTaskId)}
        disabled={completeMutation.isPending || task.completed}
        className={clsx(
          'mt-0.5 w-4 h-4 rounded border-2 flex-shrink-0 transition-colors',
          task.completed
            ? 'bg-neutral-300 border-neutral-300'
            : 'border-neutral-300 hover:border-blue-500 hover:bg-blue-50',
          completeMutation.isPending && 'opacity-50',
        )}
      />

      <div className="flex-1 min-w-0">
        <p className={clsx('text-sm', task.completed && 'line-through text-neutral-400')}>
          {task.title}
        </p>
        {task.notes && (
          <p className="text-xs text-neutral-400 mt-0.5 truncate">{task.notes}</p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <AccountBadge slot={task.slot} size="xs" />
          <span className="text-xs text-neutral-400">{task.taskListTitle}</span>
          {task.due && (
            <span className={clsx('text-xs', dueOverdue ? 'text-red-500 font-medium' : 'text-neutral-400')}>
              {isToday(task.due) ? 'Today' : format(task.due, 'MMM d')}
            </span>
          )}
        </div>
      </div>

      <button
        onClick={() => deleteMutation.mutate(rawTaskId)}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-neutral-300 hover:text-red-500"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
