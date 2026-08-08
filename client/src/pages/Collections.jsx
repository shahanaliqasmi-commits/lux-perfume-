import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, imageUrl } from '../api/http';
import PageHero from '../components/PageHero';
import LoadingState, { ErrorState } from '../components/States';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Collections() {
  useDocumentTitle('Collections'); const [families, setFamilies] = useState([]); const [error, setError] = useState('');
  useEffect(() => { api('/catalog/families').then((d) => setFamilies(d.families)).catch((e) => setError(e.message)); }, []);
  return <><PageHero eyebrow="Scent architecture" title="Collections by fragrance family">Explore the database relationships between fragrance families and every perfume assigned to them.</PageHero><section className="section"><div className="container">{error ? <ErrorState message={error}/> : !families.length ? <LoadingState/> : <div className="collection-list">{families.map((family, index) => <article className="collection-row" key={family._id}><img src={imageUrl(family.image)} alt=""/><div><span className="eyebrow">Collection {String(index + 1).padStart(2, '0')}</span><h2>{family.name}</h2><p>{family.description}</p><Link className="btn secondary" to={`/shop?family=${family.slug}`}>Browse {family.name}</Link></div></article>)}</div>}</div></section></>;
}
