import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, CATEGORY_LABELS, money } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { MinusIcon, PlusIcon } from '../components/Icons';

export default function ItemDetail() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true });
  const [qty, setQty] = useState(1);
  const { add, MAX_QTY } = useCart();
  const notify = useToast();

  useEffect(() => {
    api.get(`/menu/${id}`)
      .then((item) => { setState({ item }); document.title = `${item.name} · Drip Co.`; })
      .catch((err) => setState({ error: err.status === 404 ? 'We could not find that menu item.' : err.message }));
  }, [id]);

  if (state.loading) return <p className="container muted" role="status">Loading…</p>;
  if (state.error) {
    return (
      <div className="container narrow center">
        <h1>Not found</h1>
        <p>{state.error}</p>
        <Link to="/menu" className="btn btn-gold">Back to menu</Link>
      </div>
    );
  }

  const { item } = state;
  return (
    <div className="container">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/menu">Menu</Link> <span aria-hidden="true">/</span>{' '}
        <Link to={`/menu?category=${item.category}`}>{CATEGORY_LABELS[item.category]}</Link>
      </nav>
      <article className="product">
        <img src={item.image_url} alt={item.name} className="product-img" />
        <div className="product-info">
          <h1>{item.name}</h1>
          <p className="price big">{money(item.price)}</p>
          <p className="lead">{item.description}</p>
          {!item.is_available && <p className="alert" role="alert">Sorry — this item is unavailable today.</p>}

          <div className="qty-row">
            <span id="qty-label">Quantity</span>
            <div className="quantity" role="group" aria-labelledby="qty-label">
              <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1}><MinusIcon /></button>
              <output aria-live="polite">{qty}</output>
              <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))} disabled={qty >= MAX_QTY}><PlusIcon /></button>
            </div>
          </div>

          <button
            className="btn btn-gold"
            disabled={!item.is_available}
            onClick={() => { add(item, qty); notify(`Added ${qty} × ${item.name} to your cart`); }}
          >
            Add to cart · {money(item.price * qty)}
          </button>
        </div>
      </article>
    </div>
  );
}
