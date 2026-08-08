import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, imageUrl } from '../api/http';
import PageHero from '../components/PageHero';
import LoadingState, { ErrorState } from '../components/States';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Offers() {
  useDocumentTitle('Offers'); const [promotions, setPromotions] = useState([]); const [error, setError] = useState('');
  useEffect(() => { api('/engagement/promotions').then((d) => setPromotions(d.promotions)).catch((e) => setError(e.message)); }, []);
  return <><PageHero eyebrow="Current promotions" title="Offers stored and validated by the server">Promotion rules are read from MongoDB and revalidated against the basket subtotal during checkout.</PageHero><section className="section"><div className="container offer-feature"><img src={imageUrl('gift-set.png')} alt="Luxe Perfume gift set"/><div><span className="eyebrow">Presentation ready</span><h2>Gift sets with live availability</h2><p>Explore discovery wardrobes and paired bottles, then apply an eligible code at checkout. Stock is always checked before an order is confirmed.</p><Link className="btn primary" to="/shop?family=gift-sets">Shop gift sets</Link></div></div></section><section className="section alt"><div className="container">{error ? <ErrorState message={error}/> : !promotions.length ? <LoadingState/> : <div className="offer-grid">{promotions.map((promotion) => <article className="offer-card" key={promotion._id}><span className="badge">{promotion.discountType.replace('-', ' ')}</span><h2>{promotion.name}</h2><p>{promotion.description}</p><div className="promo-code"><span>Use code</span><strong>{promotion.code}</strong></div><small>Minimum basket: £{Number(promotion.minimumSubtotal).toFixed(2)} · Ends {new Date(promotion.endsAt).toLocaleDateString()}</small></article>)}</div>}</div></section></>;
}
