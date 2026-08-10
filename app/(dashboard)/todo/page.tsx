'use client'

import BdDashboardPage from '@/components/bd/BdDashboardPage'
import { daysOverdue, isFollowUpDueThisWeek } from '@/types/bd'
import type { BdAccountWithLatestActivity } from '@/types/bd'

function sortByUrgency(a: BdAccountWithLatestActivity, b: BdAccountWithLatestActivity) {
  const aDays = daysOverdue(a.latest_activity?.next_follow_up_date ?? null)
  const bDays = daysOverdue(b.latest_activity?.next_follow_up_date ?? null)
  return bDays - aDays
}

export default function TodoPage() {
  return (
    <BdDashboardPage
      title="To-Do — Follow-ups Due This Week"
      emptyMessage="Nothing due this week. You're all caught up."
      filter={isFollowUpDueThisWeek}
      sort={sortByUrgency}
      showOverdue
    />
  )
}
