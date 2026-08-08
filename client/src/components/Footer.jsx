import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/http';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  async function submit(event) {
    event.preventDefault();
    try {
      const data = await api('/engagement/newsletter', { method: 'POST', body: { email, source: 'footer' } });
      setMessage(data.message); setEmail('');
    } catch (error) { setMessage(error.message); }
  }
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div><div className="brand footer-brand"><span className="brand-mark">LP</span><span>Luxe Perfume</span></div><p>Curated fragrance discovery, account-based ordering and boutique guidance in one responsive MERN application.</p></div>
        <div><h2>Explore</h2><Link to="/shop">Shop perfumes</Link><Link to="/fragrance-guide">Fragrance guide</Link><Link to="/scent-care">Scent care</Link><Link to="/account/orders">My orders</Link></div>
        <div><h2>Private list</h2><p>New arrivals, care advice and seasonal offers.</p><form className="footer-form" onSubmit={submit}><label className="sr-only" htmlFor="footer-email">Email</label><input id="footer-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" required/><button className="btn small" type="submit">Join</button></form>{message && <p className="form-note" role="status">{message}</p>}</div>
      </div>
      <div className="container footer-bottom"><span>© 2026 Luxe Perfume coursework project.</span><span>Demo checkout only; no real payment is collected.</span></div>
    </footer>
  );
}
