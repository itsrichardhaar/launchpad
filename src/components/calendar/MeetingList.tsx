import { format, isToday, isTomorrow, isThisWeek } from 'date-fns'
import { Calendar } from 'lucide-react'
import { EventCard } from './EventCard'
import { PanelLoading } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'
import { useCalendarEvents } from '@/hooks/useCalendarEvents'
import type { UnifiedEvent } from '@/types/calendar'

function groupEventsByDay(events: UnifiedEvent[]): Array<{ label: string; events: UnifiedEvent[] }> {
  const groups = new Map<string, UnifiedEvent[]>()

  for (const event of events) {
    const key = format(event.startTime, 'yyyy-MM-dd')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(event)
  }

  return Array.from(groups.entries()).map(([, evts]) => {
    const date = evts[0].startTime
    let label = format(date, 'EEEE, MMMM d')
    if (isToday(date)) label = 'Today'
    else if (isTomorrow(date)) label = 'Tomorrow'
    else if (isThisWeek(date)) label = format(date, 'EEEE')
    return { label, events: evts }
  })
}

export function MeetingList() {
  const { events, isLoading, isError } = useCalendarEvents(7)

  if (isLoading) return <PanelLoading />
  if (isError) return <p className="text-sm text-red-500 p-4">Failed to load calendar.</p>
  if (events.length === 0) {
    return <EmptyState icon={Calendar} title="No upcoming events" description="Your calendar is clear for the next 7 days" />
  }

  const grouped = groupEventsByDay(events)

  return (
    <div className="space-y-4">
      {grouped.map(({ label, events: dayEvents }) => (
        <div key={label}>
          <h3 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">{label}</h3>
          <div className="space-y-2">
            {dayEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
