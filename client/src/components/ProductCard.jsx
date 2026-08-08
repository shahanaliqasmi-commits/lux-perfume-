import { Link } from 'react-router-dom';
import { imageUrl } from '../api/http';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const family = product.family?.name || 'Fragrance';
  return (
    <article className="product-card">
      <Link className="product-image" to={`/product/${product.slug}`}><img src={imageUrl(product.image)} alt={`${product.name} perfume bottle`}/>{product.compareAtPrice > product.price && <span className="sale-badge">Offer</span>}</Link>
      <div className="product-body">
        <div className="card-meta"><span className="badge">{family}</span><span aria-label={`${product.ratingAverage} out of 5 stars`}>★ {Number(product.ratingAverage || 0).toFixed(1)}</span></div>
        <h3><Link to={`/product/${product.slug}`}>{product.name}</Link></h3>
        <p>{product.shortDescription}</p>
        <div className="price-row"><strong>£{Number(product.price).toFixed(2)}</strong>{product.compareAtPrice > product.price && <del>£{Number(product.compareAtPrice).toFixed(2)}</del>}</div>
        <div className="product-actions"><button className="btn primary" type="button" disabled={product.stock < 1} onClick={() => add(product._id, 1)}>{product.stock < 1 ? 'Out of stock' : 'Add to basket'}</button><Link className="btn ghost" to={`/product/${product.slug}`}>Details</Link></div>
      </div>
    </article>
  );
}
