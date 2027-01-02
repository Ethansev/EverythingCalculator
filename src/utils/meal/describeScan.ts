import type { ChargeKind } from '@/types/meal'
import { formatCurrency } from './formatCurrency'
import type { ScannedReceipt } from './receiptScan'

const CHARGE_NAMES: { kind: ChargeKind; name: string }[] = [
  { kind: 'tax', name: 'Tax' },
  { kind: 'tip', name: 'Tip' },
  { kind: 'gratuity', name: 'Gratuity' },
  { kind: 'discount', name: 'Discount' },
]

export function describeScan(scan: ScannedReceipt): string {
  if (scan.items.length > 0) {
    return `${scan.items.length} item${scan.items.length === 1 ? '' : 's'}`
  }
  const charges = CHARGE_NAMES.flatMap(({ kind, name }) => {
    const amount = scan[kind]
    return amount === null || amount === 0 ? [] : [`${name} ${formatCurrency(Math.abs(amount))}`]
  })
  return charges.length > 0 ? charges.join(', ') : 'Nothing to add'
}
