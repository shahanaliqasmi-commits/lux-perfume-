import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const links = [
  ['/', 'Home'], ['/shop', 'Shop'], ['/collections', 'Collections'], ['/fragrance-guide', 'Guide'],
  ['/offers', 'Offers'], ['/reviews', 'Reviews'], ['/about', 'About'], ['/contact', 'Contact']
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  async function signOut() { await logout(); setOpen(false); navigate('/'); }
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link className="brand" to="/" onClick={() => setOpen(false)} aria-label="Luxe Perfume home">
          <span className="brand-mark">LP</span><span>Luxe Perfume</span>
        </Link>
        <button className="nav-toggle" type="button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((value) => !value)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="main-nav" className={open ? 'nav-panel open' : 'nav-panel'} aria-label="Main navigation">
          <ul className="nav-menu">
            {links.map(([to, label]) => <li key={to}><NavLink to={to} onClick={() => setOpen(false)}>{label}</NavLink></li>)}
            {user?.role === 'admin' && <li><NavLink to="/admin" onClick={() => setOpen(false)}>Admin</NavLink></li>}
            {user ? (
              <>
                <li><NavLink to="/account" onClick={() => setOpen(false)}>Account</NavLink></li>
                <li><button className="nav-button" type="button" onClick={signOut}>Logout</button></li>
              </>
            ) : <li><NavLink to="/login" onClick={() => setOpen(false)}>Login</NavLink></li>}
            <li><NavLink className="cart-pill" to="/cart" onClick={() => setOpen(false)}>Basket <span>{cart.itemCount || 0}</span></NavLink></li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
