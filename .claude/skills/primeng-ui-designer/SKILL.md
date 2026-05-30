---
name: primeng-ui-designer
description: Design and implement UI for Angular 21 projects using PrimeNG components, PrimeFlex layout utilities, and PrimeIcons. Trigger when building new pages, components, or layouts; when asked to make a UI responsive; when choosing between a custom HTML element and a PrimeNG component; when reviewing or auditing existing templates for design consistency.
license: MIT
metadata:
  author: El Halcón Ecommerce
  version: '1.1'
---

# PrimeNG UI Designer

This skill governs all frontend UI work in this project. The design stack is:
- **PrimeNG 21** — UI components (buttons, inputs, drawers, carousels, skeletons, etc.)
- **PrimeFlex 4** — layout, spacing, grid, and responsive utilities
- **PrimeIcons 7** — icon set (`pi pi-*`)
- **Angular 21 standalone components** — no NgModules

---

## Core Rule

**Before writing any custom HTML structure or CSS, check if PrimeNG and PrimeFlex already solve it.**

Decision order:
1. Is there a PrimeNG component for this? → Use it.
2. Can PrimeFlex classes handle the layout/spacing? → Use them.
3. Is there a PrimeIcon for this? → Use it.
4. Only if none of the above apply → write minimal custom HTML/SCSS and add a comment explaining why.

---

## PrimeNG Components — Usage Guide

### Buttons

```html
<!-- Primary action -->
<p-button label="Ver producto" icon="pi pi-eye" />

<!-- Secondary / ghost -->
<p-button label="Cancelar" [text]="true" severity="secondary" />

<!-- Icon-only (always add aria-label) -->
<p-button icon="pi pi-search" [rounded]="true" aria-label="Buscar" />

<!-- Outlined -->
<p-button label="Ver más" [outlined]="true" severity="primary" />
```

Never use `<button>` with manual classes for actions the user will click. Use `p-button`.

### Inputs

```html
<!-- Text input with PrimeNG directive -->
<input pInputText type="text" [(ngModel)]="query" placeholder="Buscar..." />

<!-- Always pair with a label or aria-label -->
<label for="search">Buscar</label>
<input pInputText id="search" type="text" />
```

### Loading States

Always show `p-skeleton` while data loads. Match the skeleton shape to the final content.

```html
@if (cargando()) {
  <p-skeleton width="100%" height="200px" styleClass="border-round" />
} @else {
  <!-- real content -->
}
```

### Navigation Drawers / Overlays

Use `p-drawer` for mobile side panels. Two-way bind `[(visible)]`.

```html
<p-drawer [(visible)]="drawerVisible" position="left" styleClass="halcon-drawer">
  <!-- content -->
</p-drawer>
```

### Carousels

Use `p-carousel` for horizontal product rows. Set `[numVisible]` and `[numScroll]` per breakpoint via the `responsiveOptions` input.

### Chips / Badges / Tags

Use `p-tag` for labels (ofertas, descuentos, etiquetas). Use `p-badge` for counts.

```html
<p-tag value="Oferta" severity="danger" />
<p-tag [value]="producto.descuento + '% OFF'" severity="success" />
```

### Module Imports

Import only the modules you use. Add them to the component's `imports` array:

```typescript
imports: [ButtonModule, InputTextModule, SkeletonModule, TagModule, CarouselModule]
```

---

## PrimeFlex — Layout & Spacing

### Flexbox

| Goal | Classes |
|---|---|
| Row container | `flex align-items-center` |
| Column container | `flex flex-column` |
| Space between | `flex justify-content-between` |
| Center everything | `flex align-items-center justify-content-center` |
| Gap between children | `gap-2` / `gap-3` / `gap-4` |
| Wrap rows | `flex flex-wrap` |

### Grid

```html
<div class="grid">
  <div class="col-12 md:col-6 lg:col-4">...</div>
  <div class="col-12 md:col-6 lg:col-4">...</div>
</div>
```

Breakpoints: `sm:` (576px+), `md:` (768px+), `lg:` (992px+), `xl:` (1200px+).

### Spacing

PrimeFlex uses a 0.25rem scale. Common values:

| Class | Value |
|---|---|
| `p-1` | 0.25rem |
| `p-2` | 0.5rem |
| `p-3` | 0.75rem |
| `p-4` | 1rem |
| `p-5` | 1.25rem |

