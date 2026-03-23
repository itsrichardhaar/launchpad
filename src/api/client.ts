import type { AccountSlot } from '@/types/auth'
import { useAuthStore } from '@/store/authStore'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiGet<T>(
  slot: AccountSlot,
  url: string,
  params?: Record<string, string>,
): Promise<T> {
  const token = await useAuthStore.getState().getValidToken(slot)
  if (!token) throw new ApiError(401, `No valid token for slot: ${slot}`)

  const fullUrl = params
    ? `${url}?${new URLSearchParams(params).toString()}`
    : url

  const res = await fetch(fullUrl, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (res.status === 401) {
    // One retry after forced refresh
    const refreshed = await useAuthStore.getState().refreshAccount(slot)
    if (!refreshed) throw new ApiError(401, 'Session expired, please reconnect')
    const retry = await fetch(fullUrl, {
      headers: { Authorization: `Bearer ${refreshed.accessToken}` },
    })
    if (!retry.ok) throw new ApiError(retry.status, await retry.text())
    return retry.json() as Promise<T>
  }

  if (!res.ok) throw new ApiError(res.status, await res.text())
  return res.json() as Promise<T>
}

export async function apiPost<T>(
  slot: AccountSlot,
  url: string,
  body: unknown,
): Promise<T> {
  const token = await useAuthStore.getState().getValidToken(slot)
  if (!token) throw new ApiError(401, `No valid token for slot: ${slot}`)

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) throw new ApiError(res.status, await res.text())
  return res.json() as Promise<T>
}

export async function apiPatch<T>(
  slot: AccountSlot,
  url: string,
  body: unknown,
): Promise<T> {
  const token = await useAuthStore.getState().getValidToken(slot)
  if (!token) throw new ApiError(401, `No valid token for slot: ${slot}`)

  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) throw new ApiError(res.status, await res.text())
  return res.json() as Promise<T>
}

export async function apiDelete(slot: AccountSlot, url: string): Promise<void> {
  const token = await useAuthStore.getState().getValidToken(slot)
  if (!token) throw new ApiError(401, `No valid token for slot: ${slot}`)

  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok && res.status !== 204) throw new ApiError(res.status, await res.text())
}
