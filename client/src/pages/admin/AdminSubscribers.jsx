import { useEffect, useState } from 'react';
import { api } from '../../api/http';
import LoadingState, { ErrorState } from '../../components/States';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function AdminSubscribers(){
  useDocumentTitle('Admin Subscribers');
  const [subscribers,setSubscribers]=useState([]); const [error,setError]=useState(''); const [loading,setLoading]=useState(true);
  useEffect(()=>{api('/admin/subscribers').then(d=>setSubscribers(d.subscribers)).catch(e=>setError(e.message)).finally(()=>setLoading(false))},[]);
  return <div className="admin-page"><div className="admin-title"><div><span className="eyebrow">Mailing list records</span><h2>Newsletter subscribers</h2></div><p>Subscription forms create or reactivate unique email records and preserve their acquisition source.</p></div>{error?<ErrorState message={error}/>:loading?<LoadingState/>:<div className="table-scroll"><table className="admin-table"><thead><tr><th>Email</th><th>Source</th><th>Status</th><th>Subscribed</th></tr></thead><tbody>{subscribers.map(s=><tr key={s._id}><td>{s.email}</td><td>{s.source}</td><td><span className={s.active?'status delivered':'status cancelled'}>{s.active?'active':'inactive'}</span></td><td>{new Date(s.createdAt).toLocaleString()}</td></tr>)}</tbody></table></div>}</div>
}
