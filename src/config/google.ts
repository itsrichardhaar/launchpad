export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string

export const DATA_START_DATE = new Date('2026-01-01T00:00:00.000Z')
export const GOOGLE_REDIRECT_URI = import.meta.env.VITE_GOOGLE_REDIRECT_URI ?? 'http://localhost:5173/auth/callback'

export const GOOGLE_SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/tasks',
].join(' ')

export const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
export const GOOGLE_REVOKE_URL = 'https://oauth2.googleapis.com/revoke'
export const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3'
export const GMAIL_API_BASE = 'https://www.googleapis.com/gmail/v1'
export const TASKS_API_BASE = 'https://tasks.googleapis.com/tasks/v1'
