import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * cn() junta classes do Tailwind e resolve conflitos.
 * cn('px-2 text-sm', isBig && 'text-lg')  ->  'px-2 text-lg'
 * É o mesmo helper que o shadcn/ui usa em todos os componentes.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
