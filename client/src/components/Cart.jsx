import { Link } from 'react-router';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, count, total } = useCart();
  return (
    <aside className="cart-summary">
      <h3>Your cart</h3>
      {items.length === 0 ? <p>No tickets selected.</p> : (
        <>
          <p>{count} ticket{count === 1 ? '' : 's'} selected</p>
          <strong>${total.toFixed(2)}</strong>
          <Link className="button" to="/cart">Review cart</Link>
        </>
      )}
    </aside>
  );
}
