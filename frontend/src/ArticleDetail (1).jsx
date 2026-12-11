@import 'tailwindcss';

/* ---------------------------------------------------------------------------
 * Brand tokens — TODO(FB): adjust to the exact colours of the Gouhary logo
 * ------------------------------------------------------------------------- */
/* ---------------------------------------------------------------------------
 * BRAND COLOURS — taken from the Gouhary Academy logo
 *
 *   "ink"  = the logo's royal BLUE family  (headings, dark sections, menu, text)
 *            ink-900 #2a2d9c is the exact logo blue, ink-950 #12133f the logo navy
 *   "gold" = now the logo's GREEN family    (buttons, highlights, small labels)
 *            gold-500 #0a9a44 is the exact logo green
 *
 * The names "ink" and "gold" are kept so no other file has to change:
 * edit the hex codes here and the whole website updates.
 * ------------------------------------------------------------------------- */
@theme {
  --color-ink-50: #f4f5fb;
  --color-ink-100: #e6e7f5;
  --color-ink-200: #cbcdea;
  --color-ink-300: #a2a5d2;
  --color-ink-500: #565a94;
  --color-ink-700: #33367f;
  --color-ink-800: #23258a;
  --color-ink-900: #2a2d9c; /* logo blue */
  --color-ink-950: #12133f; /* logo navy */

  --color-gold-100: #e3f6ea;
  --color-gold-200: #bdead0;
  --color-gold-300: #86d8a7;
  --color-gold-400: #2fb867;
  --color-gold-500: #0a9a44; /* logo green */
  --color-gold-600: #08843a;
  --color-gold-700: #066b2f;

  --color-paper: #f8f9fc;

  --font-display: 'Fraunces', ui-serif, Georgia, serif;
  --font-sans: 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;

  /* Fluid type scale */
  --text-hero: clamp(2.25rem, 1.4rem + 4.2vw, 4.5rem);
  --text-hero--line-height: 1.05;
  --text-display: clamp(1.75rem, 1.3rem + 2.2vw, 2.75rem);
  --text-display--line-height: 1.15;
  --text-lead: clamp(1.05rem, 0.98rem + 0.4vw, 1.25rem);
  --text-lead--line-height: 1.6;
}

@layer base {
  html {
    -webkit-text-size-adjust: 100%;
    scroll-behavior: smooth;
  }
  body {
    @apply bg-paper font-sans text-ink-950 antialiased;
    overflow-x: hidden;
  }
  h1,
  h2,
  h3 {
    @apply font-display tracking-tight;
  }
  :focus-visible {
    @apply outline-2 outline-offset-2 outline-gold-500;
  }
}

@utility container-page {
  @apply mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8;
}
@utility btn {
  @apply inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60;
}
@utility btn-primary {
  @apply btn bg-gold-500 text-white hover:bg-gold-600 active:bg-gold-700;
}
@utility btn-dark {
  @apply btn bg-ink-900 text-white hover:bg-ink-950;
}
@utility btn-ghost {
  @apply btn border border-ink-200 bg-white text-ink-900 hover:border-ink-300 hover:bg-ink-50;
}
@utility card {
  @apply rounded-2xl border border-ink-100 bg-white shadow-[0_1px_2px_rgb(15_39_66/0.04),0_8px_24px_-12px_rgb(15_39_66/0.12)];
}
@utility input {
  @apply block w-full rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-base text-ink-900 placeholder:text-ink-300 focus:border-gold-500 focus:ring-4 focus:ring-gold-200 focus:outline-none aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-100;
}
@utility label {
  @apply mb-1.5 block text-sm font-semibold text-ink-800;
}
@utility eyebrow {
  @apply text-xs font-bold tracking-[0.18em] text-gold-600 uppercase;
}
