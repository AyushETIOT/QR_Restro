const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** "The Royal Kitchen" → "the-royal-kitchen" */
export function slugify(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function normalizeSlug(slug) {
  return String(slug ?? '').trim().toLowerCase()
}

export function isValidSlug(slug) {
  return slug.length <= 80 && SLUG_PATTERN.test(slug)
}
