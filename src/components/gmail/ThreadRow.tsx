import { formatDistanceToNowStrict } from 'date-fns'
import { AccountBadge } from '@/components/shared/AccountBadge'
import type { UnifiedThread } from '@/types/gmail'
import { clsx } from 'clsx'

interface Props {
  thread: UnifiedThread
}

export function ThreadRow({ thread }: Props) {
  const timeAgo = formatDistanceToNowStrict(thread.date, { addSuffix: true })

  return (
    <div
      className={clsx(
        'flex items-start gap-3 px-4 py-3 hover:bg-neutral-50 transition-colors cursor-pointer border-b border-neutral-50 last:border-0',
        thread.unread && 'bg-blue-50/30',
      )}
    >
      {/* Unread dot */}
      <div className="mt-1.5 w-2 h-2 flex-shrink-0">
        {thread.unread && <span className="block w-2 h-2 rounded-full bg-blue-500" />}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className={clsx('text-sm truncate', thread.unread ? 'font-semibold text-neutral-900' : 'font-medium text-neutral-600')}>
            {thread.from.name ?? thread.from.email}
          </span>
          <div className="flex items-center gap-2 flex-shrink-0">
            <AccountBadge slot={thread.slot} size="xs" />
            <span className="text-xs text-neutral-400">{timeAgo}</span>
          </div>
        </div>
        <p className={clsx('text-sm truncate mt-0.5', thread.unread ? 'text-neutral-800' : 'text-neutral-500')}>
          {thread.subject}
        </p>
        <p className="text-xs text-neutral-400 truncate mt-0.5">{thread.snippet}</p>
      </div>
    </div>
  )
}
