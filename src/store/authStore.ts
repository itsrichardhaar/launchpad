import { create } from 'zustand'
import type { AccountSlot, TokenSet } from '@/types/auth'
import { loadTokens, clearTokens } from '@/auth/tokenStorage'
import { refreshTokens } from '@/auth/OAuthManager'

interface AuthState {
  accounts: Record<AccountSlot, TokenSet | null>
  loading: boolean
  setAccount: (slot: AccountSlot, tokens: TokenSet | null) => void
  disconnectAccount: (slot: AccountSlot) => void
  refreshAccount: (slot: AccountSlot) => Promise<TokenSet | null>
  initialize: () => Promise<void>
  getValidToken: (slot: AccountSlot) => Promise<string | null>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  accounts: { work: null, personal: null },
  loading: true,

  setAccount: (slot, tokens) =>
    set((state) => ({ accounts: { ...state.accounts, [slot]: tokens } })),

  disconnectAccount: (slot) => {
    clearTokens(slot)
    set((state) => ({ accounts: { ...state.accounts, [slot]: null } }))
  },

  refreshAccount: async (slot) => {
    const current = get().accounts[slot]
    if (!current) return null
    try {
      const updated = await refreshTokens(current)
      set((state) => ({ accounts: { ...state.accounts, [slot]: updated } }))
      return updated
    } catch {
      get().disconnectAccount(slot)
      return null
    }
  },

  initialize: async () => {
    const [work, personal] = await Promise.all([
      loadTokens('work'),
      loadTokens('personal'),
    ])
    set({ accounts: { work, personal }, loading: false })
  },

  getValidToken: async (slot) => {
    const account = get().accounts[slot]
    if (!account) return null
    // Refresh if expiring within 5 minutes
    if (account.expiresAt - Date.now() < 5 * 60 * 1000) {
      const refreshed = await get().refreshAccount(slot)
      return refreshed?.accessToken ?? null
    }
    return account.accessToken
  },
}))
