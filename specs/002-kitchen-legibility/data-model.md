# Data Model (delta): Kitchen Display Legibility from the Station

The stored model is [001 data-model.md](../001-allergy-order-round-trip/data-model.md), unchanged.
This feature adds no field, no entity and no stored value. `schemaVersion` stays 2, so a tab with
existing demo data keeps it.

## New derived value: kitchen display status (REQ-23, R-23)

Computed for one order item each time the kitchen display renders. Never stored.

| Item | `kitchenStatus` | `signOff` | Kitchen display status |
|---|---|---|---|
| Normal item (`isAllergyOrder !== true`) | `null` | — | `null` (no status word, as in 001) |
| Allergy item | `Sent` | `null` | `Sent` |
| Allergy item | `Acknowledged` | `null` | `Acknowledged` |
| Allergy item | `Confirmed` | `null` | `Confirmed` |
| Allergy item | `Confirmed` | set | `Signed off` |
| Allergy item | `Cannot confirm` | `null` | `Cannot confirm` |

```ts
type KitchenDisplayStatus = KitchenStatus | 'Signed off'
// = 'Sent' | 'Acknowledged' | 'Confirmed' | 'Cannot confirm' | 'Signed off'
```

Rules:

- "Signed off" needs `kitchenStatus === 'Confirmed'` and a `signOff`. The 001 reducers already
  allow a sign-off only on a confirmed item (REQ-14), so no other combination occurs; if one did,
  the stored `kitchenStatus` wins (never show "Signed off" for an item that is not confirmed).
- The tablet does not read this value. Its labels still come from `kitchenStatus` and `signOff`
  (REQ-12, REQ-13, REQ-15 unchanged).

## New derived value: kitchen item parts (R-24)

`kitchenItemText` (001) is split into two lists, in the same order:

| Part | Lines | Shown as |
|---|---|---|
| `allergens` | one allergen name per distinct allergen in the snapshot | station size (REQ-23) |
| `details` | severities, "Traces: yes/no", "seat <n>", "Cross-contact: <equipment>"…, "Chef-approved change: <text>" | larger than 001, below station size (R-22) |

`kitchenItemText(item, dish)` stays equal to `[...allergens, ...details]`.
