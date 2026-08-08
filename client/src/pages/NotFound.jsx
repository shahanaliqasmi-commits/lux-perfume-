import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';
export default function NotFound(){useDocumentTitle('Page Not Found');return<section className="section"><div className="container state-card"><span className="eyebrow">404</span><h1>That page could not be found.</h1><p>The address may be incorrect or the content may have moved.</p><Link className="btn primary" to="/">Return home</Link></div></section>}
