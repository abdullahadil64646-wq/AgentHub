/**
 * Pakistani currency formatter — converts raw numbers to Lakh/Crore display format
 * Examples:
 *   formatPKR(15000000) → "1.5 Crore"
 *   formatPKR(7500000)  → "75 Lakh"
 *   formatPKR(500000)   → "5 Lakh"
 *   formatPKR(50000)    → "50,000"
 */
export function formatPKR(amount: number): string {
  if (!amount || isNaN(amount)) return '—'

  const crore = 10_000_000
  const lakh = 100_000

  if (amount >= crore) {
    const val = amount / crore
    return `${parseFloat(val.toFixed(2))} Crore`
  } else if (amount >= lakh) {
    const val = amount / lakh
    return `${parseFloat(val.toFixed(2))} Lakh`
  } else {
    return `Rs. ${amount.toLocaleString('en-PK')}`
  }
}

/**
 * Parses a PKR shorthand string to a raw number for storage
 * Examples:
 *   parsePKRInput("1.5 Crore") → 15000000
 *   parsePKRInput("75 Lakh")   → 7500000
 */
export function parsePKRInput(input: string): number | null {
  const cleaned = input.toLowerCase().trim()
  const croreMatch = cleaned.match(/^([\d.]+)\s*crore?$/)
  const lakhMatch = cleaned.match(/^([\d.]+)\s*lakh?$/)
  const rawMatch = cleaned.match(/^[\d,]+$/)

  if (croreMatch) return parseFloat(croreMatch[1]) * 10_000_000
  if (lakhMatch) return parseFloat(lakhMatch[1]) * 100_000
  if (rawMatch) return parseFloat(cleaned.replace(/,/g, ''))

  return null
}

/**
 * Returns a live helper string as the user types a price
 * e.g. input "5000000" → "= 50 Lakh"
 */
export function getPriceHint(rawValue: string): string {
  const num = parseFloat(rawValue.replace(/,/g, ''))
  if (isNaN(num) || num === 0) return ''
  return `= ${formatPKR(num)}`
}
