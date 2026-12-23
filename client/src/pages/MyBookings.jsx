import { useEffect, useState } from 'react';
import api from '../services/api';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const load = () => api.get('/bookings/my')
    .then(({ data }) => setBookings(data.data))
    .catch((err) => setError(err.response?.data?.message || 'Could not load bookings'));

  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    setError('');
    try {
      await api.patch(`/bookings/${id}/cancel`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel booking');
    }
  };

  return (
    <main className="page">
      <h1>My bookings</h1>
      {error && <p className="error">{error}</p>}
      {bookings.length === 0 && <p className="empty">You have no bookings yet.</p>}
      <div className="booking-list">
        {bookings.map((booking) => (
          <article className="booking-card" key={booking._id}>
            <div>
              <div className="booking-heading">
                <h3>{booking.items.map((item) => item.event?.title).join(', ')}</h3>
                <span className={`status ${booking.status}`}>{booking.status}</span>
              </div>
              <p className="ticket-code-small">{booking.ticketCode}</p>
              {booking.items.map((item) => item.event && (
                <p key={item.event._id}>{item.event.venue}, {item.event.city} · {new Date(item.event.eventDate).toLocaleString()} · Qty {item.quantity}</p>
              ))}
              <strong>Total ${booking.total.toFixed(2)}</strong>
            </div>
            {booking.status === 'confirmed' && (
              <button className="button danger-button" onClick={() => cancel(booking._id)}>Cancel Booking</button>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}
