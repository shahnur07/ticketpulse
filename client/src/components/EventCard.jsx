import { Link } from 'react-router';
import { useCart } from '../context/CartContext';

export default function EventCard({ event }) {
  const { addItem } = useCart();
  const soldOut = event.availableSeats === 0;
  return (
    <article className="event-card">
      <Link className="poster-wrap" to={`/events/${event._id}`}>
        <img src={event.poster} alt={event.title} />
        {soldOut ? <span className="badge danger">Sold Out</span> :
          <span className="badge">{event.availableSeats} seats live</span>}
      </Link>
      <div className="event-card-body">
        <p className="eyebrow">{event.category} · {event.city}</p>
        <h3><Link to={`/events/${event._id}`}>{event.title}</Link></h3>
        <p>{event.artistOrHost}</p>
        <p>{new Date(event.eventDate).toLocaleDateString()}</p>
        <div className="card-footer">
          <strong>${event.price}</strong>
          <button className="button small" disabled={soldOut} onClick={() => addItem(event)}>
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
