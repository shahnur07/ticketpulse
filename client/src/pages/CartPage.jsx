import { Link } from 'react-router';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, updateQuantity, removeItem, total } = useCart();
  return (
    <main className="page">
      <h1>Review your tickets</h1>
      {items.length === 0 ? (
        <div className="empty-panel"><p>Your cart is empty.</p><Link className="button" to="/">Explore events</Link></div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map(({ event, quantity }) => (
              <article className="cart-item" key={event._id}>
                <img src={event.poster} alt={event.title} />
                <div>
                  <h3>{event.title}</h3>
                  <p>{event.city} · {event.venue}</p>
                  <p>${event.price} each</p>
                </div>
                <label>Qty
                  <select value={quantity} onChange={(e) => updateQuantity(event._id, Number(e.target.value))}>
                    {Array.from({ length: event.availableSeats }, (_, i) => i + 1).map((n) =>
                      <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
                <button className="link-button" onClick={() => removeItem(event._id)}>Remove</button>
              </article>
            ))}
          </div>
          <aside className="checkout-summary">
            <h3>Order summary</h3>
            <div className="summary-row"><span>Total</span><strong>${total.toFixed(2)}</strong></div>
            <Link className="button" to="/checkout">Continue to checkout</Link>
          </aside>
        </div>
      )}
    </main>
  );
}
