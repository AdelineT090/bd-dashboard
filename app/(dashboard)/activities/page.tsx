'use client'

import BdDashboardPage from '@/components/bd/BdDashboardPage'

const showAll = () => true

export default function ActivitiesPage() {
  return (
    <BdDashboardPage
      title="BD Activities"
      emptyMessage="No accounts yet. Add one to start tracking outreach."
      filter={showAll}
      showOverdue
    />
  )
}
