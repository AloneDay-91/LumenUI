"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  CreditCardIcon,
  LockIcon,
} from "lucide-react"

import { Input } from "@/components/ui/Input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/InputGroup"
import { Label } from "@/components/ui/Label"
import { cn } from "@/lib/utils"

type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "unknown"

type CreditCardValue = {
  number: string
  expiry: string
  cvc: string
  brand: CardBrand
  valid: boolean
}

type CreditCardInputProps = {
  value?: Partial<Pick<CreditCardValue, "number" | "expiry" | "cvc">>
  defaultValue?: Partial<Pick<CreditCardValue, "number" | "expiry" | "cvc">>
  onValueChange?: (value: CreditCardValue) => void
  disabled?: boolean
  className?: string
}

function CardBrandLogo({
  brand,
  className,
}: {
  brand: CardBrand
  className?: string
}) {
  switch (brand) {
    case "visa":
      return (
        <svg
          viewBox="0 0 48 32"
          className={cn("h-5 w-8 shrink-0", className)}
          role="img"
          aria-label="Visa"
        >
          <rect width="48" height="32" rx="4" fill="#1434CB" />
          <path
            d="M20.2 21.4h-2.9l1.8-11h2.9l-1.8 11Zm-4.9-11-2.8 7.5-.3-1.6-1-5.1c-.1-.5-.5-.8-1.1-.8H6.1l-.1.3c1 .2 2 .6 2.7 1l2.4 9.7h3l4.6-11h-3.4Zm16.9 11h2.6l-2.3-11h-2.4c-.6 0-1 .3-1.2.8l-4.2 10.2h3l.6-1.7h3.7l.2 1.7Zm-3.1-3.9 1.5-4.2.9 4.2h-2.4Zm-1.2-4.6.4-2.4c-.8-.3-1.8-.5-2.8-.5-2.9 0-4.9 1.5-4.9 3.7 0 1.6 1.4 2.5 2.5 3 1.1.5 1.5.9 1.5 1.4 0 .7-.9 1.1-1.7 1.1-1.1 0-1.8-.2-2.7-.6l-.4 2.4c.8.3 2 .6 3.2.6 3.1 0 5-1.5 5-3.8 0-1.3-.8-2.3-2.5-3.1-1-.5-1.6-.8-1.6-1.4 0-.5.5-1 1.6-1 .9 0 1.6.2 2.4.6Z"
            fill="#FFFFFF"
          />
        </svg>
      )
    case "mastercard":
      return (
        <svg
          viewBox="0 0 48 32"
          className={cn("h-5 w-8 shrink-0", className)}
          role="img"
          aria-label="Mastercard"
        >
          <rect width="48" height="32" rx="4" fill="#1A1A1A" />
          <circle cx="19" cy="16" r="8.5" fill="#EB001B" />
          <circle cx="29" cy="16" r="8.5" fill="#F79E1B" />
          <path
            d="M24 9.4a8.47 8.47 0 0 0-3.2 6.6 8.47 8.47 0 0 0 3.2 6.6 8.47 8.47 0 0 0 3.2-6.6A8.47 8.47 0 0 0 24 9.4Z"
            fill="#FF5F00"
          />
        </svg>
      )
    case "amex":
      return (
        <svg
          viewBox="0 0 48 32"
          className={cn("h-5 w-8 shrink-0", className)}
          role="img"
          aria-label="American Express"
        >
          <rect width="48" height="32" rx="4" fill="#016FD0" />
          <text
            x="24"
            y="19.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9.5"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
            letterSpacing="0.4"
          >
            AMEX
          </text>
        </svg>
      )
    case "discover":
      return (
        <svg
          viewBox="0 0 48 32"
          className={cn("h-5 w-8 shrink-0", className)}
          role="img"
          aria-label="Discover"
        >
          <rect width="48" height="32" rx="4" fill="#FFFFFF" stroke="#E4E4E7" />
          <path d="M48 18v10a4 4 0 0 1-4 4H26c9-3 16-8 22-14Z" fill="#F47216" />
          <circle cx="29" cy="16" r="4.5" fill="#F47216" />
          <text
            x="14.5"
            y="19"
            textAnchor="middle"
            fill="#18181B"
            fontSize="7"
            fontWeight="700"
            fontFamily="system-ui, sans-serif"
          >
            DISC
          </text>
        </svg>
      )
    default:
      return null
  }
}

function digitsOnly(input: string): string {
  return input.replace(/\D/g, "")
}

/**
 * Detects major payment card brands from a raw or formatted card number.
 */
function detectCardBrand(cardNumber: string): CardBrand {
  const digits = digitsOnly(cardNumber)
  if (!digits) return "unknown"
  if (/^4/.test(digits)) return "visa"
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return "mastercard"
  if (/^3[47]/.test(digits)) return "amex"
  if (/^(6011|65|64[4-9])/.test(digits)) return "discover"
  return "unknown"
}

