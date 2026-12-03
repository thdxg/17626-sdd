# Contract (delta): Domain API

Additions to [001 contracts/domain-api.md](../../001-allergy-order-round-trip/contracts/domain-api.md).
No existing signature or result changes.

## `domain/types.ts`

```ts
/** REQ-23: the five status words on the kitchen display (derived, never stored). */
export type KitchenDisplayStatus = KitchenStatus | 'Signed off'

export const KITCHEN_DISPLAY_STATUSES: readonly KitchenDisplayStatus[] =
  ['Sent', 'Acknowledged', 'Confirmed', 'Cannot confirm', 'Signed off']
```

## `domain/labels.ts`

```ts
LABEL.signedOff === 'Signed off'   // REQ-23; also the start of the record line (REQ-14)

/** REQ-23 (R-23): status word for an allergy item on the kitchen display; null for a normal item. */
export function kitchenDisplayStatus(item: OrderItem): KitchenDisplayStatus | null

/** REQ-06, REQ-23 (R-24): kitchenItemText split into allergen names and the other lines. */
export function kitchenItemParts(item: OrderItem, dish: DishRecord): { allergens: string[]; details: string[] }

/** Unchanged result: [...kitchenItemParts(item, dish).allergens, ...kitchenItemParts(item, dish).details] */
export function kitchenItemText(item: OrderItem, dish: DishRecord): string[]
```

Guarantees:

- `kitchenDisplayStatus` returns `'Signed off'` only when `kitchenStatus === 'Confirmed'` and
  `signOff !== null`; otherwise it returns `kitchenStatus` for an allergy item and `null` for a
  normal item.
- `kitchenItemParts(...).allergens` is never empty for an allergy item (it has a recorded
  allergy, 001 REQ-03).
- No new text outside the closed set (contracts/ui.md).
