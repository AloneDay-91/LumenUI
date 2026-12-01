export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "unknown"

export type CreditCardValue = {
  number: string
  expiry: string
  cvc: string
  brand: CardBrand
  valid: boolean
}

export type CreditCardFields = Partial<Pick<CreditCardValue, "number" | "expiry" | "cvc">>

export function digitsOnly(input: string): string {
  return input.replace(/\D/g, "")
}

/**
 * Detects major payment card brands from a raw or formatted card number.
 */
export function detectCardBrand(cardNumber: string): CardBrand {
  const digits = digitsOnly(cardNumber)
  if (!digits) return "unknown"
  if (/^4/.test(digits)) return "visa"
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return "mastercard"
  if (/^3[47]/.test(digits)) return "amex"
  if (/^(6011|65|64[4-9])/.test(digits)) return "discover"
  return "unknown"
}

export function passesLuhn(digits: string): boolean {
  if (digits.length < 13 || digits.length > 19) return false
  let sum = 0
  let shouldDouble = false

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i])
    if (shouldDouble) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    shouldDouble = !shouldDouble
  }

  return sum % 10 === 0
}

export function formatCardNumber(raw: string, brand: CardBrand): string {
  const maxLen = brand === "amex" ? 15 : 16
  const digits = digitsOnly(raw).slice(0, maxLen)
  if (brand === "amex") {
    const parts = [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean)
    return parts.join(" ")
  }
  return digits.replace(/(.{4})/g, "$1 ").trim()
}

export function formatExpiry(raw: string): string {
  const digits = digitsOnly(raw).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function isExpiryValid(expiry: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry)
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1
  return year > currentYear || (year === currentYear && month >= currentMonth)
}

export function evaluateCard(number: string, expiry: string, cvc: string): CreditCardValue {
  const brand = detectCardBrand(number)
  const formattedNumber = formatCardNumber(number, brand)
  const formattedExpiry = formatExpiry(expiry)
  const cvcLength = brand === "amex" ? 4 : 3
  const cleanedCvc = digitsOnly(cvc).slice(0, cvcLength)
  const digits = digitsOnly(formattedNumber)
  const expectedLen = brand === "amex" ? 15 : 16
  const luhnValid = digits.length === expectedLen && passesLuhn(digits)
  const valid = luhnValid && isExpiryValid(formattedExpiry) && cleanedCvc.length === cvcLength

  return {
    number: formattedNumber,
    expiry: formattedExpiry,
    cvc: cleanedCvc,
    brand,
    valid,
  }
}
