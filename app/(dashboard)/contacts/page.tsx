'use client'

import BdDashboardPage from '@/components/bd/BdDashboardPage'
import type { BdAccountWithLatestActivity } from '@/types/bd'

const isMeetingHeld = (account: BdAccountWithLatestActivity) => account.status === 'meeting_held'

export default function ContactsPage() {
  return (
    <BdDashboardPage
      title="Contact List — Met, Awaiting Opportunity"
      emptyMessage="No accounts here yet. Accounts move here once you mark them Meeting Held."
      filter={isMeetingHeld}
      showOverdue
    />
  )
}
