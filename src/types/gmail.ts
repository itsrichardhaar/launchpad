import type { AccountSlot } from './auth'

export interface UnifiedThread {
  id: string
  slot: AccountSlot
  snippet: string
  subject: string
  from: EmailAddress
  to: EmailAddress[]
  date: Date
  unread: boolean
  important: boolean
  labels: string[]
  messageCount: number
  latestMessageId: string
}

export interface EmailAddress {
  email: string
  name: string | null
}

export interface MessagePayload {
  id: string
  threadId: string
  snippet: string
  internalDate: string
  labelIds: string[]
  payload: {
    headers: Array<{ name: string; value: string }>
    body?: { data?: string }
    parts?: Array<{ mimeType: string; body?: { data?: string } }>
  }
}
