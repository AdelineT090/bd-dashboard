import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'

interface Candidate {
  company_name: string
  reasoning: string
  source_url: string | null
}

function extractJsonArray(text: string): Candidate[] {
  const match = text.match(/\[[\s\S]*\]/)
  if (!match) return []
  try {
    const parsed = JSON.parse(match[0])
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is Candidate => typeof item?.company_name === 'string')
      .map(item => ({
        company_name: item.company_name,
        reasoning: typeof item.reasoning === 'string' ? item.reasoning : '',
        source_url: typeof item.source_url === 'string' ? item.source_url : null,
      }))
  } catch {
    return []
  }
}

export async function POST(request: Request) {
  const { topic_id, topic, practice_area_id } = await request.json()

  if (!topic || typeof topic !== 'string') {
    return NextResponse.json({ error: 'topic is required' }, { status: 400 })
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY is not configured on the server' },
      { status: 500 }
    )
  }

  const supabase = createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-5',
    max_tokens: 2048,
    tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }],
    messages: [
      {
        role: 'user',
        content: `Search the web for recent news (last few months) about companies connected to the topic "${topic}" that could be realistic business-development / sales outreach opportunities. Prioritize companies with a concrete, recent trigger (funding, expansion, leadership change, new initiative, regulatory shift, etc.) rather than generic mentions.

After researching, respond with ONLY a JSON array (no prose, no markdown fences) of up to 8 objects shaped like:
{"company_name": string, "reasoning": string (1-2 sentences citing the specific news trigger), "source_url": string}`,
      },
    ],
  })

  const text = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map(block => block.text)
    .join('\n')

  const candidates = extractJsonArray(text)

  if (candidates.length === 0) {
    return NextResponse.json({ inserted: 0, candidates: [] })
  }

  const rows = candidates.map(c => ({
    company_name: c.company_name,
    reasoning: c.reasoning || null,
    source_url: c.source_url,
    practice_area_id: practice_area_id ?? null,
    topic_id: topic_id ?? null,
    status: 'new' as const,
  }))

  const { data, error } = await supabase
    .from('recommended_opportunities')
    .insert(rows)
    .select()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ inserted: data?.length ?? 0, candidates: data })
}
