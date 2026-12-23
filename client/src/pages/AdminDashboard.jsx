import { useEffect, useState } from 'react';
import api from '../services/api';

const blank = {
  title: '', artistOrHost: '', category: 'Concert', city: '', venue: '',
  eventDate: '', price: '', description: '', totalSeats: '', availableSeats: '',
  poster: ''
};

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const load = async () => {
    const [eventRes, bookingRes] = await Promise.all([api.get('/events'), api.get('/bookings')]);
    setEvents(eventRes.data.data);
    setBookings(bookingRes.data.data);
  };
  useEffect(() => { load().catch((err) => setMessage(err.response?.data?.message || 'Could not load admin data')); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    const payload = {
      ...form,
      price: Number(form.price),
      totalSeats: Number(form.totalSeats),
      ...(form.availableSeats !== '' ? { availableSeats: Number(form.availableSeats) } : {})
    };
    try {
      if (editingId) await api.put(`/events/${editingId}`, payload);
      else await api.post('/events', payload);
      setForm(blank);
      setEditingId(null);
      setMessage('Event saved');
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save event');
    }
  };

  const edit = (event) => {
    setEditingId(event._id);
    setForm({
      title: event.title, artistOrHost: event.artistOrHost, category: event.category,
      city: event.city, venue: event.venue,
      eventDate: event.eventDate ? new Date(event.eventDate).toISOString().slice(0, 16) : '',
      price: event.price, description: event.description, totalSeats: event.totalSeats,
      availableSeats: event.availableSeats, poster: event.poster
    });
  };

  const remove = async (id) => {
    await api.delete(`/events/${id}`);
    load();
  };

  return (
    <main className="page admin">
      <h1>Admin dashboard</h1>
      {message && <p className="notice">{message}</p>}
      <div className="admin-layout">
        <form className="admin-form" onSubmit={submit}>
          <h2>{editingId ? 'Edit event' : 'Create event'}</h2>
          {[
            ['title', 'Title'], ['artistOrHost', 'Artist / Host'], ['city', 'City'],
            ['venue', 'Venue'], ['price', 'Price'], ['totalSeats', 'Total seats'],
            ['availableSeats', 'Available seats'], ['poster', 'Poster URL']
          ].map(([key, label]) => (
            <input key={key} required={key !== 'availableSeats'} type={['price', 'totalSeats', 'availableSeats'].includes(key) ? 'number' : 'text'}
              min={key === 'price' ? '0' : key.includes('Seats') ? '1' : undefined}
              placeholder={label} value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          ))}
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {['Concert', 'Tech', 'Comedy', 'Theater', 'Sports'].map((value) => <option key={value}>{value}</option>)}
          </select>
          <input type="datetime-local" required value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
          <textarea required placeholder="Description" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="button" type="submit">{editingId ? 'Update event' : 'Create event'}</button>
        </form>
        <section>
          <h2>Events</h2>
          <div className="admin-events">
            {events.map((event) => (
              <div className="admin-row" key={event._id}>
                <span><strong>{event.title}</strong><small>{event.availableSeats}/{event.totalSeats} seats</small></span>
                <button className="link-button" onClick={() => edit(event)}>Edit</button>
                <button className="link-button danger-text" onClick={() => remove(event._id)}>Delete</button>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="all-bookings">
        <h2>All bookings</h2>
        {bookings.map((booking) => (
          <div className="admin-row" key={booking._id}>
            <span><strong>{booking.ticketCode}</strong><small>{booking.user?.name} · {booking.user?.email}</small></span>
            <span>${booking.total} · {booking.status}</span>
          </div>
        ))}
      </section>
    </main>
  );
}