function passesLuhn(digits: string): boolean {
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

function formatCardNumber(raw: string, brand: CardBrand): string {
  const maxLen = brand === "amex" ? 15 : 16
  const digits = digitsOnly(raw).slice(0, maxLen)
  if (brand === "amex") {
    const parts = [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean)
    return parts.join(" ")
  }
  return digits.replace(/(.{4})/g, "$1 ").trim()
}

function formatExpiry(raw: string): string {
  const digits = digitsOnly(raw).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

function isExpiryValid(expiry: string): boolean {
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

function evaluateCard(number: string, expiry: string, cvc: string): CreditCardValue {
  const brand = detectCardBrand(number)
  const formattedNumber = formatCardNumber(number, brand)
  const formattedExpiry = formatExpiry(expiry)
  const cvcLength = brand === "amex" ? 4 : 3
  const cleanedCvc = digitsOnly(cvc).slice(0, cvcLength)
  const digits = digitsOnly(formattedNumber)
  const expectedLen = brand === "amex" ? 15 : 16
  const luhnValid = digits.length === expectedLen && passesLuhn(digits)
  const valid =
    luhnValid && isExpiryValid(formattedExpiry) && cleanedCvc.length === cvcLength

  return {
    number: formattedNumber,
    expiry: formattedExpiry,
    cvc: cleanedCvc,
    brand,
    valid,
  }
}

/**
 * Payment card input with automatic number formatting, brand logos (Visa, Mastercard,
 * Amex, Discover), MM/YY expiry formatting, CVC handling, and Luhn validation feedback.
 */
function CreditCardInput({
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
}: CreditCardInputProps) {
  const isControlled = value !== undefined
  const [internal, setInternal] = React.useState(() => ({
    number: defaultValue?.number ?? "",
    expiry: defaultValue?.expiry ?? "",
    cvc: defaultValue?.cvc ?? "",
  }))

  const rawNumber = isControlled ? (value.number ?? "") : internal.number
  const rawExpiry = isControlled ? (value.expiry ?? "") : internal.expiry
  const rawCvc = isControlled ? (value.cvc ?? "") : internal.cvc

  const evaluated = React.useMemo(
    () => evaluateCard(rawNumber, rawExpiry, rawCvc),
    [rawNumber, rawExpiry, rawCvc]
  )

  const digits = digitsOnly(evaluated.number)
  const expectedLen = evaluated.brand === "amex" ? 15 : 16
  const numberComplete = digits.length === expectedLen
  const luhnOk = numberComplete && passesLuhn(digits)
  const luhnInvalid = numberComplete && !luhnOk
  const expiryComplete = evaluated.expiry.length === 5
  const expiryInvalid = expiryComplete && !isExpiryValid(evaluated.expiry)

  const numberId = React.useId()
  const expiryId = React.useId()
  const cvcId = React.useId()

  const emitChange = (nextRaw: { number: string; expiry: string; cvc: string }) => {
    const nextEval = evaluateCard(nextRaw.number, nextRaw.expiry, nextRaw.cvc)
    if (!isControlled) {
      setInternal({
        number: nextEval.number,
        expiry: nextEval.expiry,
        cvc: nextEval.cvc,
      })
    }
    onValueChange?.(nextEval)
  }

  return (
    <div
      data-slot="credit-card-input"
      className={cn(
        "flex w-full max-w-sm flex-col gap-3 rounded-2xl border border-border bg-card p-3.5",
        className
      )}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={numberId}>Card number</Label>
          <div className="flex items-center gap-1.5">
            {luhnOk ? (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-medium text-jade-ink"
                data-slot="credit-card-luhn"
              >
                <CheckCircle2Icon className="size-3.5" />
                Valid
              </span>
            ) : luhnInvalid ? (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-medium text-crimson-ink"
                data-slot="credit-card-luhn"
              >
                <AlertCircleIcon className="size-3.5" />
                Invalid number
              </span>
            ) : null}
          </div>
        </div>

        <InputGroup>
          <InputGroupAddon align="start">
            <CreditCardIcon className="size-3.5" />
          </InputGroupAddon>
          <InputGroupInput
            id={numberId}
            data-slot="credit-card-number"
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            disabled={disabled}
            aria-invalid={luhnInvalid || undefined}
            placeholder={
              evaluated.brand === "amex"
                ? "3782 822463 10005"
                : "4242 4242 4242 4242"
            }
            value={evaluated.number}
            onChange={(e) =>
              emitChange({
                number: e.target.value,
                expiry: evaluated.expiry,
                cvc: evaluated.cvc,
              })
            }
            className="font-mono tabular-nums"
          />
          <InputGroupAddon align="end" className="pe-2">
            {evaluated.brand !== "unknown" ? (
              <CardBrandLogo
                brand={evaluated.brand}
                className="h-4.5 w-7"
              />
            ) : (
              <span className="flex items-center gap-1 opacity-75">
                <CardBrandLogo brand="visa" className="h-4 w-6" />
                <CardBrandLogo brand="mastercard" className="h-4 w-6" />
              </span>
            )}
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={expiryId}>Expiry</Label>
          <Input
            id={expiryId}
            data-slot="credit-card-expiry"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            disabled={disabled}
            aria-invalid={expiryInvalid || undefined}
            placeholder="MM/YY"
            value={evaluated.expiry}
            onChange={(e) =>
              emitChange({
                number: evaluated.number,
                expiry: e.target.value,
                cvc: evaluated.cvc,
              })
            }
            className="font-mono tabular-nums"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={cvcId}>CVC</Label>
          <InputGroup>
            <InputGroupInput
              id={cvcId}
              data-slot="credit-card-cvc"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              disabled={disabled}
              placeholder={evaluated.brand === "amex" ? "1234" : "123"}
              value={evaluated.cvc}
              onChange={(e) =>
                emitChange({
                  number: evaluated.number,
                  expiry: evaluated.expiry,
                  cvc: e.target.value,
                })
              }
              className="font-mono tabular-nums"
            />
            <InputGroupAddon align="end">
              <LockIcon className="size-3" />
            </InputGroupAddon>
          </InputGroup>
        </div>
      </div>
    </div>
  )
}

export { CreditCardInput, CardBrandLogo, detectCardBrand }
export type { CardBrand, CreditCardValue, CreditCardInputProps }
