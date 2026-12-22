/**
 * Pastel tints shared by several components (StepRow tiles, DealCard hero,
 * AlertCard). Background and text always travel together so contrast stays
 * >= 4.5:1 (ADR 0003).
 *
 * Tailwind only generates classes it can SEE in the source, so these strings
 * must be written out in full. `bg-${tint}` built at runtime would not work.
 */
export const tintClasses = {
  mint: 'bg-mint text-mint-ink',
  pink: 'bg-pink text-pink-ink',
  peach: 'bg-peach text-peach-ink',
  lavender: 'bg-lavender text-lavender-ink',
  violet: 'bg-violet text-violet-ink',
} as const

export type Tint = keyof typeof tintClasses
