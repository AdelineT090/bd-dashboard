import type { AccountStatus } from '@/types/bd'
import { STATUS_LABELS } from '@/types/bd'

const STATUS_STYLES: Record<AccountStatus, string> = {
  not_contacted: 'bg-zinc-700/50 text-zinc-400',
  contacted: 'bg-blue-500/15 text-blue-400',
  follow_up_1: 'bg-sky-500/15 text-sky-400',
  follow_up_2: 'bg-cyan-500/15 text-cyan-400',
  follow_up_3: 'bg-teal-500/15 text-teal-400',
  ghosted: 'bg-zinc-800 text-zinc-600',
  meeting_scheduled: 'bg-purple-500/15 text-purple-400',
  meeting_held: 'bg-amber-500/15 text-amber-400',
  opportunity: 'bg-green-500/15 text-green-400',
  closed: 'bg-zinc-800 text-zinc-500',
}

export default function StatusBadge({ status }: { status: AccountStatus }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
