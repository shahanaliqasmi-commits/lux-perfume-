import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, imageUrl } from '../api/http';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import LoadingState, { ErrorState } from '../components/States';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function ProductDetail() {
  const { slug } = useParams(); const { add } = useCart();
  const [data, setData] = useState(null); const [quantity, setQuantity] = useState(1); const [error, setError] = useState('');
  useDocumentTitle(data?.product?.name || 'Perfume details');
  useEffect(() => { setData(null); setError(''); api(`/catalog/products/${slug}`).then(setData).catch((err) => setError(err.message)); }, [slug]);
  if (error) return <section className="section"><div className="container"><ErrorState message={error} action={<Link className="btn primary" to="/shop">Return to shop</Link>}/></div></section>;
  if (!data) return <LoadingState label="Preparing fragrance details…"/>;
  const { product, related } = data;
  return <><section className="section product-detail"><div className="container detail-grid"><div className="detail-image"><img src={imageUrl(product.image)} alt={`${product.name} perfume bottle`}/></div><div><span className="eyebrow">{product.family.name} · {product.concentration}</span><h1>{product.name}</h1><p className="lead">{product.shortDescription}</p><div className="rating-line"><span>★ {Number(product.ratingAverage).toFixed(1)}</span><span>{product.ratingCount} ratings</span><span>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span></div><div className="detail-price">£{Number(product.price).toFixed(2)} {product.compareAtPrice > product.price && <del>£{Number(product.compareAtPrice).toFixed(2)}</del>}</div><p>{product.description}</p><dl className="spec-grid"><div><dt>House</dt><dd>{product.brand}</dd></div><div><dt>Size</dt><dd>{product.sizeMl}ml</dd></div><div><dt>Intensity</dt><dd>{product.intensity}</dd></div><div><dt>Profile</dt><dd>{product.gender}</dd></div></dl><div className="buy-row"><label>Quantity<input type="number" min="1" max={Math.min(20, product.stock)} value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}/></label><button className="btn primary" type="button" disabled={product.stock < 1} onClick={() => add(product._id, quantity)}>{product.stock ? 'Add to basket' : 'Out of stock'}</button></div></div></div></section><section className="section alt"><div className="container"><div className="section-head"><span className="eyebrow">Composition</span><h2>Fragrance notes</h2></div><div className="notes-grid"><article><h3>Top notes</h3><p>{product.notes.top.join(' · ')}</p></article><article><h3>Heart notes</h3><p>{product.notes.heart.join(' · ')}</p></article><article><h3>Base notes</h3><p>{product.notes.base.join(' · ')}</p></article></div></div></section>{related.length > 0 && <section className="section"><div className="container"><div className="section-head"><span className="eyebrow">Continue exploring</span><h2>Related scents</h2></div><div className="product-grid">{related.map((item) => <ProductCard key={item._id} product={item}/>)}</div></div></section>}</>;
}
