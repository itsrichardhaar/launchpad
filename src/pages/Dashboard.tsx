import { format } from 'date-fns'
import { RefreshCw } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { MeetingList } from '@/components/calendar/MeetingList'
import { InboxPanel } from '@/components/gmail/InboxPanel'
import { TaskPanel } from '@/components/tasks/TaskPanel'
import { useTodayEvents } from '@/hooks/useCalendarEvents'
import { useGmailThreads } from '@/hooks/useGmailThreads'
import { EventCard } from '@/components/calendar/EventCard'
import { PanelLoading } from '@/components/shared/LoadingSpinner'

function TodayAtAGlance() {
  const { events, isLoading } = useTodayEvents()
  const { threads, unreadCount } = useGmailThreads('in:inbox is:unread', 5)
  const now = new Date()

  const upcomingToday = events.filter((e) => e.startTime >= now && !e.isAllDay)
  const nextEvent = upcomingToday[0]

  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      <div className="bg-white rounded-xl p-4 border border-neutral-100 shadow-sm">
        <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Today</p>
        <p className="text-2xl font-bold text-neutral-800 mt-1">{format(now, 'EEEE')}</p>
        <p className="text-sm text-neutral-500">{format(now, 'MMMM d, yyyy')}</p>
      </div>

      <div className="bg-white rounded-xl p-4 border border-neutral-100 shadow-sm">
        <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Next Meeting</p>
        {isLoading ? (
          <PanelLoading />
        ) : nextEvent ? (
          <div className="mt-1">
            <p className="text-sm font-semibold text-neutral-800 truncate">{nextEvent.title}</p>
            <p className="text-xs text-neutral-500 mt-0.5">
              {format(nextEvent.startTime, 'h:mm a')}
              {nextEvent.meetingUrl && (
                <a
                  href={nextEvent.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 text-blue-500 hover:text-blue-700"
                >
                  Join →
                </a>
              )}
            </p>
          </div>
        ) : (
          <p className="text-sm text-neutral-400 mt-1">No more meetings today</p>
        )}
      </div>

      <div className="bg-white rounded-xl p-4 border border-neutral-100 shadow-sm">
        <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Unread Emails</p>
        <p className="text-2xl font-bold text-neutral-800 mt-1">{unreadCount}</p>
        <p className="text-xs text-neutral-500">
          {threads.length > 0 ? `Latest: ${threads[0]?.from.name ?? threads[0]?.from.email ?? '—'}` : 'Inbox clear'}
        </p>
      </div>
    </div>
  )
}

function TodayTimeline() {
  const { events, isLoading } = useTodayEvents()
  const now = new Date()

  const allDayEvents = events.filter((e) => e.isAllDay)
  const timedEvents = events
    .filter((e) => !e.isAllDay)
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())

  if (isLoading) return <PanelLoading />
  if (timedEvents.length === 0 && allDayEvents.length === 0) {
    return <p className="text-sm text-neutral-400 text-center py-6">No events today</p>
  }

  return (
    <div className="space-y-2">
      {allDayEvents.map((e) => (
        <EventCard key={e.id} event={e} compact />
      ))}
      {timedEvents.map((e) => {
        const isPast = e.endTime < now
        return (
          <div key={e.id} className={isPast ? 'opacity-40' : ''}>
            <EventCard event={e} />
          </div>
        )
      })}
    </div>
  )
}

export function Dashboard() {
  const queryClient = useQueryClient()

  const handleRefresh = () => {
    void queryClient.invalidateQueries()
  }

  return (
    <div className="p-6 max-w-screen-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-neutral-800">Good {getGreeting()}</h2>
          <p className="text-sm text-neutral-500">Here's what's happening today</p>
        </div>
        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 text-xs text-neutral-400 hover:text-neutral-600 px-3 py-2 rounded-lg hover:bg-neutral-100 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      <TodayAtAGlance />

      {/* Main 3-column grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="col-span-1">
          <div className="bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-100">
              <h3 className="text-sm font-semibold text-neutral-800">Today's Schedule</h3>
            </div>
            <div className="p-4">
              <TodayTimeline />
            </div>
          </div>
        </div>

        {/* Inbox */}
        <div className="col-span-1">
          <div className="bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-100">
              <h3 className="text-sm font-semibold text-neutral-800">Inbox</h3>
            </div>
            <InboxPanel />
          </div>
        </div>

        {/* Tasks */}
        <div className="col-span-1">
          <div className="bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-neutral-100">
              <h3 className="text-sm font-semibold text-neutral-800">Tasks</h3>
            </div>
            <div className="p-4">
              <TaskPanel />
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming meetings */}
      <div className="mt-6">
        <div className="bg-white rounded-xl border border-neutral-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-neutral-100">
            <h3 className="text-sm font-semibold text-neutral-800">Upcoming</h3>
          </div>
          <div className="p-4">
            <MeetingList />
          </div>
        </div>
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
