import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, imageUrl } from '../api/http';
import { useAuth } from '../context/AuthContext';
import PageHero from '../components/PageHero';
import LoadingState, { ErrorState } from '../components/States';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Reviews() {
  useDocumentTitle('Reviews');
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]); const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ productId: '', rating: 5, title: '', comment: '' });
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true); setError('');
    try { const [reviewData, productData] = await Promise.all([api('/engagement/reviews?limit=20'), api('/catalog/products?limit=24')]); setReviews(reviewData.reviews); setProducts(productData.products); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function submit(event) {
    event.preventDefault(); setMessage('');
    try { const data = await api('/engagement/reviews', { method: 'POST', body: form }); setMessage(data.message); setForm({ productId: '', rating: 5, title: '', comment: '' }); }
    catch (err) { setMessage(err.message); }
  }
  return <><PageHero eyebrow="Customer perspectives" title="Reviews with moderation and purchase verification">Approved reviews are published from the database. New submissions enter a pending moderation queue.</PageHero><section className="section"><div className="container reviews-layout"><div><div className="section-head"><span className="eyebrow">Published feedback</span><h2>What customers are saying</h2></div>{loading ? <LoadingState/> : error ? <ErrorState message={error}/> : <div className="review-list">{reviews.map((review) => <article className="review-card" key={review._id}><div className="review-product"><img src={imageUrl(review.product.image)} alt=""/><div><strong>{review.product.name}</strong><span>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span></div></div><h3>{review.title}</h3><p>{review.comment}</p><footer><span>{review.user.firstName} {review.user.lastName}</span>{review.verifiedPurchase && <span className="verified">Verified purchase</span>}<time>{new Date(review.createdAt).toLocaleDateString()}</time></footer></article>)}</div>}</div><aside className="review-form-card"><span className="eyebrow">Share your experience</span><h2>Write a review</h2>{user ? <form onSubmit={submit}><label>Perfume<select required value={form.productId} onChange={(e) => setForm({...form, productId:e.target.value})}><option value="">Select a perfume</option>{products.map((product) => <option key={product._id} value={product._id}>{product.name}</option>)}</select></label><label>Rating<select value={form.rating} onChange={(e) => setForm({...form, rating:Number(e.target.value)})}>{[5,4,3,2,1].map((n)=><option key={n} value={n}>{n} star{n===1?'':'s'}</option>)}</select></label><label>Title<input required maxLength="100" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})}/></label><label>Review<textarea required rows="6" maxLength="1000" value={form.comment} onChange={(e)=>setForm({...form,comment:e.target.value})}/></label><button className="btn primary full" type="submit">Submit for moderation</button></form> : <p>Please <Link to="/login">sign in</Link> to submit a review.</p>}{message && <p className="form-note" role="status">{message}</p>}</aside></div></section></>;
}
