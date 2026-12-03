# Contract (delta): User Interface

Changes to [001 contracts/ui.md](../../001-allergy-order-round-trip/contracts/ui.md). Routes, role
menu, the server tablet, buttons and accessible names do not change.

## Kitchen display (`/kitchen`): allergy item markup

The measuring tools (`measure.js`, kept by the team outside this repo) rely on this structure.
Items marked **kept** exist in 001 and must not move or be renamed.

```html
<article data-testid="ticket" class="ticket allergy [unacknowledged]">       <!-- kept -->
  …
  <ul class="ticket-items">
    <li data-testid="kitchen-item" data-kind="allergy" class="kitchen-item allergy" …>  <!-- kept -->
      <div class="item-head">
        <span class="dish-name">Steak frites</span>                         <!-- kept -->
        <span class="status" data-testid="kitchen-status"                 <!-- kept -->
              data-status="Acknowledged">Acknowledged</span>                <!-- data-status new -->
      </div>
      <ul class="item-lines">
        <li class="allergen" data-testid="kitchen-allergen">Tree nuts</li>  <!-- MUST be the first <li> -->
        <li class="allergen" data-testid="kitchen-allergen">Milk</li>       <!-- one per allergen -->
        <li class="detail">severe allergy</li>
        <li class="detail">Traces: yes</li>
        <li class="detail">seat 3</li>
        <li class="detail">Cross-contact: fryer</li>
      </ul>
      <p class="record">Confirmed by station lead at 12:01</p>               <!-- kept -->
      <p class="record">Signed off by expediter at 12:03</p>                <!-- kept, starts "Signed off by" -->
      <div class="row actions">…</div>                                      <!-- kept -->
    </li>
  </ul>
</article>
```

Rules:

- The status element's text is the status word only (no symbol in the DOM text). Its value is
  `kitchenDisplayStatus(item)`, and `data-status` holds the same word.
- Every non-colour sign is on the status element itself (CSS on `.status[data-status=…]` and its
  `::before`), not on the item or a wrapper.
- Normal items (`data-kind="normal"`) do not change.

## Kitchen display: sizes (REQ-23, R-19, R-22)

| Text | Font size | Arcmin at 2 m |
|---|---|---|
| Allergen name (`.allergen`) | 2.75 rem = 44 px | 21.0 |
| Status word (`.status`) | 2.75 rem = 44 px | 21.0 |
| Dish name in an allergy item | 1.5 rem = 24 px | 11.5 |
| Detail lines (`.detail`) | 1.375 rem = 22 px, weight 600 | 10.5 |
| Records (`.record`) on the kitchen display | 1.125 rem = 18 px, `#3d3d39` | 8.6 |

## Kitchen display: status signs (REQ-23, R-20)

| `data-status` | `::before` | Border | Fill | Corners | Weight | Slant |
|---|---|---|---|---|---|---|
| `Sent` | `○` | 4 px dashed | none | pill | 700 | italic |
| `Acknowledged` | `◐` | 4 px dotted | none | pill | 700 | normal |
| `Confirmed` | `✓` | 4 px solid | none | 8 px | 800 | normal |
| `Cannot confirm` | `✕` | 6 px double | none | 0 | 800 | normal |
| `Signed off` | `✓✓` | 4 px solid | dark green, white text | 8 px | 800 | normal |

No status uses red (r ≥ 150, g ≤ 110, b ≤ 110). No status animates.

## Kitchen display: layout (R-21, R-25)

- An allergy ticket spans the full row of the ticket grid; its items sit side by side in columns
  at least 34 rem wide.
- The red left edge is shown only on an allergy ticket that is not acknowledged
  (`.ticket.allergy.unacknowledged`). An acknowledged allergy ticket has the same edge in ink.

## Allowed status text (closed set): addition

`Signed off` (REQ-23; also the start of the record line "Signed off by <role> at <time>", REQ-14).
The 001 set is otherwise unchanged, and the SC-002 rule (no `/safe|allergen[\s-]*free/i`) still
applies to every screen.
