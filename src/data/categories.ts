export const categories = [
  { id: 'color', name: 'Color Theory', accent: '#BBD477', level: 'MEDIUM', description: 'Contrast, harmony, and colors that play tricks on your eyes.', icon: 'color' },
  { id: 'design', name: 'Design Principles', accent: '#9FBF68', level: 'EASY', description: 'Hierarchy, balance, and the rules behind a good composition.', icon: 'design' },
  { id: 'psychology', name: 'UX Psychology', accent: '#F4F2E9', level: 'HARD', description: 'Cognitive biases, mental models, and why people click.', icon: 'psychology' },
  { id: 'ux', name: 'UX Design', accent: '#BBD477', level: 'MEDIUM', description: 'Heuristics, user flows, and the fine art of making things obvious.', icon: 'ux' },
  { id: 'ui', name: 'UI Design', accent: '#D6E4A8', level: 'MEDIUM', description: 'Type, grids, component states, and the details that make the difference.', icon: 'ui' },
  { id: 'motion', name: 'Animation & Motion', accent: '#AACA6B', level: 'HARD', description: 'Easing, timing, and what makes pixels feel alive.', icon: 'motion' },
  { id: 'chaos', name: 'Chaos Mode', accent: '#BBD477', level: 'BRUTAL', description: 'Every category. The nastiest traps. Bring what’s left of your confidence.', icon: 'chaos' },
] as const

export type Category = typeof categories[number]
export type CategoryId = Category['id']
export const categoryById = (id: CategoryId) => categories.find(category => category.id === id)!
