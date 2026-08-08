import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import { useCart } from '../context/CartContext';

export default function Layout() {
  const location = useLocation();
  const { message } = useCart();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [location.pathname]);
  return <><Header/>{message && <div className="toast" role="status">{message}</div>}<main id="main-content"><Outlet/></main><Footer/></>;
}
