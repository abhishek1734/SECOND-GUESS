export const spring = { type: 'spring', stiffness: 350, damping: 28 } as const
export const enter = [0.22, 1, 0.36, 1] as const
export const exit = [0.4, 0, 1, 1] as const
export const format = (number: number) => number.toLocaleString('en-US')
