import { supabase } from '@/lib/supabase'
import type {
  ActivityChannel,
  AccountStatus,
  AccountSource,
  BdAccountWithLatestActivity,
  PracticeArea,
  RecommendedOpportunity,
  ResearchTopic,
} from '@/types/bd'

export async function fetchPracticeAreas(): Promise<PracticeArea[]> {
  const { data, error } = await supabase
    .from('practice_areas')
    .select('*')
    .order('name', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function createPracticeArea(name: string): Promise<PracticeArea> {
  const { data, error } = await supabase
    .from('practice_areas')
    .insert({ name })
    .select()
    .single()
  if (error) throw error
  return data
}

// Supabase JS can't express "latest row per group" in a single select, so
// accounts and activities are fetched separately and joined client-side.
export async function fetchAccountsWithLatestActivity(): Promise<
  BdAccountWithLatestActivity[]
> {
  const [{ data: accounts, error: accountsError }, { data: activities, error: activitiesError }] =
    await Promise.all([
      supabase
        .from('bd_accounts')
        .select('*, practice_area:practice_areas(*)')
        .order('created_at', { ascending: false }),
      supabase
        .from('bd_activities')
        .select('*')
        .order('activity_date', { ascending: false }),
    ])

  if (accountsError) throw accountsError
  if (activitiesError) throw activitiesError

  const latestByAccount = new Map<string, (typeof activities)[number]>()
  for (const activity of activities ?? []) {
    if (!latestByAccount.has(activity.account_id)) {
      latestByAccount.set(activity.account_id, activity)
    }
  }

  return (accounts ?? []).map(account => ({
    ...account,
    latest_activity: latestByAccount.get(account.id) ?? null,
  }))
}

export interface AccountFormPayload {
  company_name: string
  contact_name: string | null
  contact_title: string | null
  practice_area_id: string | null
  status: AccountStatus
  source: AccountSource
  notes: string | null
}

export async function createAccount(payload: AccountFormPayload) {
  const { data, error } = await supabase
    .from('bd_accounts')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateAccount(id: string, payload: Partial<AccountFormPayload>) {
  const { data, error } = await supabase
    .from('bd_accounts')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export interface ActivityFormPayload {
  account_id: string
  channel: ActivityChannel
  activity_date: string
  summary: string | null
  next_follow_up_date: string | null
}

export async function logActivity(payload: ActivityFormPayload) {
  const { data, error } = await supabase
    .from('bd_activities')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchResearchTopics(): Promise<ResearchTopic[]> {
  const { data, error } = await supabase
    .from('research_topics')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createResearchTopic(topic: string): Promise<ResearchTopic> {
  const { data, error } = await supabase
    .from('research_topics')
    .insert({ topic })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteResearchTopic(id: string) {
  const { error } = await supabase.from('research_topics').delete().eq('id', id)
  if (error) throw error
}

export async function fetchRecommendedOpportunities(): Promise<RecommendedOpportunity[]> {
  const { data, error } = await supabase
    .from('recommended_opportunities')
    .select('*')
    .order('discovered_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function updateOpportunityStatus(
  id: string,
  status: RecommendedOpportunity['status']
) {
  const { error } = await supabase
    .from('recommended_opportunities')
    .update({ status })
    .eq('id', id)
  if (error) throw error
}

// Promotes a recommended opportunity into the main BD pipeline as a new account.
export async function promoteOpportunityToAccount(opportunity: RecommendedOpportunity) {
  await createAccount({
    company_name: opportunity.company_name,
    contact_name: null,
    contact_title: null,
    practice_area_id: opportunity.practice_area_id,
    status: 'not_contacted',
    source: 'recommended',
    notes: opportunity.reasoning
      ? `${opportunity.reasoning}${opportunity.source_url ? `\n\nSource: ${opportunity.source_url}` : ''}`
      : opportunity.source_url,
  })
  await updateOpportunityStatus(opportunity.id, 'added')
}
