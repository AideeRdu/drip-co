import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STATUSES = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];

function OrderCard({ order, isAdmin, onChanged }) {
  const notify = useToast();
  const [editing, setEditing] = useState(false);
  const [notes, setNotes] = useState(order.notes);
  const [error, setError] = useState('');
  const canEdit = isAdmin || order.status === 'pending';

  async function run(fn, msg) {
    setError('');
    try {
      await fn();
      notify(msg);
      onChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  const saveNotes = (e) => {
    e.preventDefault();
    run(async () => { await api.put(`/orders/${order.id}`, { notes }); setEditing(false); }, `Order #${order.id} updated`);
  };
  const setStatus = (status) => run(() => api.put(`/orders/${order.id}`, { status }), `Order #${order.id} marked ${status}`);
  const cancel = () => {
    if (!window.confirm(`Cancel order #${order.id}? This cannot be undone.`)) return;
    run(() => api.del(`/orders/${order.id}`), `Order #${order.id} deleted`);
  };

  return (
    <article className="panel order" aria-labelledby={`order-${order.id}`}>
      <header className="order-head">
        <h2 id={`order-${order.id}`}>Order #{order.id}</h2>
        <span className={`status status-${order.status}`}>{order.status}</span>
      </header>
      <p className="muted small">
        {new Date(order.created_at).toLocaleString()}
        {isAdmin && <> · {order.customer_name}</>}
      </p>
      <ul className="order-items">
        {order.items.map((i) => (
          <li key={i.id}><span>{i.quantity} × {i.name}</span><span>{money(i.unitPrice * i.quantity)}</span></li>
        ))}
      </ul>
      <p className="order-total"><span>Total</span><strong>{money(order.total)}</strong></p>

      {editing ? (
        <form onSubmit={saveNotes} className="notes-form">
          <label htmlFor={`notes-${order.id}`}>Notes</label>
          <textarea id={`notes-${order.id}`} rows={2} maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="row">
            <button className="btn btn-gold btn-sm">Save</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setEditing(false); setNotes(order.notes); }}>Cancel</button>
          </div>
        </form>
      ) : (
        <p><strong>Notes:</strong> {order.notes || <span className="muted">none</span>}</p>
      )}

      {error && <p className="alert" role="alert">{error}</p>}

      <div className="row wrap">
        {isAdmin && (
          <>
            <label htmlFor={`status-${order.id}`} className="sr-only">Status for order {order.id}</label>
            <select id={`status-${order.id}`} value={order.status} onChange={(e) => setStatus(e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </>
        )}
        {canEdit && !editing && <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit notes</button>}
        {canEdit && <button className="btn btn-danger btn-sm" onClick={cancel}>{isAdmin ? 'Delete' : 'Cancel order'}</button>}
        {!canEdit && <p className="muted small">Your order is being made, so it can't be changed now.</p>}
      </div>
    </article>
  );
}

export default function Orders() {
  const { isAdmin } = useAuth();
  const [state, setState] = useState({ loading: true, orders: [] });

  const load = useCallback(() => {
    api.get('/orders')
      .then((orders) => setState({ loading: false, orders }))
      .catch((err) => setState({ loading: false, orders: [], error: err.message }));
  }, []);

  useEffect(() => { document.title = 'Orders · Drip Co.'; load(); }, [load]);

  return (
    <div className="container">
      <h1>{isAdmin ? 'All orders' : 'My orders'}</h1>
      {state.loading && <p className="muted" role="status">Loading orders…</p>}
      {state.error && <p className="alert" role="alert">{state.error}</p>}
      {!state.loading && state.orders.length === 0 && (
        <p>No orders yet. <Link to="/menu">Start one from the menu.</Link></p>
      )}
      <div className="orders-grid">
        {state.orders.map((o) => <OrderCard key={o.id} order={o} isAdmin={isAdmin} onChanged={load} />)}
      </div>
    </div>
  );
}
