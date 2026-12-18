import { createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import postgres from 'postgres'
import type { CategoryId } from '../src/data/categories'
import { readPlayerProfile } from '../src/data/playerProfile.js'
import type { BoardStanding } from '../src/lib/scoreboard'

type ScoreRequest = IncomingMessage & { body?: unknown }
const categories = {
  color: true, design: true, psychology: true, ux: true, ui: true, motion: true, chaos: true,
} satisfies Record<CategoryId, true>
const connection = process.env.DATABASE_URL || process.env.POSTGRES_URL
const sql = connection ? postgres(connection, { max: 2, idle_timeout: 15, connect_timeout: 5, prepare: false }) : undefined
let schemaReady: Promise<void> | undefined

function prepareSchema(db: NonNullable<typeof sql>) {
  schemaReady ??= db.begin(async tx => {
    // Serialize initialization across cold starts.
    await tx`SELECT pg_advisory_xact_lock(634951207::bigint)`
    await tx`
      CREATE TABLE IF NOT EXISTS second_guess_scores_v2 (
        category text NOT NULL,
        player_key text NOT NULL,
        score integer NOT NULL CHECK (score > 0),
        correct integer NOT NULL CHECK (correct > 0),
        scored_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (category, player_key)
      )
    `
    await tx`
      CREATE INDEX IF NOT EXISTS second_guess_scores_v2_order
        ON second_guess_scores_v2 (category, score DESC, scored_at, player_key)
    `
    await tx`
      CREATE TABLE IF NOT EXISTS second_guess_presence (
        player_key text PRIMARY KEY,
        last_seen timestamptz NOT NULL DEFAULT now()
      )
    `
    await tx`
      CREATE INDEX IF NOT EXISTS second_guess_presence_last_seen ON second_guess_presence (last_seen)
    `
    await tx`
      CREATE TABLE IF NOT EXISTS second_guess_profiles (
        player_key text PRIMARY KEY,
        display_name text NOT NULL,
        designation text NOT NULL DEFAULT ''
      )
    `
    await tx`ALTER TABLE second_guess_profiles ADD COLUMN IF NOT EXISTS linkedin text`
  }).then(() => undefined).catch((error: unknown) => {
    schemaReady = undefined
    throw error
  })
  return schemaReady
}

function json(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

function points(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2147483647
}

async function requestBody(req: ScoreRequest) {
  if (req.body !== null && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string') return JSON.parse(req.body) as unknown
  let raw = ''
  for await (const chunk of req) {
    raw += chunk.toString()
    if (raw.length > 1024) return null
  }
  return JSON.parse(raw) as unknown
}

async function countPlayers(db: NonNullable<typeof sql>, playerKey: string, heartbeat: boolean) {
  if (heartbeat) {
    await db`
      INSERT INTO second_guess_presence (player_key) VALUES (${playerKey})
      ON CONFLICT (player_key) DO UPDATE SET last_seen = now()
    `
    await db`DELETE FROM second_guess_presence WHERE last_seen <= now() - interval '1 day'`
  }
  const [presence] = await db<[{ livePlayers: number }]>`
    SELECT count(*)::int AS "livePlayers"
    FROM second_guess_presence
    WHERE last_seen > now() - interval '45 seconds'
  `
  return presence
}

export default async function handler(req: ScoreRequest, res: ServerResponse) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    json(res, 405, { error: 'method' })
    return
  }
  if (!sql) { json(res, 503, { error: 'unconfigured' }); return }

  const authorization = req.headers.authorization ?? ''
  const token = authorization.match(/^Bearer ([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i)?.[1]
  if (!token) { json(res, 401, { error: 'identity' }); return }

  const url = new URL(req.url ?? '/', 'http://localhost')
  const playerKey = createHash('sha256').update(token.toLowerCase()).digest('hex')
  if (url.searchParams.get('presence') === '1') {
    try {
      await prepareSchema(sql)
      json(res, 200, await countPlayers(sql, playerKey, req.method === 'POST'))
    } catch {
      json(res, 503, { error: 'unavailable' })
    }
    return
  }
  const session = req.headers['x-player-session']
  let identity = playerKey
  if (session !== undefined) {
    const authUrl = process.env.VITE_SUPABASE_URL
    const apiKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
    if (typeof session !== 'string' || !authUrl || !apiKey) { json(res, 401, { error: 'account' }); return }
    try {
      const check = await fetch(new URL('/auth/v1/user', authUrl), {
        headers: { apikey: apiKey, Authorization: `Bearer ${session}` },
      })
      if (!check.ok) { json(res, 401, { error: 'account' }); return }
      const account = await check.json()
      if (!account.id || !account.email_confirmed_at || !account.identities?.some(
        (item: { provider: string }) => item.provider === 'google' || item.provider === 'email'
      )) { json(res, 403, { error: 'verification required' }); return }
      identity = createHash('sha256').update(`account:${authUrl}:${account.id}`).digest('hex')
    } catch { json(res, 503, { error: 'account unavailable' }); return }
  }
  if (url.searchParams.has('linkedin')) {
    if (!session) { json(res, 403, { error: 'verification required' }); return }
    try {
      await prepareSchema(sql)
      if (req.method === 'GET') {
        const [profile] = await sql`SELECT linkedin FROM second_guess_profiles WHERE player_key = ${identity}`
        json(res, 200, { linkedin: profile?.linkedin ?? '' }); return
      }
      const body = await requestBody(req).catch(() => null)
      const link = body && typeof body === 'object' && 'linkedin' in body ? body.linkedin : null
      if (typeof link !== 'string' || (link && !/^https:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_%~-]{1,150}\/?$/.test(link))) {
        json(res, 400, { error: 'Enter a LinkedIn profile URL.' }); return
      }
      const updated = await sql`UPDATE second_guess_profiles SET linkedin = ${link || null} WHERE player_key = ${identity} RETURNING player_key`
      json(res, updated.length ? 200 : 409, updated.length ? { saved: true } : { error: 'Save your display name first.' })
    } catch { json(res, 503, { error: 'unavailable' }) }
    return
  }
  if (url.searchParams.get('profile') === '1') {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      json(res, 405, { error: 'method' })
      return
    }
    const profile = readPlayerProfile(await requestBody(req).catch(() => null))
    if (!profile) { json(res, 400, { error: 'profile' }); return }
    try {
      await prepareSchema(sql)
      await sql`
        INSERT INTO second_guess_profiles (player_key, display_name, designation)
        VALUES (${identity}, ${profile.name}, ${profile.designation})
        ON CONFLICT (player_key) DO UPDATE SET
          display_name = EXCLUDED.display_name,
          designation = EXCLUDED.designation
      `
      json(res, 200, profile)
    } catch {
      json(res, 503, { error: 'unavailable' })
    }
    return
  }

  let category: unknown = url.searchParams.get('category')
  let score: unknown = Number(url.searchParams.get('score') ?? 0)
  let correct: unknown = 0
  if (req.method === 'POST') {
    const body = await requestBody(req).catch(() => null)
    if (!body || typeof body !== 'object') { json(res, 400, { error: 'body' }); return }
    ;({ category, score, correct } = body as Record<string, unknown>)
  }
  if (typeof category !== 'string' || (!Object.hasOwn(categories, category) && !(category === 'all' && req.method === 'GET')) || !points(score)) {
    json(res, 400, { error: 'score or category' })
    return
  }
  if (req.method === 'POST' && (!points(correct) || correct === 0 || score < correct * 100 || score > correct * 375)) {
    json(res, 400, { error: 'score' })
    return
  }

  const playerName = `Player ${identity.slice(0, 6).toUpperCase()}`
  try {
    await prepareSchema(sql)
    if (req.method === 'POST' && typeof correct === 'number') {
      await sql`
        INSERT INTO second_guess_scores_v2 (category, player_key, score, correct)
        VALUES (${category}, ${identity}, ${score}, ${correct})
        ON CONFLICT (category, player_key) DO UPDATE SET
          score = EXCLUDED.score,
          correct = EXCLUDED.correct,
          scored_at = now()
        WHERE EXCLUDED.score > second_guess_scores_v2.score
      `
    }

    const [board] = await sql<[BoardStanding]>`
      WITH standings AS (
        SELECT DISTINCT ON (player_key) player_key, category, score, correct, scored_at
        FROM second_guess_scores_v2
        WHERE (${category} = 'all' OR category = ${category})
        ORDER BY player_key, score DESC, scored_at, category
      ), top_scores AS (
        SELECT * FROM standings
        ORDER BY score DESC, scored_at, player_key
        LIMIT 10
      ),
      ranked AS (
        SELECT RANK() OVER (ORDER BY top.score DESC)::int AS rank,
               COALESCE(profile.display_name, 'Player ' || upper(substr(top.player_key, 1, 6))) AS name,
               NULLIF(profile.designation, '') AS designation,
               profile.linkedin, top.category, top.score, top.correct, top.player_key = ${identity} AS self, top.scored_at, top.player_key
        FROM top_scores AS top
        LEFT JOIN second_guess_profiles AS profile ON profile.player_key = top.player_key
      )
      SELECT
        COALESCE((SELECT jsonb_agg(jsonb_build_object('rank', rank, 'name', name, 'category', category, 'linkedin', linkedin, 'designation', designation, 'score', score, 'correct', correct, 'self', self)
                      ORDER BY score DESC, scored_at, player_key) FROM ranked), '[]'::jsonb) AS leaders,
        CASE WHEN ${score}::int > 0 THEN (
          SELECT count(*)::int + 1 FROM standings
          WHERE player_key <> ${identity} AND score > ${score}
        ) END AS "currentRank",
        CASE WHEN self.player_key IS NOT NULL THEN (
          SELECT count(*)::int + 1 FROM standings AS other
          WHERE other.score > self.score
        ) END AS "playerRank",
        (SELECT count(*)::int FROM standings) AS players,
        COALESCE(profile.display_name, ${playerName}::text) AS "playerName"
      FROM (SELECT 1) AS standing
      LEFT JOIN standings AS self ON self.player_key = ${identity}
      LEFT JOIN second_guess_profiles AS profile ON profile.player_key = ${identity}
    `
    json(res, 200, board)
  } catch {
    json(res, 503, { error: 'unavailable' })
  }
}
