import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge resolves conflicts ("px-2 px-4" -> "px-4"), but it only knows
 * Tailwind's built-in names. Our Figma text styles (`text-title`, `text-tag`…)
 * start with `text-`, so by default it thinks they are COLORS and deletes the
 * real color class next to them (`text-on-dark text-title` -> `text-title`).
 * Registering them as font sizes fixes that.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'display',
            'heading-xl',
            'heading-l',
            'heading-m',
            'heading-s',
            'title',
            'logo',
            'body-l',
            'body',
            'body-s',
            'label',
            'label-s',
            'caption',
            'eyebrow',
            'tag',
          ],
        },
      ],
    },
  },
})

/**
 * cn() joins Tailwind classes and resolves conflicts.
 * cn('px-2 text-sm', isBig && 'text-lg')  ->  'px-2 text-lg'
 * Same helper shadcn/ui uses in every component.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
