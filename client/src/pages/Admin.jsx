import { useCallback, useEffect, useRef, useState } from 'react';
import { api, CATEGORY_LABELS, money } from '../api/client';
import { useToast } from '../context/ToastContext';

const EMPTY = { name: '', description: '', category: 'coffee', price: '', imageUrl: '', isAvailable: true };
const IMAGE_PRESETS = [
  ['/images/cup-hot.svg', 'Hot cup'],
  ['/images/cup-iced.svg', 'Iced cup'],
  ['/images/pastry.svg', 'Pastry'],
  ['/images/coffee_1.png', 'Bean bag'],
];

// Menu management: the full Create / Read / Update / Delete loop on menu_items.
export default function Admin() {
  const notify = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const formRef = useRef(null);

  const load = useCallback(() => {
    api.get('/menu?all=true').then(setItems).catch((err) => setError(err.message));
  }, []);

  useEffect(() => { document.title = 'Manage menu · Drip Co.'; load(); }, [load]);

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      name: item.name, description: item.description, category: item.category,
      price: String(item.price), imageUrl: item.image_url, isAvailable: item.is_available,
    });
    setErrors({});
    setError('');
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
    formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }

  function reset() {
    setEditingId(null);
    setForm(EMPTY);
    setErrors({});
    setError('');
  }

  async function submit(e) {
    e.preventDefault();
    setErrors({});
    setError('');
    const body = { ...form, price: Number(form.price) };
    try {
      if (editingId) {
        await api.put(`/menu/${editingId}`, body);
        notify(`Updated ${form.name}`);
      } else {
        await api.post('/menu', body);
        notify(`Added ${form.name} to the menu`);
      }
      reset();
      load();
    } catch (err) {
      setError(err.message);
      setErrors(err.details || {});
    }
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.name}" from the menu? Past orders keep their copy.`)) return;
    try {
      await api.del(`/menu/${item.id}`);
      notify(`Deleted ${item.name}`);
      if (editingId === item.id) reset();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggle(item) {
    try {
      await api.put(`/menu/${item.id}`, {
        name: item.name, description: item.description, category: item.category,
        price: item.price, imageUrl: item.image_url, isAvailable: !item.is_available,
      });
      notify(`${item.name} is now ${item.is_available ? 'hidden' : 'available'}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const err = (name) => errors[name] && <p className="field-error" id={`${name}-err`}>{errors[name]}</p>;
  const aria = (name) => ({ 'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `${name}-err` : undefined });

  return (
    <div className="container">
      <h1>Manage menu</h1>

      <form ref={formRef} className="panel admin-form" onSubmit={submit} noValidate aria-labelledby="form-h">
        <h2 id="form-h" className="panel-title">{editingId ? `Edit item #${editingId}` : 'Add a new item'}</h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" value={form.name} onChange={update} required {...aria('name')} />
            {err('name')}
          </div>
          <div className="field">
            <label htmlFor="price">Price (USD)</label>
            <input id="price" name="price" type="number" step="0.01" min="0" inputMode="decimal" value={form.price} onChange={update} required {...aria('price')} />
            {err('price')}
          </div>
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={update} {...aria('category')}>
              {Object.entries(CATEGORY_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            {err('category')}
          </div>
          <div className="field">
            <label htmlFor="imageUrl">Image</label>
            <input id="imageUrl" name="imageUrl" list="image-presets" value={form.imageUrl} onChange={update} placeholder="/images/cup-hot.svg or https://…" {...aria('imageUrl')} />
            <datalist id="image-presets">
              {IMAGE_PRESETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </datalist>
            {err('imageUrl')}
          </div>
          <div className="field span-2">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows={2} value={form.description} onChange={update} />
          </div>
          <div className="field checkbox">
            <input id="isAvailable" name="isAvailable" type="checkbox" checked={form.isAvailable} onChange={update} />
            <label htmlFor="isAvailable">Available to order</label>
          </div>
        </div>
        {error && <p className="alert" role="alert">{error}</p>}
        <div className="row">
          <button className="btn btn-gold">{editingId ? 'Save changes' : 'Add item'}</button>
          {editingId && <button type="button" className="btn btn-ghost" onClick={reset}>Cancel edit</button>}
        </div>
      </form>

      <div className="table-wrap" role="region" aria-label="Menu items" tabIndex={0}>
        <table className="admin-table">
          <caption className="sr-only">All menu items, including hidden ones</caption>
          <thead>
            <tr><th scope="col">Item</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className={item.is_available ? '' : 'dim'}>
                <th scope="row"><span className="item-cell"><img src={item.image_url} alt="" /> {item.name}</span></th>
                <td>{CATEGORY_LABELS[item.category]}</td>
                <td>{money(item.price)}</td>
                <td>
                  <button className="link-btn" onClick={() => toggle(item)} aria-label={`${item.is_available ? 'Hide' : 'Show'} ${item.name}`}>
                    {item.is_available ? 'Available' : 'Hidden'}
                  </button>
                </td>
                <td className="actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => startEdit(item)} aria-label={`Edit ${item.name}`}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(item)} aria-label={`Delete ${item.name}`}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
