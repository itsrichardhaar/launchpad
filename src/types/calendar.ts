import type { AccountSlot } from './auth'

export interface UnifiedEvent {
  id: string
  slot: AccountSlot
  calendarId: string
  calendarName: string
  title: string
  description: string | null
  location: string | null
  startTime: Date
  endTime: Date
  isAllDay: boolean
  attendees: EventAttendee[]
  meetingUrl: string | null
  colorHex: string
  status: 'confirmed' | 'tentative' | 'cancelled'
  htmlLink: string
}

export interface EventAttendee {
  email: string
  displayName: string | null
  responseStatus: 'needsAction' | 'declined' | 'tentative' | 'accepted'
  self: boolean
}

export interface CalendarListEntry {
  id: string
  summary: string
  colorId: string
  backgroundColor: string
  foregroundColor: string
  primary: boolean
  selected: boolean
}

// Raw Google API shapes (minimal — only fields we use)
export interface GoogleCalendarEvent {
  id: string
  summary?: string
  description?: string
  location?: string
  start: { dateTime?: string; date?: string; timeZone?: string }
  end: { dateTime?: string; date?: string; timeZone?: string }
  status: string
  attendees?: Array<{
    email: string
    displayName?: string
    responseStatus: string
    self?: boolean
  }>
  conferenceData?: {
    entryPoints?: Array<{ entryPointType: string; uri: string }>
  }
  htmlLink: string
  colorId?: string
}
