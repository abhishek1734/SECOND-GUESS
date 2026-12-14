export const designations = [
  'Product Designer', 'UX Designer', 'UI Designer', 'UX/UI Designer', 'UX Researcher',
  'Visual Designer', 'Graphic Designer', 'Motion Designer', 'Design Lead', 'Developer',
  'Design Student', 'Other',
] as const

export const displayNameLimit = 32

export interface PlayerProfile {
  name: string
  designation: string
}

export function readPlayerProfile(value: unknown): PlayerProfile | null {
  if (typeof value !== 'object' || value === null) return null
  const { name, designation } = value as Record<string, unknown>
  if (typeof name !== 'string' || typeof designation !== 'string') return null
  const normalized = name.trim().replace(/\s+/gu, ' ')
  if (!normalized || normalized.length > displayNameLimit || /[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(normalized)) return null
  if (designation && !designations.some(option => option === designation)) return null
  return { name: normalized, designation }
}
