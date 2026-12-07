const WORDS = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion']
const SHORT = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc']

/**
 * Formats the big counter. Below a million it is a plain number with commas;
 * above, a three-decimal number plus the unit word so the digits stay short on phones.
 * @param n - the amount
 * @returns the number text and its unit word ('' when none)
 */
export function formatCount(n: number): { num: string; unit: string } {
  if (n < 1e6) return { num: Math.floor(n).toLocaleString('en-US'), unit: '' }
  const exp = Math.min(Math.floor(Math.log10(n) / 3), WORDS.length + 1)
  const scaled = n / 10 ** (exp * 3)
  return { num: scaled.toFixed(3), unit: WORDS[exp - 2] }
}

/**
 * Compact format for prices and counts: 1,100 / 12K / 1.4M.
 * @param n - the amount
 * @returns a short string
 */
export function formatShort(n: number): string {
  if (n < 1e4) return Math.floor(n).toLocaleString('en-US')
  const exp = Math.min(Math.floor(Math.log10(n) / 3), SHORT.length)
  const scaled = n / 10 ** (exp * 3)
  // keep about three significant digits and drop trailing zeros
  const text =
    scaled >= 100
      ? scaled.toFixed(0)
      : scaled >= 10
        ? scaled.toFixed(1).replace(/\.0$/, '')
        : scaled.toFixed(2).replace(/0$/, '').replace(/\.0$/, '')
  return `${text}${SHORT[exp - 1]}`
}

/**
 * Format for production rates, keeping one decimal for small values: 0.1 / 8.4 / 1.4K.
 * @param n - pizzas per second
 * @returns a short string
 */
export function formatRate(n: number): string {
  if (n < 10) return (Math.round(n * 10) / 10).toString()
  return formatShort(n)
}
