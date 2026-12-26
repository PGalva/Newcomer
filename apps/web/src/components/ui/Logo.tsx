import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

/*
 * Logo · Figma 233:24 (Variant = Default | Large | Splash)
 *
 * cva() descreve as variantes do Figma em código:
 * cada "variant" do Figma vira uma opção da prop `size`.
 */
const logoVariants = cva('inline-flex items-center text-ink select-none', {
  variants: {
    size: {
      default: 'gap-1.5 text-logo',
      large: 'gap-2 text-[18px] leading-5 font-extrabold tracking-[-0.3px]',
      splash: 'gap-3 text-[40px] leading-[44px] font-bold tracking-[-1.6px]',
    },
  },
  defaultVariants: { size: 'default' },
})

// As cores das 3 barras mudam na variante Splash
const BAR_COLORS = {
  brand: ['#A78BFA', '#6366F1', '#E879F9'],
  splash: ['#7C6CF0', '#4F46E5', '#F59E0B'],
}

type LogoProps = VariantProps<typeof logoVariants> & {
  className?: string
}

export function Logo({ size, className }: LogoProps) {
  const colors = size === 'splash' ? BAR_COLORS.splash : BAR_COLORS.brand

  return (
    <span className={cn(logoVariants({ size }), className)}>
      {/* A marca tem a altura do texto (1em) e cresce junto com ele */}
      <svg viewBox="0 0 14 16" className={size === 'splash' ? 'h-[30px] w-auto' : 'h-[1em] w-auto'} aria-hidden="true">
        <rect x="0" y="7" width="3.5" height="9" rx="1.75" fill={colors[0]} />
        <rect x="5.25" y="3.5" width="3.5" height="12.5" rx="1.75" fill={colors[1]} />
        <rect x="10.5" y="0" width="3.5" height="16" rx="1.75" fill={colors[2]} />
      </svg>
      Newcomer
    </span>
  )
}
