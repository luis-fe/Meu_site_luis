# Design System — Azul · Preto · Branco

Tokens em `src/styles/tokens.css`. Componentes nunca usam hex solto: sempre `var(--token)`.

## Cores
| Token | Valor | Uso |
|---|---|---|
| `--color-primary` | `#1D4ED8` | Ações principais, item ativo do menu, ícones de destaque |
| `--color-primary-hover` | `#1E40AF` | Hover da primária |
| `--color-primary-soft` | `#EFF4FF` | Fundos suaves, tags |
| `--color-sidebar-bg` | `#0B0F19` | Menu lateral, hero, blocos de código |
| `--color-surface` | `#FFFFFF` | Cards, header, modais |
| `--color-bg` | `#F7F8FA` | Fundo da página |
| `--color-text` / `--color-text-muted` | `#111827` / `#4B5565` | Texto principal / secundário |

## Tipografia
Inter (texto) e JetBrains Mono (código). Escala: `--text-xs` 12 · `sm` 14 · `md` 16 · `lg` 18 · `xl` 24 · `2xl` 30.

## Espaçamento, bordas, sombras, movimento
Escala de 4px (`--space-1` … `--space-10`). Raios `sm 6 · md 10 · lg 14`. Sombras `sm · md · lg`.
Durações `fast 120ms · base 200ms`, zeradas com `prefers-reduced-motion`.

## Componentes
| Componente | Variantes / estados | Acessibilidade |
|---|---|---|
| `Button` | primary · secondary · ghost; sm · md · lg; hover, active, disabled | botão nativo, foco visível |
| `Sidebar` | expandido (248px) · recolhido (72px, só ícones com `title`) · gaveta mobile (<768px) | `nav` com `aria-label`; grupo com `aria-expanded`; gaveta fechada fica `inert` |
| `Header` | botão alterna menu | `aria-expanded` + `aria-controls="sidebar"` |
| `Modal` | `<dialog>` nativo | foco preso, Esc fecha, `aria-labelledby/describedby` |
| `Field` | label + dica + obrigatório | liga `id`, `htmlFor` e `aria-describedby` |
| `Toast` | sucesso | `role="status"` + `aria-live="polite"` |
