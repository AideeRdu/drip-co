import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { MinusIcon, PlusIcon } from '../components/Icons';

const TAX_RATE = 0.0675; // NC + Guilford County sales tax (display only)

export default function Cart() {
  const { lines, setQuantity, remove, clear, subtotal, MAX_QTY } = useCart();
  const { user } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { document.title = 'Your cart · Drip Co.'; }, []);

  const tax = subtotal * TAX_RATE;

  async function checkout(e) {
    e.preventDefault();
    if (!user) return navigate('/login', { state: { from: '/cart' } });
    setSubmitting(true);
    setError('');
    try {
      const order = await api.post('/orders', {
        items: lines.map((l) => ({ menuItemId: l.id, quantity: l.quantity })),
        notes,
      });
      clear();
      notify(`Order #${order.id} placed! We'll start on it shortly.`);
      navigate('/orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="container narrow center">
        <h1>Your cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/menu" className="btn btn-gold">Browse the menu</Link>
      </div>
    );
  }

  return (
    <div className="container cart-layout">
      <section className="panel" aria-labelledby="cart-h">
        <h1 id="cart-h" className="panel-title">Your cart</h1>
        <ul className="cart-lines">
          {lines.map((l) => (
            <li key={l.id} className="cart-line">
              <img src={l.image_url} alt="" />
              <div className="cart-line-name">
                <Link to={`/menu/${l.id}`}>{l.name}</Link>
                <span className="muted">{money(l.price)} each</span>
              </div>
              <div className="quantity" role="group" aria-label={`Quantity of ${l.name}`}>
                <button aria-label={`Remove one ${l.name}`} onClick={() => setQuantity(l.id, l.quantity - 1)}><MinusIcon /></button>
                <output>{l.quantity}</output>
                <button aria-label={`Add one ${l.name}`} onClick={() => setQuantity(l.id, l.quantity + 1)} disabled={l.quantity >= MAX_QTY}><PlusIcon /></button>
              </div>
              <span className="price">{money(l.price * l.quantity)}</span>
              <button className="link-btn" onClick={() => remove(l.id)} aria-label={`Remove ${l.name} from cart`}>Remove</button>
            </li>
          ))}
        </ul>
      </section>

      <form className="panel checkout" onSubmit={checkout} aria-labelledby="checkout-h">
        <h2 id="checkout-h" className="panel-title">Checkout</h2>
        <label htmlFor="notes">Order notes <span className="muted">(optional)</span></label>
        <textarea
          id="notes"
          maxLength={300}
          rows={3}
          placeholder="Oat milk, extra hot, name on the cup…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <dl className="totals">
          <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
          <div><dt>Estimated tax</dt><dd>{money(tax)}</dd></div>
          <div className="grand"><dt>Total at pickup</dt><dd>{money(subtotal + tax)}</dd></div>
        </dl>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="btn btn-gold full" disabled={submitting}>
          {submitting ? 'Placing order…' : user ? 'Place pickup order' : 'Log in to check out'}
        </button>
        <p className="muted small">Pay in store when you pick up.</p>
      </form>
    </div>
  );
}
