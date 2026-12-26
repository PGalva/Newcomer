import * as TabsPrimitive from '@radix-ui/react-tabs'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/*
 * Tab · Figma 233:161 (State = Active | Inactive)
 *
 * Radix Tabs gives us the behaviour for free: arrow-key navigation,
 * role="tablist"/"tab"/"tabpanel" and aria-selected. We only add the look.
 *
 * Works two ways (a core React pattern):
 *  - uncontrolled: <UnderlineTabs defaultValue="deals">  -> Tabs keep their own state
 *  - controlled:   <UnderlineTabs value={tab} onValueChange={setTab}> -> the parent owns it
 */
type TabItem = { value: string; label: string }

type UnderlineTabsProps = ComponentProps<typeof TabsPrimitive.Root> & {
  items: TabItem[]
  /** Accessible name for the tab list, e.g. "Feed sections" */
  label: string
  /** Extra classes for the tab row, e.g. the divider line screens add under it */
  listClassName?: string
}

export function UnderlineTabs({ items, label, className, listClassName, children, ...props }: UnderlineTabsProps) {
  return (
    <TabsPrimitive.Root className={className} {...props}>
      <TabsPrimitive.List aria-label={label} className={cn('flex gap-6', listClassName)}>
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            className={cn(
              'group relative grid h-11 cursor-pointer items-center text-[15px] leading-[22px] whitespace-nowrap',
              'font-semibold text-ink-secondary data-[state=active]:font-bold data-[state=active]:text-ink',
            )}
          >
            {/* Invisible bold copy reserves the bold width, so tabs don't jump when selected */}
            <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-bold">
              {item.label}
            </span>
            <span className="col-start-1 row-start-1">{item.label}</span>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] rounded-[3px] bg-grad-tab opacity-0 group-data-[state=active]:opacity-100"
            />
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {children}
    </TabsPrimitive.Root>
  )
}

/** Panel shown for one tab value */
export const TabsContent = TabsPrimitive.Content
