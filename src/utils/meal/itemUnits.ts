import type { ReceiptItem } from '@/types/meal'

export const MAX_QUANTITY = 50
const MAX_TAPS = 6

export function quantityOf(item: ReceiptItem): number {
  const { quantity } = item
  if (quantity === undefined || !Number.isInteger(quantity) || quantity < 1) return 1
  return Math.min(quantity, MAX_QUANTITY)
}

export function unitsOf(item: ReceiptItem, personId: string): number {
  if (!item.assignedTo.includes(personId)) return 0
  const held = item.units?.[personId]
  if (held === undefined || !Number.isInteger(held) || held < 1) return 1
  return Math.min(held, quantityOf(item))
}

export function itemLabel(item: ReceiptItem): string {
  const quantity = quantityOf(item)
  return quantity > 1 ? `${item.name} ×${quantity}` : item.name
}

function withUnits(
  item: ReceiptItem,
  assignedTo: string[],
  unitsFor: (personId: string) => number
): ReceiptItem {
  const units: Record<string, number> = {}
  for (const personId of assignedTo) {
    const held = unitsFor(personId)
    if (held > 1) units[personId] = held
  }
  return {
    ...item,
    assignedTo,
    units: Object.keys(units).length > 0 ? units : undefined,
  }
}

export function keepAssignees(item: ReceiptItem, personIds: string[]): ReceiptItem {
  return {
    ...withUnits(item, personIds, (personId) => unitsOf(item, personId)),
    exactSplits: undefined,
  }
}

export function tapPerson(item: ReceiptItem, personId: string): ReceiptItem {
  const held = unitsOf(item, personId)
  if (held >= Math.min(quantityOf(item), MAX_TAPS)) {
    return keepAssignees(
      item,
      item.assignedTo.filter((id) => id !== personId)
    )
  }
  const assignedTo = held === 0 ? [...item.assignedTo, personId] : item.assignedTo
  return {
    ...withUnits(item, assignedTo, (id) => unitsOf(item, id) + (id === personId && held > 0 ? 1 : 0)),
    exactSplits: undefined,
  }
}

export function withQuantity(item: ReceiptItem, quantity: number): ReceiptItem {
  const next = quantityOf({ ...item, quantity })
  const resized: ReceiptItem = { ...item, quantity: next > 1 ? next : undefined }
  return withUnits(resized, item.assignedTo, (personId) => unitsOf(resized, personId))
}

export function sharedEvenlyBy(item: ReceiptItem, personIds: string[]): boolean {
  if (personIds.length === 0 || item.exactSplits !== undefined) return false
  if (item.assignedTo.length !== personIds.length) return false
  return personIds.every((personId) => unitsOf(item, personId) === 1)
}

export function tapEveryone(item: ReceiptItem, personIds: string[]): ReceiptItem {
  return {
    ...item,
    assignedTo: sharedEvenlyBy(item, personIds) ? [] : personIds,
    units: undefined,
    exactSplits: undefined,
  }
}
