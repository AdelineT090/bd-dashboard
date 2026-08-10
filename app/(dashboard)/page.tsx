'use client'

import { useCallback, useEffect, useState } from 'react'
import { fetchAccountsWithLatestActivity, fetchPracticeAreas } from '@/lib/bd'
import type { BdAccountWithLatestActivity, PracticeArea } from '@/types/bd'
import PracticeAreaBreakdown from '@/components/bd/PracticeAreaBreakdown'

export default function SummaryPage() {
  const [accounts, setAccounts] = useState<BdAccountWithLatestActivity[]>([])
  const [practiceAreas, setPracticeAreas] = useState<PracticeArea[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    const [accountsData, areasData] = await Promise.all([
      fetchAccountsWithLatestActivity(),
      fetchPracticeAreas(),
    ])
    setAccounts(accountsData)
    setPracticeAreas(areasData)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold">Summary</h2>
      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-700 border-t-white" />
        </div>
      ) : (
        <PracticeAreaBreakdown accounts={accounts} practiceAreas={practiceAreas} />
      )}
    </div>
  )
}
