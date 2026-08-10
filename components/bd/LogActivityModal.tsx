'use client'

import { useState } from 'react'
import { logActivity, updateAccount } from '@/lib/bd'
import type { AccountStatus, ActivityChannel, BdAccountWithLatestActivity } from '@/types/bd'
import { CHANNEL_LABELS, STATUS_LABELS } from '@/types/bd'

const CHANNEL_OPTIONS = Object.keys(CHANNEL_LABELS) as ActivityChannel[]
const STATUS_OPTIONS = Object.keys(STATUS_LABELS) as AccountStatus[]

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export default function LogActivityModal({
  account,
  onDone,
  onCancel,
}: {
  account: BdAccountWithLatestActivity
  onDone: () => void
  onCancel: () => void
}) {
  const [channel, setChannel] = useState<ActivityChannel>('email')
  const [activityDate, setActivityDate] = useState(todayIso())
  const [summary, setSummary] = useState('')
  const [status, setStatus] = useState<AccountStatus>(account.status)
  const [needsFollowUp, setNeedsFollowUp] = useState(true)
  const [nextFollowUpDate, setNextFollowUpDate] = useState('')
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg('')
    setSaving(true)
    try {
      await logActivity({
        account_id: account.id,
        channel,
        activity_date: activityDate,
        summary: summary.trim() || null,
        next_follow_up_date: needsFollowUp ? nextFollowUpDate || null : null,
      })
      if (status !== account.status) {
        await updateAccount(account.id, { status })
      }
      onDone()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6"
      >
        <h3 className="mb-1 text-lg font-semibold">Log follow-up</h3>
        <p className="mb-4 text-sm text-zinc-500">{account.company_name}</p>

        <div className="space-y-4">
          <Field label="Channel">
            <select
              value={channel}
              onChange={e => setChannel(e.target.value as ActivityChannel)}
              className={inputCls}
            >
              {CHANNEL_OPTIONS.map(c => (
                <option key={c} value={c}>
                  {CHANNEL_LABELS[c]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date">
            <input
              type="date"
              value={activityDate}
              onChange={e => setActivityDate(e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Summary">
            <textarea
              value={summary}
              onChange={e => setSummary(e.target.value)}
              rows={2}
              className={inputCls}
            />
          </Field>
          <Field label="Update status">
            <select
              value={status}
              onChange={e => setStatus(e.target.value as AccountStatus)}
              className={inputCls}
            >
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={needsFollowUp}
              onChange={e => setNeedsFollowUp(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-700 bg-zinc-800"
              id="modal-needs-follow-up"
            />
            <label htmlFor="modal-needs-follow-up" className="text-sm text-zinc-300">
              Needs another follow-up
            </label>
          </div>
          {needsFollowUp && (
            <Field label="Next follow-up date">
              <input
                type="date"
                value={nextFollowUpDate}
                onChange={e => setNextFollowUpDate(e.target.value)}
                className={inputCls}
              />
            </Field>
          )}
        </div>

        {errorMsg && (
          <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {errorMsg}
          </p>
        )}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-white px-5 py-2 text-sm font-semibold text-black disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="text-sm text-zinc-500 hover:text-zinc-300 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

const inputCls =
  'w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none text-sm'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-zinc-300">{label}</label>
      {children}
    </div>
  )
}
