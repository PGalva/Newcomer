# Newcomer · front-end study guide

One section per phase. Read the section, open the files it mentions, and try to answer the questions at the end before moving on. Architecture decisions (the *why*) live in [`docs/adr/`](adr/README.md).

---

## Phase 0 · Setup

- `index.html` has an empty `<div id="root">`.
- `src/main.tsx` renders `<App />` into it (`createRoot(...).render(...)`).
- `src/App.tsx` is the first component: **a function that returns JSX**.
- `npm run dev` does not type-check (it's fast on purpose). `npm run build` (`tsc -b`) does.

---

## Phase 1 · Tokens + Tailwind

**Core idea:** the Figma design system becomes CSS in one place (`src/index.css`), and Tailwind turns it into classes.

```
Figma variable          CSS var (:root)       Tailwind (@theme)      JSX
color/bg/page      ->   --nc-bg-page     ->   --color-page      ->   className="bg-page"
color/text/primary ->   --nc-text        ->   --color-ink       ->   className="text-ink"
Newcomer/Heading L ->          (@utility text-heading-l)          ->   className="text-heading-l"
```

Read in this order:

1. `vite.config.ts`: the `tailwindcss()` plugin and the `@` → `src/` alias.
2. `src/index.css`: the 3 layers (tokens, `@theme inline`, `@utility`).
3. `src/lib/utils.ts`: `cn()`, which merges classes and resolves conflicts.
4. `src/components/Logo.tsx`: the first real component.
   - `cva()` describes the **Figma variants** (Default / Large / Splash).
   - `size` is a **prop**: how a parent configures a child, `<Logo size="large" />`.
   - `VariantProps<typeof logoVariants>` makes TypeScript accept only those 3 values.

Why `text-ink` and not `text-text`? See [ADR 0003](adr/0003-semantic-token-naming.md).

**Phase 1 questions**

1. In `<Logo size="splash" />`, who decides the bar colors: `cva` or the `if` inside the component? Why isn't that part in `cva`?
2. What happens to the whole app if you change `--nc-bg-page` to `#ffffff`?
3. Try `<Logo size="huge" />`. Where does the error show up: browser or editor? Why?

---

## Phase 2a · Core components + Storybook

**Core idea:** each Figma component becomes one `.tsx` file with the same variants, plus a `.stories.tsx` file that renders every variant in Storybook.

### New React concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Props + defaults** | `Chip.tsx` | `function Chip({ tone = 'neutral' })` – the parent passes values; defaults fill the gaps. |
| **`children`** | `Button.tsx` | Whatever you put between `<Button>…</Button>` arrives as `props.children`. The label is not a prop, it's content. |
| **Spreading native props** | `Button.tsx` (`...props`) | `ComponentProps<'button'>` gives our Button every native attribute (`onClick`, `disabled`, `type`) for free. |
| **Polymorphism with `asChild`** | `Button.tsx` | `<Button asChild><Link to="/login" /></Button>` keeps the button style but renders a link. Uses Radix `Slot`. |
| **Composition** | `PillField.tsx` | Field is built *from* FieldLabel, exactly like in Figma. |
| **Controlled vs uncontrolled** | `UnderlineTabs.tsx` | Tabs can manage their own active tab (`defaultValue`) or let the parent own it (`value` + `onValueChange`). |
| **Router-aware components** | `BottomNav.tsx` | `NavLink` knows which route is active, so the nav doesn't need an `active` prop. |
| **Accessibility as API** | `IconButton.tsx` | `aria-label` is a **required** prop: TypeScript won't let you ship an icon button screen readers can't read. |

### Commands in this phase and why

| Command | Why |
|---|---|
| `npm run storybook` | Starts the catalog on `localhost:6006`. Second dev server, separate from the app (`5173`). |
| `npm run build-storybook` | Builds the catalog as a static site (`storybook-static/`) you can host and link from the portfolio. |
| `npm run build` | Type-checks + builds the app. Run it before every commit. |

**Phase 2a questions**

1. Why does `Button` take its label as `children` instead of a `label` prop, while Figma calls it "Label"?
2. `BottomNav` has no `active` prop, but Figma has `Active = Home | Hub | Chat | Profile`. Where does that information come from in code?
3. Open the **Accessibility** tab in Storybook on `Chip / All tones`. Does any tone fail contrast? What would you change: the token or the component?

---

## Phase 2b · Pattern and card components

**Core idea:** bigger components are **compositions** of the 2a ones (QuestionCard = Avatar + Chip + Button), and they **don't own state**: the screen does ([ADR 0009](adr/0009-stateless-pattern-components.md)).

### New React concepts in this phase

| Concept | Where to see it | One-line explanation |
|---|---|---|
| **Lifting state up** | `StepRow.stories.tsx › Checklist` | The list's parent holds `done`; each row gets `state` + `onToggle`. The ProgressCard can read the same state. |
| **Derived values** | `ProgressCard.tsx`, `EventRow.tsx` | If you can compute it from props, compute it in render. Never `useState` for a ratio or a count. |
| **Updating object state immutably** | `setDone(prev => ({ ...prev, [id]: !prev[id] }))` | React only re-renders when it gets a *new* object; mutating `prev[id]` would be ignored. |
| **Discriminated unions** | `QuestionCard.tsx` | `variant: 'answer' \| 'scam' \| 'meetup'` decides which props are required; inside `if (props.variant === 'scam')` TS knows `flaggedBy` exists. |
| **Private sub-components** | `TopAnswer`, `ScamWarning` | Small functions in the same file make a big component readable without growing the public API. |
| **Lists and `key`** | every `.map()` | `key` tells React which item is which between renders. Use a stable id, never the array index when items can move. |
| **SVG in React** | `ProgressCard.tsx` | SVG attributes are camelCase in JSX (`strokeWidth`, `strokeDasharray`), and can be computed from props. |
| **Semantic roles** | StepRow (`checkbox`), ProgressCard (`progressbar`) | A `<button>` can announce itself as a checkbox with `role` + `aria-checked`. |

### Why Tailwind classes can't be built at runtime

`tints.ts` writes `'bg-mint text-mint-ink'` in full instead of `` `bg-${tint}` ``. Tailwind scans the source **text** at build time and generates only the classes it finds; a string assembled at runtime never appears in the source, so its CSS would not exist.

**Phase 2b questions**

1. In the Checklist story, what would break if each StepRow kept its own `useState` for "done"?
2. Why is `going + (joined ? 1 : 0)` computed in EventRow instead of the parent passing an already-updated number? Which option is better when there's a back end?
3. Try `<QuestionCard variant="scam" tags={[...]} />` without `flaggedBy`. Read the TypeScript error: what is it telling you?
