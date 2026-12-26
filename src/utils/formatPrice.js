/** Formats a number with the restaurant's currency symbol. Returns '' when there is no price. */
export function formatPrice(amount, currencySymbol = '') {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return ''
  const locale = currencySymbol === '₹' ? 'en-IN' : 'en-US'
  const digits = Number.isInteger(amount) ? 0 : 2
  const number = new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount)
  // Letter codes such as "AED" or "Rs." need a space; symbols do not.
  return /[a-z.]$/i.test(currencySymbol) ? `${currencySymbol} ${number}` : currencySymbol + number
}
