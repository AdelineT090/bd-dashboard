'use client'

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { BdAccountWithLatestActivity, PracticeArea } from '@/types/bd'

export default function PracticeAreaBreakdown({
  accounts,
  practiceAreas,
}: {
  accounts: BdAccountWithLatestActivity[]
  practiceAreas: PracticeArea[]
}) {
  const counts = practiceAreas.map(area => ({
    name: area.name,
    accounts: accounts.filter(a => a.practice_area_id === area.id).length,
  }))

  const unassignedCount = accounts.filter(a => !a.practice_area_id).length
  const data = unassignedCount > 0 ? [...counts, { name: 'Unassigned', accounts: unassignedCount }] : counts

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="Total accounts" value={accounts.length} />
        {data.map(d => (
          <StatCard key={d.name} label={d.name} value={d.accounts} />
        ))}
      </div>

      {data.length > 0 && (
        <div className="h-64 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
              <YAxis stroke="#71717a" fontSize={12} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: 8 }}
                labelStyle={{ color: '#e4e4e7' }}
              />
              <Bar dataKey="accounts" fill="#a1a1aa" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <p className="truncate text-xs uppercase tracking-wider text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
    </div>
  )
}
