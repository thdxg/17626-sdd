// An allergy item on the kitchen display: the kitchen display status (word + glyph + badge style)
// and the allergen line at the station text size (REQ-23), the other kitchenItemParts lines, the
// saved review / reason / sign-off, and only the buttons offeredActions returns.
// REQ-06, REQ-07, REQ-10, REQ-11, REQ-14, REQ-23
import { useState } from 'react'
import { offeredActions } from '../../domain/kitchen'
import { STATION_TEXT_PX } from '../../config'
import { LABEL, STATUS_SIGN, kitchenDisplayStatus, kitchenItemParts } from '../../domain/labels'
import type { DishRecord, OrderItem, Role, Ticket } from '../../domain/types'
import { useDispatch } from '../../store/useAppState'
import { formatTime } from '../time'
import { CannotConfirmForm } from './CannotConfirmForm'

export function AllergyItemRow({ item, dish, ticket, role }: { item: OrderItem; dish: DishRecord; ticket: Ticket; role: Role }) {
  const dispatch = useDispatch()
  const [reasonOpen, setReasonOpen] = useState(false)
  const actions = offeredActions(item, ticket, dish, role)
  const status = kitchenDisplayStatus(item)
  const { allergens, details } = kitchenItemParts(item, dish)
  const stationText = { fontSize: STATION_TEXT_PX }
  return (
    <li className="kitchen-item allergy" data-testid="kitchen-item" data-kind="allergy" data-dish={item.dishId} data-seat={item.seatNumber}>
      <div className="item-head">
        <span className="dish-name">{dish.name}</span>
      </div>
      {status !== null && (
        <p className="status-badge" data-status-style={STATUS_SIGN[status].style} style={stationText}>
          <span className="status-glyph" aria-hidden="true">
            {STATUS_SIGN[status].glyph}
          </span>{' '}
          <span data-testid="kitchen-status">{status}</span>
        </p>
      )}
      <p className="allergen-line" style={stationText}>
        {allergens.join(', ')}
      </p>
      <ul className="item-lines">
        {details.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {item.review && (
        <p className="record">
          {LABEL.confirmed} by {item.review.role} at {formatTime(item.review.at)}
        </p>
      )}
      {item.cannotConfirm && (
        <p className="record">
          {LABEL.reasonPrefix}
          {item.cannotConfirm.reason} ({item.cannotConfirm.role}, {formatTime(item.cannotConfirm.at)})
        </p>
      )}
      {item.signOff && (
        <p className="record">
          Signed off by {item.signOff.role} at {formatTime(item.signOff.at)}
        </p>
      )}
      <div className="row actions">
        {actions.includes('confirm') && (
          <button type="button" className="primary" onClick={() => dispatch({ type: 'confirm', itemId: item.id, role })}>
            Confirm
          </button>
        )}
        {actions.includes('cannotConfirm') && !reasonOpen && (
          <button type="button" onClick={() => setReasonOpen(true)}>
            Cannot confirm
          </button>
        )}
        {actions.includes('signOff') && (
          <button type="button" className="primary" onClick={() => dispatch({ type: 'signOff', itemId: item.id, role })}>
            Sign off
          </button>
        )}
      </div>
      {actions.includes('cannotConfirm') && reasonOpen && (
        <CannotConfirmForm itemId={item.id} role={role} onClose={() => setReasonOpen(false)} />
      )}
    </li>
  )
}