Use `px-*`, `py-*`, `pt-*`, `pb-*`, `mx-*`, `my-*`, `mt-*`, `mb-*` for directional spacing.

### Responsive Visibility

```html
<div class="hidden lg:flex">Solo visible en desktop</div>
<div class="flex lg:hidden">Solo visible en mobile/tablet</div>
```

### Typography Utilities

`text-sm`, `text-base`, `text-lg`, `text-xl`, `text-2xl`  
`font-bold`, `font-semibold`, `font-normal`  
`text-center`, `text-left`, `text-right`  
`text-color-secondary`, `line-height-3`

---

## PrimeFlex Layout Rules

When designing or modifying Angular UI, PrimeFlex is the **mandatory** layout system. Custom CSS for layout is only allowed when PrimeFlex provably cannot solve the case.

### Default approach

Before writing any CSS property related to layout, spacing, or responsiveness, check whether it can be expressed with PrimeFlex utility classes:

| Need | PrimeFlex classes |
|---|---|
| Grid | `grid`, `col-12`, `md:col-6`, `lg:col-4` |
| Flex row | `flex`, `align-items-center`, `justify-content-between` |
| Flex column | `flex flex-column` |
| Gap | `gap-2`, `gap-3`, `gap-4` |
| Padding | `p-3`, `px-4`, `py-2`, `pt-3`, `pb-0` |
| Margin | `m-0`, `mt-4`, `mb-2`, `mx-auto` |
| Full width | `w-full` |
| Full height | `h-full` |
| Wrap | `flex-wrap` |
| Center block | `mx-auto` |

### Responsive breakpoints

Always use PrimeFlex responsive prefixes before writing media queries in SCSS:

```html
<!-- Single column on mobile, two on tablet, three on desktop -->
<div class="grid">
  <div class="col-12 md:col-6 lg:col-4">...</div>
</div>

<!-- Hide on mobile, show as flex on desktop -->
<div class="hidden lg:flex">...</div>

<!-- Full width on mobile, auto on desktop -->
<div class="w-full lg:w-auto">...</div>
```

Available prefixes: `sm:` (576px+) · `md:` (768px+) · `lg:` (992px+) · `xl:` (1200px+).

### When custom CSS is allowed for layout

Only write SCSS layout rules for cases PrimeFlex genuinely cannot cover:

- `flex-direction: column-reverse` / `row-reverse` (no PrimeFlex equivalent)
- `grid-template-columns` with `minmax()` or `fr` units (PrimeFlex grid uses fixed 12-col)
- `aspect-ratio` (not in PrimeFlex 4)
- `object-fit` / `object-position` for images
- `position: absolute/sticky/fixed` with `inset` values
- `overflow-x: auto` with hidden scrollbars
- `max-height` with `overflow-y: auto` for scroll containers

**Mandatory:** add a one-line comment explaining why PrimeFlex is insufficient when writing any of the above.

```scss
// flex-direction: row-reverse — PrimeFlex has no responsive row-reverse utility
.gallery-inner {
  @media (min-width: 768px) {
    flex-direction: row;
  }
}
```

### What is never allowed

```scss
// NEVER — PrimeFlex covers all of these
.card {
  display: flex;       // use class="flex"
  gap: 1rem;           // use class="gap-4"
  padding: 0.75rem;    // use class="p-3"
  margin: 0 auto;      // use class="mx-auto"
  width: 100%;         // use class="w-full"
}
```

---

## PrimeIcons — Iconography

Always use `pi pi-*` classes. Never use SVGs inline or other icon libraries.

```html
<!-- Inline icon -->
<i class="pi pi-search"></i>

<!-- In a p-button -->
<p-button icon="pi pi-shopping-cart" label="Agregar" />

<!-- With size modifier -->
<i class="pi pi-star text-2xl"></i>
```

Common icons in this project: `pi-search`, `pi-shopping-cart`, `pi-phone`, `pi-whatsapp`, `pi-angle-right`, `pi-angle-left`, `pi-star`, `pi-star-fill`, `pi-tag`, `pi-filter`, `pi-times`, `pi-bars`, `pi-home`.

---

## SCSS — When and How

### When to Write Custom SCSS

Only write component SCSS when:
- Overriding PrimeNG internal styles (use `:host ::ng-deep` as last resort)
- Applying project-specific CSS variables (`--color-primary`, `--color-secondary`, `--navbar-height`)
- Adding transitions or animations not covered by PrimeFlex
- Setting `aspect-ratio`, `object-fit`, or image-specific styles

