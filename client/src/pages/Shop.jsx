import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/http';
import PageHero from '../components/PageHero';
import ProductCard from '../components/ProductCard';
import LoadingState, { EmptyState, ErrorState } from '../components/States';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Shop() {
  useDocumentTitle('Shop');
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [families, setFamilies] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const queryString = useMemo(() => {
    const next = new URLSearchParams(params);
    next.set('limit', '8');
    return next.toString();
  }, [params]);
  useEffect(() => { api('/catalog/families').then((data) => setFamilies(data.families)).catch(() => {}); }, []);
  useEffect(() => {
    setLoading(true); setError('');
    api(`/catalog/products?${queryString}`).then((data) => { setProducts(data.products); setPagination(data.pagination); }).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [queryString]);
  function update(name, value) { const next = new URLSearchParams(params); if (value) next.set(name, value); else next.delete(name); if (name !== 'page') next.set('page', '1'); setParams(next); }
  return <><PageHero eyebrow="The fragrance room" title="Shop the collection">Search by name or note, filter by family, intensity and price, then sort the live database results.</PageHero><section className="section"><div className="container shop-layout"><aside className="filters"><h2>Refine</h2><label>Search<input type="search" value={params.get('q') || ''} onChange={(e) => update('q', e.target.value)} placeholder="Name, note or brand"/></label><label>Family<select value={params.get('family') || ''} onChange={(e) => update('family', e.target.value)}><option value="">All families</option>{families.map((family) => <option key={family._id} value={family.slug}>{family.name}</option>)}</select></label><label>Intensity<select value={params.get('intensity') || ''} onChange={(e) => update('intensity', e.target.value)}><option value="">Any intensity</option><option>Light</option><option>Soft</option><option>Medium</option><option>Bold</option><option>Varied</option></select></label><label>Maximum price<select value={params.get('maxPrice') || ''} onChange={(e) => update('maxPrice', e.target.value)}><option value="">No limit</option><option value="50">Up to £50</option><option value="70">Up to £70</option><option value="100">Up to £100</option><option value="130">Up to £130</option></select></label><label className="check-row"><input type="checkbox" checked={params.get('inStock') === 'true'} onChange={(e) => update('inStock', e.target.checked ? 'true' : '')}/><span>In stock only</span></label><button className="btn ghost full" type="button" onClick={() => setParams({})}>Reset filters</button></aside><div><div className="results-bar"><p><strong>{pagination.total}</strong> result{pagination.total === 1 ? '' : 's'}</p><label>Sort<select value={params.get('sort') || 'featured'} onChange={(e) => update('sort', e.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="rating">Customer rating</option><option value="priceAsc">Price: low to high</option><option value="priceDesc">Price: high to low</option><option value="name">Name A–Z</option></select></label></div>{loading ? <LoadingState label="Loading perfumes…"/> : error ? <ErrorState message={error}/> : products.length ? <><div className="product-grid two-three">{products.map((product) => <ProductCard key={product._id} product={product}/>)}</div>{pagination.pages > 1 && <div className="pagination">{Array.from({ length: pagination.pages }, (_, index) => index + 1).map((page) => <button className={page === pagination.page ? 'active' : ''} key={page} type="button" onClick={() => update('page', String(page))}>{page}</button>)}</div>}</> : <EmptyState title="No perfumes matched">Try removing a filter or searching for a different fragrance note.</EmptyState>}</div></div></section></>;
}
