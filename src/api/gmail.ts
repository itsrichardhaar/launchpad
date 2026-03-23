import { apiGet } from './client'
import type { AccountSlot } from '@/types/auth'
import type { UnifiedThread, MessagePayload } from '@/types/gmail'
import { GMAIL_API_BASE, DATA_START_DATE } from '@/config/google'

const GMAIL_AFTER_FILTER = `after:${DATA_START_DATE.getFullYear()}/${String(DATA_START_DATE.getMonth() + 1).padStart(2, '0')}/${String(DATA_START_DATE.getDate()).padStart(2, '0')}`

interface ThreadListResponse {
  threads?: Array<{ id: string; snippet: string }>
  nextPageToken?: string
}

function decodeBase64(data: string): string {
  try {
    return atob(data.replace(/-/g, '+').replace(/_/g, '/'))
  } catch {
    return ''
  }
}

function parseHeader(headers: Array<{ name: string; value: string }>, name: string): string {
  return headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ?? ''
}

function parseAddress(raw: string): { email: string; name: string | null } {
  const match = raw.match(/^(.*?)\s*<(.+?)>$/)
  if (match) return { name: match[1].trim() || null, email: match[2] }
  return { name: null, email: raw.trim() }
}

export async function listThreads(
  slot: AccountSlot,
  query = 'in:inbox',
  maxResults = 30,
): Promise<UnifiedThread[]> {
  const res = await apiGet<ThreadListResponse>(slot, `${GMAIL_API_BASE}/users/me/threads`, {
    q: `${query} ${GMAIL_AFTER_FILTER}`,
    maxResults: String(maxResults),
  })

  const threads = res.threads ?? []
  const detailed = await Promise.all(
    threads.map((t) => getThreadSummary(slot, t.id)),
  )
  return detailed.filter((t): t is UnifiedThread => t !== null)
}

async function getThreadSummary(slot: AccountSlot, threadId: string): Promise<UnifiedThread | null> {
  try {
    const res = await apiGet<{
      id: string
      messages: MessagePayload[]
    }>(slot, `${GMAIL_API_BASE}/users/me/threads/${threadId}`, {
      format: 'metadata',
      metadataHeaders: 'Subject,From,To,Date',
    })

    const messages = res.messages ?? []
    if (messages.length === 0) return null
    const latest = messages[messages.length - 1]
    const headers = latest.payload.headers

    const subject = parseHeader(headers, 'Subject') || '(No subject)'
    const from = parseAddress(parseHeader(headers, 'From'))
    const toRaw = parseHeader(headers, 'To')
    const to = toRaw
      .split(',')
      .map((s) => parseAddress(s.trim()))
      .filter((a) => a.email)

    const labelIds = latest.labelIds ?? []
    const unread = labelIds.includes('UNREAD')
    const important = labelIds.includes('IMPORTANT')

    return {
      id: threadId,
      slot,
      snippet: latest.snippet ?? '',
      subject,
      from,
      to,
      date: new Date(Number(latest.internalDate)),
      unread,
      important,
      labels: labelIds,
      messageCount: messages.length,
      latestMessageId: latest.id,
    }
  } catch {
    return null
  }
}

export async function getMessage(slot: AccountSlot, messageId: string): Promise<string> {
  const res = await apiGet<MessagePayload>(slot, `${GMAIL_API_BASE}/users/me/messages/${messageId}`, {
    format: 'full',
  })

  const parts = res.payload.parts ?? []
  const htmlPart = parts.find((p) => p.mimeType === 'text/html')
  const textPart = parts.find((p) => p.mimeType === 'text/plain')
  const body = htmlPart?.body?.data ?? textPart?.body?.data ?? res.payload.body?.data ?? ''
  return decodeBase64(body)
}
