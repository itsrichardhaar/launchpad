import { clsx } from 'clsx'

interface Props {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function LoadingSpinner({ size = 'md', className }: Props) {
  const sz = size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-6 h-6' : 'w-8 h-8'
  return (
    <div className={clsx('animate-spin rounded-full border-2 border-neutral-200 border-t-blue-500', sz, className)} />
  )
}

export function PanelLoading() {
  return (
    <div className="flex items-center justify-center h-32">
      <LoadingSpinner />
    </div>
  )
}