### CSS Variables Available

```scss
--color-primary: #f97316;      // orange — brand primary
--color-secondary: #03045e;    // dark blue — brand secondary
--navbar-height: 56px;         // use in padding-top calculations
// Desktop: 68px via media query at lg+
```

### Component SCSS Pattern

```scss
:host {
  display: block;
}

// Only override PrimeNG when necessary:
:host ::ng-deep .p-carousel .p-carousel-indicators {
  // specific override with a comment explaining why
}
```

### What Not to Do

```scss
// BAD — PrimeFlex covers this
.container {
  display: flex;
  gap: 1rem;
  padding: 1rem;
}

// GOOD — use PrimeFlex classes in the template instead
// class="flex gap-4 p-4"
```

---

## Design Tokens — Visual Consistency

| Token | Value | Use |
|---|---|---|
| Primary color | `#f97316` (orange) | CTAs, active states, highlights |
| Secondary color | `#03045e` (dark blue) | Headers, brand elements, footer |
| Background | `#f8f9fa` | Page background |
| Font | Google Sans | Body text, all UI |
| PrimeNG Theme | Aura preset | Do not change without discussion |

For `p-button` severity values: `primary`, `secondary`, `success`, `info`, `warn`, `danger`, `contrast`.

---

## Responsive Design Checklist

Before considering a layout complete:

- [ ] Tested at mobile (< 576px): single column, touch targets ≥ 44px
- [ ] Tested at tablet (768px–991px): 2-column grid where applicable
- [ ] Tested at desktop (992px+): full layout visible
- [ ] No horizontal scroll on any breakpoint
- [ ] Images use `max-width: 100%` or PrimeFlex `w-full`
- [ ] Navbar height accounted for with `pt-[--navbar-height]` or equivalent

---

## Accessibility Baseline

When building with PrimeNG:
- PrimeNG handles ARIA roles for its own components (Dialog, Menu, etc.) — don't duplicate.
- For custom interactive elements, add `role`, `aria-label`, or `aria-describedby` manually.
- Always add `alt` to `<img>` tags. Empty `alt=""` for decorative images.
- All `<p-button icon-only>` must have `aria-label`.
- Use `<label>` with `for` attribute on every input field.
- Keyboard navigation: ensure focus rings are visible (don't `outline: none` without a replacement).

---

## Audit Mode

When asked to **review** an existing template for design consistency, check:

1. Are there `<button>` elements that should be `p-button`?
2. Are there manual `display: flex` styles that should be PrimeFlex classes?
3. Are there `<img>` without `alt`?
4. Are there custom icon elements (SVG, other fonts) that should be `pi pi-*`?
5. Are there hardcoded hex colors outside of CSS variables?
6. Are there non-responsive layouts (fixed `width` in px without breakpoint variants)?

Report findings with the file path and line number. Propose PrimeNG/PrimeFlex replacements before applying.

---

## Before Refactoring

If asked to refactor or redesign an existing component:

1. Describe the proposed change in one paragraph.
2. List which PrimeNG components / PrimeFlex classes you'll introduce.
3. Wait for approval before editing templates or SCSS.

This applies to changes affecting more than one component or touching shared styles.

---

## Final UI Review Checklist

Before finishing any UI task, verify every point. Do not mark the task as complete until all items pass.

- [ ] **PrimeNG components** are used wherever a native HTML element would otherwise be written (buttons, inputs, skeletons, tags, drawers, carousels).
- [ ] **PrimeFlex** is used for all layout (grid, flex), spacing (padding, margin, gap), alignment, width/height utilities, and responsive behavior.
- [ ] **PrimeIcons** (`pi pi-*`) are used for all iconography. No SVGs inline, no other icon fonts.
- [ ] **Custom CSS is minimal and justified.** Every custom SCSS rule that handles layout has a comment explaining why PrimeFlex cannot solve it.
- [ ] **The screen is responsive.** Layout works at mobile (< 576px), tablet (768px–991px), and desktop (992px+) without horizontal scroll.
- [ ] **Accessibility is maintained.** All `<img>` have `alt`, icon-only buttons have `aria-label`, inputs have associated labels, focus rings are visible.
- [ ] **Visual consistency is preserved.** Colors use CSS variables (`--color-primary`, `--color-secondary`), font is Google Sans, PrimeNG theme is Aura — no ad-hoc hex colors or font overrides.
