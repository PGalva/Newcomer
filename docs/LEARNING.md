# Newcomer · guia de estudo do front

Uma seção por fase. Leia a seção, abra os arquivos citados e tente responder a pergunta do fim antes de seguir.

---

## Fase 0 · Setup

- `index.html` tem a `<div id="root">` vazia.
- `src/main.tsx` desenha o `<App />` dentro dela (`createRoot(...).render(...)`).
- `src/App.tsx` é o primeiro componente: **uma função que retorna JSX**.
- `npm run dev` não checa tipos (é rápido de propósito). Quem checa é o `npm run build` (`tsc -b`).

---

## Fase 1 · Tokens + Tailwind

**Ideia central:** o design system do Figma vira CSS em um lugar só (`src/index.css`), e o Tailwind transforma isso em classes.

```
Figma variable        CSS var (:root)        Tailwind (@theme)        Uso no JSX
color/bg/page   ->    --nc-bg-page     ->    --color-page       ->    className="bg-page"
color/text/primary -> --nc-text        ->    --color-ink        ->    className="text-ink"
Newcomer/Heading L ->        (@utility text-heading-l)           ->    className="text-heading-l"
```

Arquivos para ler, nesta ordem:

1. `vite.config.ts`: o plugin `tailwindcss()` e o alias `@` → `src/`.
2. `src/index.css`: as 3 camadas (tokens, `@theme inline`, `@utility`).
3. `src/lib/utils.ts`: o `cn()`, que junta classes e resolve conflitos.
4. `src/components/Logo.tsx`: o primeiro componente "de verdade".
   - `cva()` descreve as **variantes do Figma** (Default / Large / Splash).
   - `size` é uma **prop**. É assim que o pai configura o filho: `<Logo size="large" />`.
   - `VariantProps<typeof logoVariants>` faz o TypeScript saber que `size` só aceita esses 3 valores.

Por que `text-ink` e não `text-text`? Porque `text-` já é o prefixo do Tailwind para cor de texto. Os nomes do Figma ficam nas variáveis `--nc-*`, e os do Tailwind são escolhidos para ler bem no JSX.

Classes que existem por causa dos tokens: `bg-page bg-surface bg-subtle bg-dark-card bg-nav bg-orange`, `text-ink text-ink-secondary text-ink-muted text-accent text-link`, `bg-lavender text-lavender-ink` (e pink, peach, mint, violet), `border-line`, `rounded-tile rounded-card rounded-sheet`, `shadow-nav shadow-float shadow-action`, `bg-grad-action bg-grad-splash`..., e os textos `text-display text-heading-xl ... text-eyebrow text-tag` + `accent`.

**Perguntas da Fase 1**

1. Em `<Logo size="splash" />`, quem decide que as barras ficam laranja e roxa: o `cva` ou o `if` dentro do componente? Por que essa parte não ficou no `cva`?
2. O que acontece com o app inteiro se você mudar `--nc-bg-page` para `#ffffff` no `index.css`?
3. Tente `<Logo size="gigante" />` no `App.tsx`. Onde aparece o erro: no navegador ou no editor? Por quê?
