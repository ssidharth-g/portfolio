/**
 * Turns a path from the data file (relative to public/) into a URL that
 * respects Vite's base setting.
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`
}
