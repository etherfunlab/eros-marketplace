import type { Accent } from '~~/shared/listing'

/** The gradient behind a cover, by the listing's accent. */
export const ACCENT_GRADIENT: Record<Accent, string> = {
  pink: 'from-brand-primary to-brand-secondary',
  cyan: 'from-brand-accent to-brand-secondary',
  violet: 'from-brand-secondary to-brand-primary',
}
