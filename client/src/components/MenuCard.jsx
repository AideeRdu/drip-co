import { Link } from 'react-router-dom';
import { money } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function MenuCard({ item }) {
  const { add } = useCart();
  const notify = useToast();

  return (
    <article className="menu-card">
      <Link to={`/menu/${item.id}`} className="menu-card-img" tabIndex={-1} aria-hidden="true">
        <img src={item.image_url} alt="" loading="lazy" />
      </Link>
      <div className="menu-card-body">
        <h3><Link to={`/menu/${item.id}`}>{item.name}</Link></h3>
        <p className="muted clamp">{item.description}</p>
        <div className="menu-card-foot">
          <span className="price">{money(item.price)}</span>
          <button
            className="btn btn-gold btn-sm"
            onClick={() => { add(item); notify(`Added ${item.name} to your cart`); }}
            aria-label={`Add ${item.name} to cart`}
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
