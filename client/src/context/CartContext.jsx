import { createContext, useContext, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('ticketpulse_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const save = (next) => {
    setItems(next);
    localStorage.setItem('ticketpulse_cart', JSON.stringify(next));
  };

  const addItem = (event, quantity = 1) => {
    if (event.availableSeats < 1) return;
    const existing = items.find((item) => item.event._id === event._id);
    const nextQuantity = existing
      ? Math.min(existing.quantity + quantity, event.availableSeats)
      : Math.min(quantity, event.availableSeats);
    const next = existing
      ? items.map((item) => item.event._id === event._id ? { ...item, quantity: nextQuantity } : item)
      : [...items, { event, quantity: nextQuantity }];
    save(next);
  };

  const updateQuantity = (eventId, quantity) => {
    const next = items.map((item) =>
      item.event._id === eventId
        ? { ...item, quantity: Math.max(1, Math.min(quantity, item.event.availableSeats)) }
        : item
    );
    save(next);
  };

  const removeItem = (eventId) => save(items.filter((item) => item.event._id !== eventId));
  const clearCart = () => save([]);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.quantity * item.event.price, 0);

  return (
    <CartContext.Provider value={{ items, addItem, updateQuantity, removeItem, clearCart, count, total }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
