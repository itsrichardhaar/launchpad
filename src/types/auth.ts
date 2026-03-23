export type AccountSlot = 'work' | 'personal'

export interface TokenSet {
  accessToken: string
  refreshToken: string
  expiresAt: number // Unix ms timestamp
  email: string
  displayName: string
  avatarUrl: string | null
  slot: AccountSlot
}

export interface AccountConfig {
  slot: AccountSlot
  label: string
  loginHint: string
  color: string
  colorClass: string
  bgClass: string
}
