import { Outlet } from 'react-router-dom';
import AdminNav from '../../components/AdminNav';
import PageHero from '../../components/PageHero';

export default function AdminLayout(){return<><PageHero compact eyebrow="Administration" title="Luxe Perfume control centre">Protected tools for analytics, catalogues, stock, orders, moderation and customer support.</PageHero><section className="section admin-section"><div className="container"><AdminNav/><Outlet/></div></section></>}
