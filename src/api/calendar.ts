import { apiGet } from './client'
import type { AccountSlot } from '@/types/auth'
import type { CalendarListEntry, GoogleCalendarEvent, UnifiedEvent } from '@/types/calendar'
import { CALENDAR_API_BASE } from '@/config/google'
import { ACCOUNT_CONFIGS } from '@/config/accounts'

interface CalendarListResponse {
  items: CalendarListEntry[]
}

interface EventListResponse {
  items: GoogleCalendarEvent[]
  nextPageToken?: string
}

export async function listCalendars(slot: AccountSlot): Promise<CalendarListEntry[]> {
  const res = await apiGet<CalendarListResponse>(slot, `${CALENDAR_API_BASE}/users/me/calendarList`, {
    minAccessRole: 'reader',
  })
  return res.items ?? []
}

export async function listEvents(
  slot: AccountSlot,
  calendarId: string,
  timeMin: Date,
  timeMax: Date,
): Promise<GoogleCalendarEvent[]> {
  const events: GoogleCalendarEvent[] = []
  let pageToken: string | undefined

  do {
    const params: Record<string, string> = {
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      singleEvents: 'true',
      orderBy: 'startTime',
      maxResults: '250',
    }
    if (pageToken) params.pageToken = pageToken

    const res = await apiGet<EventListResponse>(
      slot,
      `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events`,
      params,
    )
    events.push(...(res.items ?? []))
    pageToken = res.nextPageToken
  } while (pageToken)

  return events
}

export function toUnifiedEvent(
  raw: GoogleCalendarEvent,
  slot: AccountSlot,
  calendarId: string,
  calendarName: string,
  calendarColor: string,
): UnifiedEvent {
  const account = ACCOUNT_CONFIGS[slot]
  const isAllDay = Boolean(raw.start.date && !raw.start.dateTime)
  const startTime = new Date(raw.start.dateTime ?? raw.start.date ?? '')
  const endTime = new Date(raw.end.dateTime ?? raw.end.date ?? '')

  const meetingUrl =
    raw.conferenceData?.entryPoints?.find((e) => e.entryPointType === 'video')?.uri ?? null

  return {
    id: `${slot}::${raw.id}`,
    slot,
    calendarId,
    calendarName,
    title: raw.summary ?? '(No title)',
    description: raw.description ?? null,
    location: raw.location ?? null,
    startTime,
    endTime,
    isAllDay,
    attendees: (raw.attendees ?? []).map((a) => ({
      email: a.email,
      displayName: a.displayName ?? null,
      responseStatus: a.responseStatus as UnifiedEvent['attendees'][number]['responseStatus'],
      self: a.self ?? false,
    })),
    meetingUrl,
    colorHex: calendarColor || account.color,
    status: raw.status as UnifiedEvent['status'],
    htmlLink: raw.htmlLink,
  }
}
