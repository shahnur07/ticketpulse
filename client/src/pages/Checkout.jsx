import { useState } from 'react';
import { Navigate, Link } from 'react-router';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { user } = useAuth();
  const { items, clearCart, total } = useCart();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  if (!user) return <Navigate to="/login" replace />;

  const confirm = async () => {
    setError('');
    try {
      const payload = { items: items.map(({ event, quantity }) => ({ eventId: event._id, quantity })) };
      const { data } = await api.post('/bookings', payload);
      setBooking(data.data);
      clearCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not confirm booking');
    }
  };

  if (booking) return (
    <main className="page success">
      <p className="eyebrow">Booking confirmed</p>
      <h1>You're going!</h1>
      <div className="ticket-code">{booking.ticketCode}</div>
      <Link className="button" to="/bookings">View my bookings</Link>
    </main>
  );

  return (
    <main className="page checkout">
      <h1>Confirm booking</h1>
      {items.length === 0 ? <Link className="button" to="/">Choose tickets</Link> : (
        <div className="checkout-summary">
          <p>{items.length} event{items.length === 1 ? '' : 's'} · {items.reduce((sum, item) => sum + item.quantity, 0)} tickets</p>
          <div className="summary-row"><span>Total</span><strong>${total.toFixed(2)}</strong></div>
          {error && <p className="error">{error}</p>}
          <button className="button" onClick={confirm}>Confirm booking</button>
        </div>
      )}
    </main>
  );
}
