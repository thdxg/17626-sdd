// An allergy item on the kitchen display: kitchenItemText lines, the kitchen status as text, the
// saved review / reason / sign-off, and only the buttons offeredActions returns.
// A4-CR-1: the allergen names and the status word are large enough to read from the station
// (2 m), and each status has its own word, glyph and border style, not only a colour.
// REQ-06, REQ-07, REQ-10, REQ-11, REQ-14
import { useState } from 'react'
import { offeredActions } from '../../domain/kitchen'
import { LABEL, kitchenItemParts, kitchenStatusWord } from '../../domain/labels'
import type { DishRecord, OrderItem, Role, Ticket } from '../../domain/types'
import { useDispatch } from '../../store/useAppState'
import { formatTime } from '../time'
import { CannotConfirmForm } from './CannotConfirmForm'

export function AllergyItemRow({ item, dish, ticket, role }: { item: OrderItem; dish: DishRecord; ticket: Ticket; role: Role }) {
  const dispatch = useDispatch()
  const [reasonOpen, setReasonOpen] = useState(false)
  const actions = offeredActions(item, ticket, dish, role)
  const { allergens, details } = kitchenItemParts(item, dish)
  const word = kitchenStatusWord(item)
  return (
    <li className="kitchen-item allergy" data-testid="kitchen-item" data-kind="allergy" data-dish={item.dishId} data-seat={item.seatNumber}>
      <div className="item-head">
        <span className="dish-name">{dish.name}</span>
      </div>
      <div className="item-key">
        <ul className="item-allergens" data-testid="kitchen-allergens">
          {allergens.map((name) => (
            <li key={name} className="allergen" data-testid="kitchen-allergen">
              {name}
            </li>
          ))}
        </ul>
        {word !== null && (
          <span className="status" data-testid="kitchen-status" data-status={word}>
            {word}
          </span>
        )}
      </div>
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
