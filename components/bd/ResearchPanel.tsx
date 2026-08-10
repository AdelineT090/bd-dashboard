'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  createResearchTopic,
  deleteResearchTopic,
  fetchPracticeAreas,
  fetchRecommendedOpportunities,
  fetchResearchTopics,
  promoteOpportunityToAccount,
  updateOpportunityStatus,
} from '@/lib/bd'
import type { PracticeArea, RecommendedOpportunity, ResearchTopic } from '@/types/bd'

export default function ResearchPanel() {
  const [topics, setTopics] = useState<ResearchTopic[]>([])
  const [practiceAreas, setPracticeAreas] = useState<PracticeArea[]>([])
  const [opportunities, setOpportunities] = useState<RecommendedOpportunity[]>([])
  const [loading, setLoading] = useState(true)

  const [newTopic, setNewTopic] = useState('')
  const [researchingTopicId, setResearchingTopicId] = useState<string | null>(null)
  const [researchPracticeAreaId, setResearchPracticeAreaId] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    const [topicsData, areasData, opportunitiesData] = await Promise.all([
      fetchResearchTopics(),
      fetchPracticeAreas(),
      fetchRecommendedOpportunities(),
    ])
    setTopics(topicsData)
    setPracticeAreas(areasData)
    setOpportunities(opportunitiesData)
    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function handleAddTopic() {
    if (!newTopic.trim()) return
    const topic = await createResearchTopic(newTopic.trim())
    setTopics(prev => [topic, ...prev])
    setNewTopic('')
  }

  async function handleDeleteTopic(id: string) {
    await deleteResearchTopic(id)
    setTopics(prev => prev.filter(t => t.id !== id))
  }

  async function handleResearch(topic: ResearchTopic) {
    setErrorMsg('')
    setResearchingTopicId(topic.id)
    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic_id: topic.id,
          topic: topic.topic,
          practice_area_id: researchPracticeAreaId || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Research failed')
      await refresh()
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setResearchingTopicId(null)
    }
  }

  async function handleDismiss(opportunity: RecommendedOpportunity) {
    await updateOpportunityStatus(opportunity.id, 'dismissed')
    setOpportunities(prev => prev.filter(o => o.id !== opportunity.id))
  }

  async function handleAddToPipeline(opportunity: RecommendedOpportunity) {
    await promoteOpportunityToAccount(opportunity)
    setOpportunities(prev => prev.filter(o => o.id !== opportunity.id))
  }

  const activeOpportunities = opportunities.filter(o => o.status === 'new')

  return (
    <div>
      <section className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <h3 className="mb-4 text-lg font-semibold">Topics</h3>
        <p className="mb-4 text-sm text-zinc-500">
          Add topics you want to do business around (e.g. an industry, a technology, a market
          trend). &ldquo;Find opportunities&rdquo; searches recent news for companies matching that topic.
        </p>

        <div className="mb-4 flex flex-wrap gap-2">
          <input
            value={newTopic}
            onChange={e => setNewTopic(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddTopic()}
            placeholder="e.g. AI infrastructure investment in Southeast Asia"
            className="min-w-[280px] flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
          />
          <select
            value={researchPracticeAreaId}
            onChange={e => setResearchPracticeAreaId(e.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white focus:border-zinc-500 focus:outline-none"
          >
            <option value="">No practice area tag</option>
            {practiceAreas.map(area => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleAddTopic}
            disabled={!newTopic.trim()}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-zinc-200 disabled:opacity-50"
          >
            + Add topic
          </button>
        </div>

        {errorMsg && (
          <p className="mb-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {errorMsg}
          </p>
        )}

        {loading ? (
          <div className="flex h-20 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-zinc-700 border-t-white" />
          </div>
        ) : topics.length === 0 ? (
          <p className="text-sm text-zinc-600">No topics yet — add one above.</p>
        ) : (
          <ul className="space-y-2">
            {topics.map(topic => (
              <li
                key={topic.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5"
              >
                <span className="text-sm text-zinc-200">{topic.topic}</span>
                <div className="flex shrink-0 items-center gap-3">
                  <button
                    onClick={() => handleResearch(topic)}
                    disabled={researchingTopicId !== null}
                    className="rounded-lg border border-zinc-700 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50"
                  >
                    {researchingTopicId === topic.id ? 'Researching…' : 'Find opportunities'}
                  </button>
                  <button
                    onClick={() => handleDeleteTopic(topic.id)}
                    className="text-xs text-zinc-600 hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-4 text-lg font-semibold">Candidate opportunities</h3>
        {activeOpportunities.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 py-16 text-center text-zinc-500">
            No candidates yet — run &ldquo;Find opportunities&rdquo; on a topic above.
          </div>
        ) : (
          <div className="space-y-3">
            {activeOpportunities.map(opp => (
              <div
                key={opp.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-white">{opp.company_name}</p>
                    {opp.reasoning && (
                      <p className="mt-1 text-sm text-zinc-400">{opp.reasoning}</p>
                    )}
                    {opp.source_url && (
                      <a
                        href={opp.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block truncate text-xs text-zinc-500 hover:text-zinc-300"
                      >
                        {opp.source_url}
                      </a>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => handleAddToPipeline(opp)}
                      className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200"
                    >
                      Add to pipeline
                    </button>
                    <button
                      onClick={() => handleDismiss(opp)}
                      className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-800"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
