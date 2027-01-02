import type { ChargeKind } from '@/types/meal'
import type { ScannedReceipt } from './receiptScan'

export type ChargeCents = Record<ChargeKind, number>

export type CombinedScans = {
  chargeCents: ChargeCents
  total: number | null
}

export const CHARGE_KINDS: ChargeKind[] = ['tax', 'tip', 'gratuity', 'discount']

function toCents(amount: number | null): number {
  return amount === null ? 0 : Math.round(Math.abs(amount) * 100)
}

function sumTotals(scans: ScannedReceipt[]): number | null {
  let cents = 0
  for (const scan of scans) {
    if (scan.total === null) return null
    cents += Math.round(scan.total * 100)
  }
  return scans.length > 0 ? cents : null
}

// A scan with no items is a card slip: it supplies only the charges the itemized
// receipts leave out, so the result is the same in any scan order.
export function combineScans(scans: ScannedReceipt[]): CombinedScans {
  const itemized = scans.filter((scan) => scan.items.length > 0)
  const slips = scans.filter((scan) => scan.items.length === 0)
  const chargeCents: ChargeCents = { tax: 0, tip: 0, gratuity: 0, discount: 0 }
  let slipOnlyCents = 0
  for (const kind of CHARGE_KINDS) {
    const fromItemized = itemized.reduce((sum, scan) => sum + toCents(scan[kind]), 0)
    if (fromItemized > 0) {
      chargeCents[kind] = fromItemized
      continue
    }
    const fromSlips = slips.reduce((sum, scan) => sum + toCents(scan[kind]), 0)
    chargeCents[kind] = fromSlips
    slipOnlyCents += kind === 'discount' ? -fromSlips : fromSlips
  }
  const itemizedTotal = sumTotals(itemized)
  const totalCents = itemizedTotal !== null ? itemizedTotal + slipOnlyCents : sumTotals(slips)
  return { chargeCents, total: totalCents === null ? null : totalCents / 100 }
}
