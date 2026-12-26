import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/*
 * AlertCard · Figma 235:72 (Tone = Peach | Pink)
 * "Watch out" warning card in warm pastel tones. Never mixed with checklist steps.
 */
const alertVariants = cva('flex flex-col items-start gap-1.5 rounded-[20px] p-4', {
  variants: {
    tone: {
      peach: 'bg-peach',
      pink: 'bg-pink',
    },
  },
  defaultVariants: { tone: 'peach' },
})

// Colors used inside the card per tone (category chip text + body text)
const inner = {
  peach: { category: 'text-peach-ink', body: 'text-peach-body' },
  pink: { category: 'text-pink-ink', body: 'text-pink-body' },
}

type AlertCardProps = VariantProps<typeof alertVariants> & {
  category: string
  title: string
  body: string
  className?: string
}

export function AlertCard({ tone, category, title, body, className }: AlertCardProps) {
  const colors = inner[tone ?? 'peach']
  return (
    <article className={cn(alertVariants({ tone }), className)}>
      <span className={cn('inline-flex h-[22px] items-center rounded-full bg-surface px-2.5 text-tag', colors.category)}>{category}</span>
      <h3 className="text-title text-ink">{title}</h3>
      <p className={cn('text-body-s', colors.body)}>{body}</p>
    </article>
  )
}
