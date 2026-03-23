import { format, differenceInMinutes } from 'date-fns'
import { MapPin, Video, Users } from 'lucide-react'
import { AccountBadge } from '@/components/shared/AccountBadge'
import type { UnifiedEvent } from '@/types/calendar'

interface Props {
  event: UnifiedEvent
  compact?: boolean
}

export function EventCard({ event, compact = false }: Props) {
  const duration = differenceInMinutes(event.endTime, event.startTime)
  const durationLabel =
    duration < 60 ? `${duration}m` : `${Math.floor(duration / 60)}h${duration % 60 ? ` ${duration % 60}m` : ''}`

  return (
    <div
      className="flex items-start gap-3 p-3 rounded-lg bg-white border border-neutral-100 hover:border-neutral-200 hover:shadow-sm transition-all group"
      style={{ borderLeftColor: event.colorHex, borderLeftWidth: 3 }}
    >
      <div className="flex flex-col items-center min-w-[52px] text-center">
        <span className="text-sm font-semibold text-neutral-800">
          {event.isAllDay ? 'All day' : format(event.startTime, 'h:mm')}
        </span>
        {!event.isAllDay && (
          <span className="text-xs text-neutral-400">{format(event.startTime, 'a')}</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-neutral-800 truncate">{event.title}</p>
          <AccountBadge slot={event.slot} size="xs" />
        </div>

        {!compact && (
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <span className="text-xs text-neutral-400">{durationLabel}</span>
            {event.location && (
              <span className="flex items-center gap-1 text-xs text-neutral-400">
                <MapPin className="w-3 h-3" />
                <span className="truncate max-w-[120px]">{event.location}</span>
              </span>
            )}
            {event.meetingUrl && (
              <a
                href={event.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700"
              >
                <Video className="w-3 h-3" />
                Join
              </a>
            )}
            {event.attendees.length > 1 && (
              <span className="flex items-center gap-1 text-xs text-neutral-400">
                <Users className="w-3 h-3" />
                {event.attendees.length}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
