import { useState } from 'react'
import { Mail } from 'lucide-react'
import { ThreadRow } from './ThreadRow'
import { PanelLoading } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { useGmailThreads } from '@/hooks/useGmailThreads'
import { clsx } from 'clsx'
import type { AccountSlot } from '@/types/auth'

type Tab = 'all' | AccountSlot

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'work', label: 'Work' },
  { id: 'personal', label: 'Personal' },
]

export function InboxPanel() {
  const [activeTab, setActiveTab] = useState<Tab>('all')
  const { threads, unreadCount, isLoading, isError } = useGmailThreads()

  const filtered = activeTab === 'all' ? threads : threads.filter((t) => t.slot === activeTab)

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex items-center gap-1 px-4 pb-3 border-b border-neutral-100">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'px-3 py-1 rounded-full text-xs font-medium transition-colors',
              activeTab === tab.id
                ? 'bg-neutral-900 text-white'
                : 'text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100',
            )}
          >
            {tab.label}
            {tab.id === 'all' && unreadCount > 0 && (
              <span className="ml-1.5 bg-blue-500 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Thread list */}
      <div className="flex-1 overflow-y-auto">
        {isLoading && <PanelLoading />}
        {isError && <p className="text-sm text-red-500 p-4">Failed to load inbox.</p>}
        {!isLoading && !isError && filtered.length === 0 && (
          <EmptyState icon={Mail} title="Inbox zero" description="You're all caught up!" />
        )}
        {!isLoading && !isError && filtered.map((thread) => (
          <ThreadRow key={thread.id} thread={thread} />
        ))}
      </div>
    </div>
  )
}
