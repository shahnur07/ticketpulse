import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import api from '../services/api';
import { useCart } from '../context/CartContext';

export default function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  useEffect(() => {
    api.get(`/events/${id}`).then(({ data }) => setEvent(data.data)).catch(() => setEvent(null));
  }, [id]);

  if (!event) return <main className="page"><p className="empty">Loading event...</p></main>;
  const max = event.availableSeats;

  return (
    <main className="page detail">
      <img className="detail-poster" src={event.poster} alt={event.title} />
      <div className="detail-info">
        <p className="eyebrow">{event.category} · {event.city}</p>
        <h1>{event.title}</h1>
        <h2>{event.artistOrHost}</h2>
        <p>{event.description}</p>
        <div className="meta-grid">
          <div><span>Date</span><strong>{new Date(event.eventDate).toLocaleString()}</strong></div>
          <div><span>Venue</span><strong>{event.venue}</strong></div>
          <div><span>Availability</span><strong>{max === 0 ? 'Sold Out' : `${max} seats live`}</strong></div>
        </div>
        <div className="buy-row">
          <strong className="price">${event.price}</strong>
          <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} disabled={max === 0}>
            {Array.from({ length: max }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <button className="button" disabled={max === 0} onClick={() => addItem(event, quantity)}>Add to Cart</button>
        </div>
      </div>
    </main>
  );
}
