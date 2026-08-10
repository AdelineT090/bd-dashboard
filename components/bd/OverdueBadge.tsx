import type { BdAccountWithLatestActivity } from '@/types/bd'
import { daysOverdue, isFollowUpDue, isFollowUpOverdue } from '@/types/bd'

export default function OverdueBadge({
  account,
}: {
  account: BdAccountWithLatestActivity
}) {
  const nextDate = account.latest_activity?.next_follow_up_date ?? null

  if (!nextDate) {
    return <span className="text-xs text-zinc-600">No follow-up set</span>
  }

  if (isFollowUpOverdue(account)) {
    return (
      <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-400">
        Overdue {daysOverdue(nextDate)}d
      </span>
    )
  }

  if (isFollowUpDue(account)) {
    return (
      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-400">
        Due today
      </span>
    )
  }

  return <span className="text-xs text-zinc-500">Due {nextDate}</span>
}
