import { clsx } from 'clsx'
import type { AccountSlot } from '@/types/auth'

interface Props {
  slot: AccountSlot
  size?: 'xs' | 'sm' | 'md'
  showLabel?: boolean
}

const CONFIG: Record<AccountSlot, { label: string; bg: string; dot: string }> = {
  work: { label: 'Work', bg: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  personal: { label: 'Personal', bg: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
}

export function AccountBadge({ slot, size = 'xs', showLabel = false }: Props) {
  const cfg = CONFIG[slot]
  const dotSize = size === 'xs' ? 'w-2 h-2' : size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3'

  if (showLabel) {
    return (
      <span className={clsx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium', cfg.bg)}>
        <span className={clsx('rounded-full', dotSize, cfg.dot)} />
        {cfg.label}
      </span>
    )
  }

  return <span className={clsx('inline-block rounded-full flex-shrink-0', dotSize, cfg.dot)} title={cfg.label} />
}
