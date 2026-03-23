import type { AccountSlot, TokenSet } from '@/types/auth'

const STORAGE_KEY = (slot: AccountSlot) => `launchpad_tokens_${slot}`

// Simple obfuscation — not true encryption since the key is client-derivable,
// but prevents casual localStorage inspection from exposing raw tokens.
async function getKey(): Promise<CryptoKey> {
  const raw = `launchpad-${navigator.userAgent.slice(0, 40)}`
  const enc = new TextEncoder().encode(raw.padEnd(32, '0').slice(0, 32))
  return crypto.subtle.importKey('raw', enc, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

async function encrypt(data: string): Promise<string> {
  const key = await getKey()
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const enc = new TextEncoder()
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(data))
  const combined = new Uint8Array(iv.byteLength + ciphertext.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(ciphertext), iv.byteLength)
  return btoa(String.fromCharCode(...combined))
}

async function decrypt(data: string): Promise<string> {
  const key = await getKey()
  const combined = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
  const iv = combined.slice(0, 12)
  const ciphertext = combined.slice(12)
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  return new TextDecoder().decode(plaintext)
}

export async function saveTokens(tokens: TokenSet): Promise<void> {
  const encrypted = await encrypt(JSON.stringify(tokens))
  localStorage.setItem(STORAGE_KEY(tokens.slot), encrypted)
}

export async function loadTokens(slot: AccountSlot): Promise<TokenSet | null> {
  const raw = localStorage.getItem(STORAGE_KEY(slot))
  if (!raw) return null
  try {
    const decrypted = await decrypt(raw)
    return JSON.parse(decrypted) as TokenSet
  } catch {
    localStorage.removeItem(STORAGE_KEY(slot))
    return null
  }
}

export function clearTokens(slot: AccountSlot): void {
  localStorage.removeItem(STORAGE_KEY(slot))
}
