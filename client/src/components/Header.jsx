import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { CartIcon, HomeIcon, MenuIcon, UserIcon } from './Icons';

export default function Header() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const notify = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]); // close mobile menu on navigation

  async function handleLogout() {
    await logout();
    notify('You have been logged out');
    navigate('/');
  }

  return (
    <header className="site-header">
      <Link to="/" className="logo-link" aria-label="Drip Co. home">
        <img src="/images/logo.png" alt="" className="logo" width="96" height="96" />
        <span className="brand">Drip Co.</span>
      </Link>

      <button
        className="icon-btn nav-toggle"
        aria-expanded={open}
        aria-controls="primary-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((o) => !o)}
      >
        <MenuIcon />
      </button>

      <nav id="primary-nav" aria-label="Main" className={open ? 'open' : ''}>
        <ul className="nav-links">
          <li><NavLink to="/menu">Menu</NavLink></li>
          {user && <li><NavLink to="/orders">{isAdmin ? 'All Orders' : 'My Orders'}</NavLink></li>}
          {isAdmin && <li><NavLink to="/admin">Manage Menu</NavLink></li>}
          <li><NavLink to="/about">About</NavLink></li>
        </ul>

        <div className="nav-icons">
          <Link to="/" className="icon-btn" aria-label="Home"><HomeIcon /></Link>
          {user ? (
            <div className="user-chip">
              <span className="user-name" title={user.email}>Hi, {user.name.split(' ')[0]}</span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button>
            </div>
          ) : (
            <Link to="/login" className="icon-btn" aria-label="Log in"><UserIcon /></Link>
          )}
          <Link to="/cart" className="icon-btn cart-btn" aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
            <CartIcon />
            {count > 0 && <span className="badge" aria-hidden="true">{count}</span>}
          </Link>
        </div>
      </nav>
    </header>
  );
}
