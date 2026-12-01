// The measured index direction, as data. Kept out of the page so the homepage
// and the variant previews render from one definition rather than two copies
// that drift.

export const SERIF = 'var(--font-body)';
export const SANS = 'var(--font-display)';

export const DARK = {
  ground: 'oklch(24% 0.004 80)',
  ink: 'oklch(88% 0.005 80)',
  ink2: 'oklch(78% 0.005 80)',
  mute: 'oklch(62% 0.006 80)',
  rule: 'oklch(33% 0.004 80)',
  accent: 'oklch(72% 0.09 55)',
};

// The chosen direction: light paper, sans body. The palette is the same one
// reading.css uses for the article view.
export const CHOSEN = {
  ground: 'oklch(97.5% 0.006 85)',
  ink: 'oklch(24% 0.008 80)',
  ink2: 'oklch(34% 0.008 80)',
  mute: 'oklch(48% 0.008 80)',
  rule: 'oklch(86% 0.006 80)',
  accent: 'oklch(50% 0.11 45)',
  bodyFont: SANS,
  bodySize: '1.125rem',
  lead: '1.55',
};

// the dark theme keeps the same shape and swaps only the palette
export const CHOSEN_DARK = {
  ground: 'oklch(22% 0.006 80)',
  ink: 'oklch(90% 0.005 80)',
  ink2: 'oklch(79% 0.005 80)',
  mute: 'oklch(64% 0.006 80)',
  rule: 'oklch(31% 0.005 80)',
  accent: 'oklch(72% 0.09 55)',
};

export type IndexVariant = {
  ground: string;
  ink: string;
  ink2: string;
  mute: string;
  rule: string;
  accent: string;
  bodyFont?: string;
  bodySize?: string;
  lead?: string;
  measure?: string;
  saySize?: string;
  rowPad?: string;
  hair?: string;
  labelTop?: string;
  inline?: boolean;
  note?: string;
};

export const VARIANTS: Record<string, IndexVariant> = {
  sans: { ...DARK, bodyFont: SANS, note: 'the page you saw — sans body' },
  serif: { ...DARK, bodyFont: SERIF, note: 'serif body, everything else identical' },
  paper: {
    ground: 'oklch(96% 0.009 85)',
    ink: 'oklch(23% 0.012 75)',
    ink2: 'oklch(33% 0.011 75)',
    mute: 'oklch(50% 0.012 75)',
    rule: 'oklch(85% 0.009 80)',
    accent: 'oklch(45% 0.12 45)',
    bodyFont: SERIF,
    note: 'same page on warm paper',
  },
  narrow: {
    ...DARK,
    bodyFont: SERIF,
    measure: '30rem',
    bodySize: '1.25rem',
    lead: '1.5',
    saySize: 'clamp(1.5rem, 1.6vw + 0.5rem, 1.9rem)',
    rowPad: '1rem',
    inline: true,
    note: '442px like aworkinglibrary, dates under titles',
  },
  wide: {
    ...DARK,
    bodyFont: SERIF,
    measure: '44rem',
    bodySize: '1.125rem',
    lead: '1.55',
    rowPad: '0.7rem',
    inline: true,
    note: '700px like sive and thesephist, denser rows',
  },
  airy: {
    ...DARK,
    bodyFont: SERIF,
    hair: '0px',
    rowPad: '1.1rem',
    saySize: 'clamp(2rem, 3.4vw + 0.4rem, 3rem)',
    labelTop: '5rem',
    note: 'no rules at all, a bigger statement',
  },
  'final-serif': {
    ...CHOSEN,
    bodyFont: SERIF,
    note: 'finalist A — Newsreader',
  },
  'final-sans': {
    ...CHOSEN,
    bodyFont: SANS,
    note: 'finalist B — Hanken Grotesk',
  },
};

// The variant's palette goes on :root; the dark theme re-points the same
// variables so the toggle keeps working instead of being overridden.
export function indexCss(V: IndexVariant): string {
  return `
  :root {
    --hm-measure: ${V.measure ?? '40rem'};
    --hm-body-font: ${V.bodyFont ?? SANS};
    --hm-body-size: ${V.bodySize ?? '1.1875rem'};
    --hm-lead: ${V.lead ?? '1.62'};
    --hm-say-size: ${V.saySize ?? 'clamp(1.7rem, 2.2vw + 0.5rem, 2.4rem)'};
    --hm-row-pad: ${V.rowPad ?? '0.85rem'};
    --hm-hair: ${V.hair ?? '1px'};
    --hm-label-top: ${V.labelTop ?? '4.25rem'};
    --hm-ground: ${V.ground};
    --hm-ink: ${V.ink};
    --hm-ink-2: ${V.ink2};
    --hm-mute: ${V.mute};
    --hm-rule: ${V.rule};
    --hm-accent: ${V.accent};
  }
  /* the theme's [data-theme="dark"] block outranks a plain body selector, so
     these are forced — but they read the variables, so the toggle still works */
  html, body { background: var(--hm-ground) !important; color: var(--hm-ink) !important; }
  body > header { border-bottom-color: var(--hm-rule) !important; }
  body > header .brand, body > header .nav-links a { color: var(--hm-ink) !important; }
  #theme-toggle { color: var(--hm-ink-2) !important; }
  body > footer { border-top-color: var(--hm-rule) !important; }
  body > footer .colophon, body > footer .colophon a { color: var(--hm-mute) !important; }
  body > footer .colophon a { border-bottom-color: var(--hm-rule) !important; }
  ${
    V.ground === CHOSEN.ground
      ? `html[data-theme="dark"] {
    --hm-ground: ${CHOSEN_DARK.ground};
    --hm-ink: ${CHOSEN_DARK.ink};
    --hm-ink-2: ${CHOSEN_DARK.ink2};
    --hm-mute: ${CHOSEN_DARK.mute};
    --hm-rule: ${CHOSEN_DARK.rule};
    --hm-accent: ${CHOSEN_DARK.accent};
  }`
      : ''
  }
`;
}
