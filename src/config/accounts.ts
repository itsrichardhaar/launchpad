import type { AccountConfig } from '@/types/auth'

export const ACCOUNT_CONFIGS: Record<string, AccountConfig> = {
  work: {
    slot: 'work',
    label: 'Work',
    loginHint: import.meta.env.VITE_WORK_EMAIL ?? 'richard@springerstudios.com',
    color: '#3b82f6', // blue-500
    colorClass: 'text-blue-500',
    bgClass: 'bg-blue-500',
  },
  personal: {
    slot: 'personal',
    label: 'Personal',
    loginHint: import.meta.env.VITE_PERSONAL_EMAIL ?? 'haar.richard@gmail.com',
    color: '#10b981', // emerald-500
    colorClass: 'text-emerald-500',
    bgClass: 'bg-emerald-500',
  },
}
