import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, imageUrl } from '../api/http';
import ProductCard from '../components/ProductCard';
import LoadingState, { ErrorState } from '../components/States';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Home() {
  useDocumentTitle('Home');
  const [products, setProducts] = useState([]);
  const [families, setFamilies] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api('/catalog/products?featured=true&limit=4'), api('/catalog/families')])
      .then(([productData, familyData]) => { setProducts(productData.products); setFamilies(familyData.families.slice(0, 4)); })
      .catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);
  return <>
    <section className="hero"><div className="container hero-grid"><div><span className="eyebrow">Online fragrance boutique</span><h1>Luxury scents for every signature moment.</h1><p>Explore a database-driven collection, compare fragrance notes, receive tailored recommendations and manage orders through a secure customer account.</p><div className="hero-actions"><Link className="btn primary" to="/shop">Shop perfumes</Link><Link className="btn secondary" to="/fragrance-guide">Find my scent</Link></div><div className="stats"><div><strong>16</strong><span>Curated products</span></div><div><strong>6</strong><span>Scent families</span></div><div><strong>24/7</strong><span>Account access</span></div></div></div><div className="hero-image"><img src={imageUrl('hero-perfume.png')} alt="Luxury perfume bottles on a marble table"/><div className="float-card"><strong>Database-powered discovery</strong><span>Live stock, customer reviews and personalised matching.</span></div></div></div></section>
    <section className="section"><div className="container"><div className="section-head center"><span className="eyebrow">Curated navigation</span><h2>Shop by fragrance family</h2><p>Each family is stored as a related database collection and linked to its products.</p></div>{loading ? <LoadingState/> : error ? <ErrorState message={error}/> : <div className="family-grid">{families.map((family) => <Link className="family-card" key={family._id} to={`/shop?family=${family.slug}`}><img src={imageUrl(family.image)} alt=""/><div><h3>{family.name}</h3><p>{family.description}</p></div></Link>)}</div>}</div></section>
    <section className="section alt"><div className="container"><div className="section-head split"><div><span className="eyebrow">Boutique selection</span><h2>Featured perfumes</h2></div><Link className="text-link" to="/shop">View the full collection →</Link></div>{loading ? <LoadingState/> : error ? <ErrorState message={error}/> : <div className="product-grid">{products.map((product) => <ProductCard key={product._id} product={product}/>)}</div>}</div></section>
    <section className="section"><div className="container feature-strip"><article><span>01</span><h3>Live availability</h3><p>Stock quantities are read from MongoDB and checked again during checkout.</p></article><article><span>02</span><h3>Secure sessions</h3><p>Login, logout and baskets are managed on the Express server using persistent sessions.</p></article><article><span>03</span><h3>Order accuracy</h3><p>Confirmed purchases create an order and reduce each perfume’s database stock.</p></article></div></section>
  </>;
}
