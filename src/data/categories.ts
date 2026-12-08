export const categories = [
  { id: 'color', name: 'Color Theory', accent: '#FF9A73', level: 'MEDIUM', description: 'Contrast, harmony, and colors that play tricks on your eyes.', icon: 'color' },
  { id: 'design', name: 'Design Principles', accent: '#A5BE71', level: 'EASY', description: 'Hierarchy, balance, and the rules behind a good composition.', icon: 'design' },
  { id: 'psychology', name: 'UX Psychology', accent: '#C2A8FF', level: 'HARD', description: 'Cognitive biases, mental models, and why people click.', icon: 'psychology' },
  { id: 'ux', name: 'UX Design', accent: '#76D0CB', level: 'MEDIUM', description: 'Heuristics, user flows, and the fine art of making things obvious.', icon: 'ux' },
  { id: 'ui', name: 'UI Design', accent: '#91B7FF', level: 'MEDIUM', description: 'Type, grids, component states, and the details that make the difference.', icon: 'ui' },
  { id: 'motion', name: 'Animation & Motion', accent: '#F3A1CB', level: 'HARD', description: 'Easing, timing, and what makes pixels feel alive.', icon: 'motion' },
  { id: 'chaos', name: 'Chaos Mode', accent: '#F6DF33', level: 'BRUTAL', description: 'Every category. The nastiest traps. Bring what’s left of your confidence.', icon: 'chaos' },
] as const

export type Category = typeof categories[number]
export type CategoryId = Category['id']
export const categoryById = (id: CategoryId) => categories.find(category => category.id === id)!
