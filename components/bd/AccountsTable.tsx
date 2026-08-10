import type { BdAccountWithLatestActivity } from '@/types/bd'
import { CHANNEL_LABELS } from '@/types/bd'
import StatusBadge from './StatusBadge'
import OverdueBadge from './OverdueBadge'

export default function AccountsTable({
  accounts,
  loading,
  emptyMessage = 'No accounts yet.',
  showOverdue = true,
  onEdit,
  onLogFollowUp,
}: {
  accounts: BdAccountWithLatestActivity[]
  loading: boolean
  emptyMessage?: string
  showOverdue?: boolean
  onEdit: (account: BdAccountWithLatestActivity) => void
  onLogFollowUp: (account: BdAccountWithLatestActivity) => void
}) {
  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-700 border-t-white" />
      </div>
    )
  }

  if (accounts.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 py-16 text-center text-zinc-500">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800">
      <table className="w-full text-sm">
        <thead className="border-b border-zinc-800 bg-zinc-900 text-left text-xs uppercase tracking-wider text-zinc-500">
          <tr>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Practice Area</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Last Channel</th>
            <th className="px-4 py-3">Last Activity</th>
            {showOverdue && <th className="px-4 py-3">Follow-up</th>}
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 bg-zinc-900/50">
          {accounts.map(account => (
            <tr key={account.id} className="hover:bg-zinc-800/40">
              <td className="max-w-xs px-4 py-3">
                <p className="truncate font-medium text-white">{account.company_name}</p>
                {account.contact_name && (
                  <p className="truncate text-xs text-zinc-500">
                    {account.contact_name}
                    {account.contact_title ? ` · ${account.contact_title}` : ''}
                  </p>
                )}
              </td>
              <td className="px-4 py-3">
                {account.practice_area ? (
                  <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300">
                    {account.practice_area.name}
                  </span>
                ) : (
                  <span className="text-zinc-600">—</span>
                )}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={account.status} />
              </td>
              <td className="px-4 py-3 text-zinc-400">
                {account.latest_activity
                  ? CHANNEL_LABELS[account.latest_activity.channel]
                  : '—'}
              </td>
              <td className="px-4 py-3 text-zinc-400">
                {account.latest_activity?.activity_date ?? '—'}
              </td>
              {showOverdue && (
                <td className="px-4 py-3">
                  <OverdueBadge account={account} />
                </td>
              )}
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  onClick={() => onLogFollowUp(account)}
                  className="mr-3 text-xs text-zinc-500 hover:text-green-400"
                >
                  Log follow-up
                </button>
                <button
                  onClick={() => onEdit(account)}
                  className="text-zinc-400 hover:text-white"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
