import type { ReceiptItem } from '@/types/meal'
import { isIsoDate } from './checkDate'

export interface ScannedItem {
  name: string
  price: number
  quantity: number
}

export interface ScannedReceipt {
  items: ScannedItem[]
  tax: number | null
  tip: number | null
  gratuity: number | null
  discount: number | null
  total: number | null
  merchant: string | null
  date: string | null
}

const MAX_MERCHANT_LENGTH = 120

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Returns the amount, null when absent, or undefined when present but invalid.
function nullableAmount(value: unknown): number | null | undefined {
  if (value === null || value === undefined) return null
  if (typeof value === 'number' && Number.isFinite(value)) return value
  return undefined
}

export function parseScannedReceipt(value: unknown): ScannedReceipt | null {
  if (!isRecord(value)) return null
  const rawItems = value.items
  if (!Array.isArray(rawItems)) return null
  const items: ScannedItem[] = []
  for (const raw of rawItems) {
    if (!isRecord(raw)) return null
    const { name, price, quantity } = raw
    if (typeof name !== 'string' || name.trim() === '') return null
    if (typeof price !== 'number' || !Number.isFinite(price)) return null
    const validQuantity =
      typeof quantity === 'number' && Number.isInteger(quantity) && quantity >= 1
    items.push({ name: name.trim(), price, quantity: validQuantity ? Math.min(quantity, 50) : 1 })
  }
  const tax = nullableAmount(value.tax)
  const tip = nullableAmount(value.tip)
  const gratuity = nullableAmount(value.gratuity)
  const discount = nullableAmount(value.discount)
  const total = nullableAmount(value.total)
  if (
    tax === undefined ||
    tip === undefined ||
    gratuity === undefined ||
    discount === undefined ||
    total === undefined
  ) {
    return null
  }
  const merchant =
    typeof value.merchant === 'string' && value.merchant.trim() !== ''
      ? value.merchant.trim().slice(0, MAX_MERCHANT_LENGTH)
      : null
  const date = isIsoDate(value.date) ? value.date : null
  return { items, tax, tip, gratuity, discount, total, merchant, date }
}

export function scannedItemsToReceiptItems(
  items: ScannedItem[],
  makeId: () => string
): ReceiptItem[] {
  return items.map((item) => ({
    id: makeId(),
    name: item.name,
    price: item.price,
    ...(item.quantity > 1 ? { quantity: item.quantity } : {}),
    assignedTo: [],
  }))
}
