'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { fetchAccountsWithLatestActivity, fetchPracticeAreas } from '@/lib/bd'
import type { BdAccountWithLatestActivity, PracticeArea } from '@/types/bd'
import AccountsTable from './AccountsTable'
import AccountForm from './AccountForm'
import LogActivityModal from './LogActivityModal'

// Shared shell for the Activities / To-Do / Contacts dashboards: they're all
// the same accounts list with a different filter and empty-state message.
export default function BdDashboardPage({
  title,
  emptyMessage,
  filter,
  defaultSource = 'manual',
  showOverdue = true,
  sort,
}: {
  title: string
  emptyMessage: string
  filter: (account: BdAccountWithLatestActivity) => boolean
  defaultSource?: 'manual' | 'recommended'
  showOverdue?: boolean
  sort?: (a: BdAccountWithLatestActivity, b: BdAccountWithLatestActivity) => number
}) {
  const [accounts, setAccounts] = useState<BdAccountWithLatestActivity[]>([])
  const [practiceAreas, setPracticeAreas] = useState<PracticeArea[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'list' | 'form'>('list')
  const [editAccount, setEditAccount] = useState<BdAccountWithLatestActivity | null>(null)
  const [logAccount, setLogAccount] = useState<BdAccountWithLatestActivity | null>(null)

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

  const filtered = useMemo(() => {
    const result = accounts.filter(filter)
    return sort ? [...result].sort(sort) : result
  }, [accounts, filter, sort])

  function handleNew() {
    setEditAccount(null)
    setView('form')
  }

  function handleEdit(account: BdAccountWithLatestActivity) {
    setEditAccount(account)
    setView('form')
  }

  function handleFormDone() {
    setView('list')
    setEditAccount(null)
    refresh()
  }

  function handlePracticeAreaCreated(area: PracticeArea) {
    setPracticeAreas(prev => [...prev, area].sort((a, b) => a.name.localeCompare(b.name)))
  }

  if (view === 'form') {
    return (
      <AccountForm
        account={editAccount}
        practiceAreas={practiceAreas}
        defaultSource={defaultSource}
        onPracticeAreaCreated={handlePracticeAreaCreated}
        onDone={handleFormDone}
        onCancel={() => setView('list')}
      />
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <button
          onClick={handleNew}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-zinc-200"
        >
          + Add account
        </button>
      </div>
      <AccountsTable
        accounts={filtered}
        loading={loading}
        emptyMessage={emptyMessage}
        showOverdue={showOverdue}
        onEdit={handleEdit}
        onLogFollowUp={setLogAccount}
      />
      {logAccount && (
        <LogActivityModal
          account={logAccount}
          onDone={() => {
            setLogAccount(null)
            refresh()
          }}
          onCancel={() => setLogAccount(null)}
        />
      )}
    </div>
  )
}
