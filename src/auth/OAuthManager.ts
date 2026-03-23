import { generatePKCE } from './pkce'
import { saveTokens, clearTokens } from './tokenStorage'
import type { AccountSlot, TokenSet } from '@/types/auth'
import { ACCOUNT_CONFIGS } from '@/config/accounts'
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_REDIRECT_URI,
  GOOGLE_SCOPES,
  GOOGLE_AUTH_URL,
  GOOGLE_TOKEN_URL,
  GOOGLE_REVOKE_URL,
} from '@/config/google'

const VERIFIER_KEY = (slot: AccountSlot) => `launchpad_pkce_verifier_${slot}`
const PENDING_SLOT_KEY = 'launchpad_oauth_pending_slot'

export async function initiateOAuth(slot: AccountSlot): Promise<void> {
  const { verifier, challenge } = await generatePKCE()
  sessionStorage.setItem(VERIFIER_KEY(slot), verifier)
  sessionStorage.setItem(PENDING_SLOT_KEY, slot)

  const account = ACCOUNT_CONFIGS[slot]
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: 'code',
    scope: GOOGLE_SCOPES,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    access_type: 'offline',
    prompt: 'consent',
    login_hint: account.loginHint,
  })

  window.location.href = `${GOOGLE_AUTH_URL}?${params.toString()}`
}

interface TokenResponse {
  access_token: string
  refresh_token?: string
  expires_in: number
  token_type: string
  scope: string
  id_token?: string
}

interface UserInfo {
  email: string
  name: string
  picture: string | null
}

async function fetchUserInfo(accessToken: string): Promise<UserInfo> {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!res.ok) throw new Error('Failed to fetch user info')
  return res.json() as Promise<UserInfo>
}

export async function exchangeCode(
  code: string,
): Promise<TokenSet> {
  const slot = sessionStorage.getItem(PENDING_SLOT_KEY) as AccountSlot | null
  if (!slot) throw new Error('No pending OAuth slot found')

  const verifier = sessionStorage.getItem(VERIFIER_KEY(slot))
  if (!verifier) throw new Error(`No PKCE verifier found for slot: ${slot}`)

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    grant_type: 'authorization_code',
    code,
    code_verifier: verifier,
  })

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Token exchange failed: ${err}`)
  }

  const tokenData = (await res.json()) as TokenResponse
  const userInfo = await fetchUserInfo(tokenData.access_token)

  const tokens: TokenSet = {
    slot,
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token ?? '',
    expiresAt: Date.now() + tokenData.expires_in * 1000,
    email: userInfo.email,
    displayName: userInfo.name,
    avatarUrl: userInfo.picture,
  }

  sessionStorage.removeItem(VERIFIER_KEY(slot))
  sessionStorage.removeItem(PENDING_SLOT_KEY)

  await saveTokens(tokens)
  return tokens
}

export async function refreshTokens(existing: TokenSet): Promise<TokenSet> {
  if (!existing.refreshToken) throw new Error('No refresh token available')

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    grant_type: 'refresh_token',
    refresh_token: existing.refreshToken,
  })

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Token refresh failed: ${err}`)
  }

  const tokenData = (await res.json()) as TokenResponse
  const updated: TokenSet = {
    ...existing,
    accessToken: tokenData.access_token,
    refreshToken: tokenData.refresh_token ?? existing.refreshToken,
    expiresAt: Date.now() + tokenData.expires_in * 1000,
  }

  await saveTokens(updated)
  return updated
}

export async function revokeToken(tokens: TokenSet): Promise<void> {
  try {
    await fetch(`${GOOGLE_REVOKE_URL}?token=${tokens.accessToken}`, { method: 'POST' })
  } catch {
    // Best effort — clear local storage regardless
  }
  clearTokens(tokens.slot)
}
