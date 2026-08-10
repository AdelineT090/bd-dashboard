'use client'

import { useState } from 'react'
import { createAccount, createPracticeArea, logActivity, updateAccount } from '@/lib/bd'
import type {
  AccountStatus,
  ActivityChannel,
  BdAccountWithLatestActivity,
  PracticeArea,
} from '@/types/bd'
import { CHANNEL_LABELS, STATUS_LABELS } from '@/types/bd'

const STATUS_OPTIONS = Object.keys(STATUS_LABELS) as AccountStatus[]
const CHANNEL_OPTIONS = Object.keys(CHANNEL_LABELS) as ActivityChannel[]

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export default function AccountForm({
  account,
  practiceAreas,
  defaultSource = 'manual',
  onPracticeAreaCreated,
  onDone,
  onCancel,
}: {
  account: BdAccountWithLatestActivity | null
  practiceAreas: PracticeArea[]
  defaultSource?: 'manual' | 'recommended'
  onPracticeAreaCreated: (area: PracticeArea) => void
  onDone: () => void
  onCancel: () => void
}) {
  const isEdit = !!account

  const [companyName, setCompanyName] = useState(account?.company_name ?? '')
  const [contactName, setContactName] = useState(account?.contact_name ?? '')
  const [contactTitle, setContactTitle] = useState(account?.contact_title ?? '')
  const [practiceAreaId, setPracticeAreaId] = useState(account?.practice_area_id ?? '')
  const [status, setStatus] = useState<AccountStatus>(account?.status ?? 'not_contacted')
  const [source, setSource] = useState(account?.source ?? defaultSource)
  const [notes, setNotes] = useState(account?.notes ?? '')

  const [newAreaName, setNewAreaName] = useState('')
  const [addingArea, setAddingArea] = useState(false)

  const [logActivityNow, setLogActivityNow] = useState(!isEdit)
  const [channel, setChannel] = useState<ActivityChannel>('email')
  const [activityDate, setActivityDate] = useState(todayIso())
  const [summary, setSummary] = useState('')
  const [needsFollowUp, setNeedsFollowUp] = useState(true)
  const [nextFollowUpDate, setNextFollowUpDate] = useState('')

  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function handleAddPracticeArea() {
    if (!newAreaName.trim()) return
    setAddingArea(true)
    try {
      const area = await createPracticeArea(newAreaName.trim())
      onPracticeAreaCreated(area)
      setPracticeAreaId(area.id)
      setNewAreaName('')
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add practice area')
    } finally {
      setAddingArea(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg('')

    if (!companyName.trim()) {
      setErrorMsg('Company name is required.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        company_name: companyName.trim(),
        contact_name: contactName.trim() || null,
        contact_title: contactTitle.trim() || null,
        practice_area_id: practiceAreaId || null,
        status,
        source,
        notes: notes.trim() || null,
      }

      const savedAccount = isEdit
        ? await updateAccount(account!.id, payload)
        : await createAccount(payload)

      if (logActivityNow) {
        await logActivity({
          account_id: savedAccount.id,
          channel,
          activity_date: activityDate,
          summary: summary.trim() || null,
          next_follow_up_date: needsFollowUp ? nextFollowUpDate || null : null,
        })
      }

      onDone()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <button onClick={onCancel} className="text-sm text-zinc-400 hover:text-white">
          ← Back
        </button>
        <h2 className="text-xl font-semibold">{isEdit ? 'Edit Account' : 'New Account'}</h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-zinc-800 bg-zinc-900 p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company" required>
            <input
              value={companyName}
              onChange={e => setCompanyName(e.target.value)}
              required
              className={inputCls}
            />
          </Field>
          <Field label="Practice Area">
            <div className="space-y-2">
              <select
                value={practiceAreaId}
                onChange={e => setPracticeAreaId(e.target.value)}
                className={inputCls}
              >
                <option value="">— Unassigned —</option>
                {practiceAreas.map(area => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  value={newAreaName}
                  onChange={e => setNewAreaName(e.target.value)}
                  placeholder="Add new practice area…"
                  className={`${inputCls} text-xs`}
                />
                <button
                  type="button"
                  onClick={handleAddPracticeArea}
                  disabled={addingArea || !newAreaName.trim()}
                  className="shrink-0 rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </div>
          </Field>
          <Field label="Contact name">
            <input
              value={contactName}
              onChange={e => setContactName(e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Contact title">
            <input
              value={contactTitle}
              onChange={e => setContactTitle(e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Status">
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
          <Field label="Source">
            <select
              value={source}
              onChange={e => setSource(e.target.value as 'manual' | 'recommended')}
              className={inputCls}
            >
              <option value="manual">Manually added</option>
              <option value="recommended">Recommended opportunity</option>
            </select>
          </Field>
        </div>

        <div className="mt-4">
          <Field label="Notes">
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              className={inputCls}
            />
          </Field>
        </div>

        <div className="mt-6 border-t border-zinc-800 pt-4">
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={logActivityNow}
              onChange={e => setLogActivityNow(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-700 bg-zinc-800"
            />
            {isEdit ? 'Log a new activity now' : 'Log the outreach that started this account'}
          </label>

          {logActivityNow && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
              <Field label="Activity date">
                <input
                  type="date"
                  value={activityDate}
                  onChange={e => setActivityDate(e.target.value)}
                  className={inputCls}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Summary">
                  <textarea
                    value={summary}
                    onChange={e => setSummary(e.target.value)}
                    rows={2}
                    className={inputCls}
                    placeholder="What did you send / discuss?"
                  />
                </Field>
              </div>
              <div className="sm:col-span-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={needsFollowUp}
                  onChange={e => setNeedsFollowUp(e.target.checked)}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-800"
                  id="needs-follow-up"
                />
                <label htmlFor="needs-follow-up" className="text-sm text-zinc-300">
                  Needs follow-up
                </label>
              </div>
              {needsFollowUp && (
                <Field label="Follow-up due date">
                  <input
                    type="date"
                    value={nextFollowUpDate}
                    onChange={e => setNextFollowUpDate(e.target.value)}
                    className={inputCls}
                  />
                </Field>
              )}
            </div>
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
            className="rounded-lg bg-white px-5 py-2 text-sm font-semibold text-black transition-opacity disabled:opacity-50"
          >
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add account'}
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

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-zinc-300">
        {label}
        {required && <span className="ml-0.5 text-red-400">*</span>}
      </label>
      {children}
    </div>
  )
}
