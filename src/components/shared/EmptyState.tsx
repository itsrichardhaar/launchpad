import type { LucideIcon } from 'lucide-react'

interface Props {
  icon: LucideIcon
  title: string
  description?: string
}

export function EmptyState({ icon: Icon, title, description }: Props) {
  return (
    <div className="flex flex-col items-center justify-center h-32 gap-2 text-neutral-400">
      <Icon className="w-8 h-8" />
      <p className="text-sm font-medium text-neutral-500">{title}</p>
      {description && <p className="text-xs">{description}</p>}
    </div>
  )
}
