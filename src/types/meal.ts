export interface Person {
  id: string
  name: string
  color: string
}

export interface ReceiptItem {
  id: string
  name: string
  price: number
  assignedTo: string[]
  // personId -> dollars. When present, overrides the equal split. The editor
  // guarantees keys === assignedTo and values sum to price; the engine
  // re-checks and falls back to an equal split if the invariant is broken.
  exactSplits?: Record<string, number>
  // units on this receipt line; absent = 1
  quantity?: number
  // personId -> units of the line they took, for those with more than one.
  // Weights the split when exactSplits is absent.
  units?: Record<string, number>
}

export type ChargeKind = 'tax' | 'tip' | 'gratuity' | 'discount'

export type ChargeMode = 'percent' | 'amount'

export interface Charge {
  id: string
  kind: ChargeKind
  label: string
  mode: ChargeMode
  // percent value (of the item subtotal) or dollars; discounts entered positive
  value: number
  // person ids this charge applies to; absent = everyone
  appliesTo?: string[]
}
