import { NavLink } from 'react-router-dom';
export default function AdminNav() {
  return <nav className="admin-nav" aria-label="Administration"><NavLink end to="/admin">Dashboard</NavLink><NavLink to="/admin/products">Products</NavLink><NavLink to="/admin/orders">Orders</NavLink><NavLink to="/admin/reviews">Reviews</NavLink><NavLink to="/admin/messages">Messages</NavLink><NavLink to="/admin/subscribers">Subscribers</NavLink></nav>;
}
