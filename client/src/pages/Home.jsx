import { useEffect, useState } from 'react';
import api from '../services/api';
import EventCard from '../components/EventCard';

export default function Home() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({ search: '', city: '', category: '', maxPrice: '', availableOnly: false });

  const load = async () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '' && value !== false));
    const { data } = await api.get('/events', { params });
    setEvents(data.data);
  };

  useEffect(() => { load(); }, []);

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">Live experiences · curated access</p>
        <h1>Find your next <span>pulse</span>.</h1>
        <p className="hero-copy">Good nights start with good plans. Find a show that feels right, then we’ll help you save your seats.</p>
      </section>
      <form className="filters" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <input placeholder="Search artists or events" value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <input placeholder="City" value={filters.city}
          onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
        <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">All categories</option>
          {['Concert', 'Tech', 'Comedy', 'Theater', 'Sports'].map((value) => <option key={value}>{value}</option>)}
        </select>
        <input type="number" min="0" placeholder="Max price" value={filters.maxPrice}
          onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} />
        <label className="filter-checkbox">
          <input type="checkbox" checked={filters.availableOnly}
            onChange={(e) => setFilters({ ...filters, availableOnly: e.target.checked })} />
          Available only
        </label>
        <button className="button" type="submit">Apply filters</button>
      </form>
      <div className="event-grid">
        {events.map((event) => <EventCard key={event._id} event={event} />)}
      </div>
      {events.length === 0 && <p className="empty">No events match those filters.</p>}
    </main>
  );
}
