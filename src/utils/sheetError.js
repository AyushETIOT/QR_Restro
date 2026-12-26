export const ERROR = {
  MASTER_NOT_CONFIGURED: 'MASTER_NOT_CONFIGURED',
  MASTER_UNAVAILABLE: 'MASTER_UNAVAILABLE',
  INVALID_SLUG: 'INVALID_SLUG',
  NOT_FOUND: 'NOT_FOUND',
  INACTIVE: 'INACTIVE',
  DUPLICATE_SLUG: 'DUPLICATE_SLUG',
  INVALID_SHEET_URL: 'INVALID_SHEET_URL',
  SHEET_UNAVAILABLE: 'SHEET_UNAVAILABLE',
  INVALID_CSV: 'INVALID_CSV',
  OFFLINE: 'OFFLINE',
}

// The registry answered, and the answer is "do not show this menu".
// Previously loaded or cached data must be dropped, not kept as a fallback.
const DEFINITIVE = new Set([
  ERROR.INVALID_SLUG,
  ERROR.NOT_FOUND,
  ERROR.INACTIVE,
  ERROR.DUPLICATE_SLUG,
])

export class SheetError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'SheetError'
    this.code = code
    this.definitive = DEFINITIVE.has(code)
  }
}
