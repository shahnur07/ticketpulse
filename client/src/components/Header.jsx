import { Link, NavLink } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="header">
      <Link className="brand" to="/">Ticket<span>Pulse</span></Link>
      <nav>
        <NavLink to="/">Explore</NavLink>
        {user && <NavLink to="/bookings">My Bookings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
      </nav>
      <div className="header-actions">
        {user ? (
          <>
            <Link className="cart-link" to="/cart">Cart <b>{count}</b></Link>
            <button className="link-button" onClick={logout}>Logout</button>
          </>
        ) : (
          <Link className="button small" to="/login">Sign in</Link>
        )}
      </div>
    </header>
  );
}
