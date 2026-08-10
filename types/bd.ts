export interface PracticeArea {
  id: string
  name: string
  created_at: string
}

export type AccountStatus =
  | 'not_contacted'
  | 'contacted'
  | 'follow_up_1'
  | 'follow_up_2'
  | 'follow_up_3'
  | 'ghosted'
  | 'meeting_scheduled'
  | 'meeting_held'
  | 'opportunity'
  | 'closed'

export type AccountSource = 'manual' | 'recommended'

export interface BdAccount {
  id: string
  company_name: string
  contact_name: string | null
  contact_title: string | null
  practice_area_id: string | null
  status: AccountStatus
  source: AccountSource
  notes: string | null
  created_at: string
  updated_at: string
}

export type ActivityChannel = 'email' | 'linkedin' | 'call' | 'meeting' | 'other'

export interface BdActivity {
  id: string
  account_id: string
  channel: ActivityChannel
  activity_date: string
  summary: string | null
  next_follow_up_date: string | null
  created_at: string
}

export interface ResearchTopic {
  id: string
  topic: string
  created_at: string
}

export type OpportunityStatus = 'new' | 'dismissed' | 'added'

export interface RecommendedOpportunity {
  id: string
  company_name: string
  practice_area_id: string | null
  topic_id: string | null
  reasoning: string | null
  source_url: string | null
  discovered_at: string
  status: OpportunityStatus
}

// Joined view used across dashboard pages: an account plus its most
// recent activity, so follow-up/overdue state can be derived in one place.
export interface BdAccountWithLatestActivity extends BdAccount {
  practice_area: PracticeArea | null
  latest_activity: BdActivity | null
}

export const STATUS_LABELS: Record<AccountStatus, string> = {
  not_contacted: 'Not Contacted',
  contacted: 'Contacted',
  follow_up_1: 'Follow-up 1',
  follow_up_2: 'Follow-up 2',
  follow_up_3: 'Follow-up 3',
  ghosted: 'Ghosted',
  meeting_scheduled: 'Meeting Scheduled',
  meeting_held: 'Meeting Held',
  opportunity: 'Opportunity',
  closed: 'Closed',
}

const TERMINAL_STATUSES: AccountStatus[] = ['ghosted', 'opportunity', 'closed']

export const CHANNEL_LABELS: Record<ActivityChannel, string> = {
  email: 'Email',
  linkedin: 'LinkedIn',
  call: 'Call',
  meeting: 'Meeting',
  other: 'Other',
}

const OVERDUE_THRESHOLD_DAYS = 7

export function daysOverdue(nextFollowUpDate: string | null): number {
  if (!nextFollowUpDate) return 0
  const due = new Date(nextFollowUpDate + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diffMs = today.getTime() - due.getTime()
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}

export function isFollowUpOverdue(account: BdAccountWithLatestActivity): boolean {
  if (TERMINAL_STATUSES.includes(account.status)) return false
  const nextDate = account.latest_activity?.next_follow_up_date ?? null
  return daysOverdue(nextDate) >= OVERDUE_THRESHOLD_DAYS
}

export function isFollowUpDue(account: BdAccountWithLatestActivity): boolean {
  if (TERMINAL_STATUSES.includes(account.status)) return false
  const nextDate = account.latest_activity?.next_follow_up_date ?? null
  return daysOverdue(nextDate) >= 0
}

// "This week" = due today, overdue, or due within the next 7 days —
// drives the To-Do dashboard, which also visually flags anything 7+ days overdue.
export function isFollowUpDueThisWeek(account: BdAccountWithLatestActivity): boolean {
  if (TERMINAL_STATUSES.includes(account.status)) return false
  const nextDate = account.latest_activity?.next_follow_up_date ?? null
  if (!nextDate) return false
  return daysOverdue(nextDate) >= -7
}
