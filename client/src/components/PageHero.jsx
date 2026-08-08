export default function PageHero({ eyebrow, title, children, compact = false }) {
  return <section className={compact ? 'page-hero compact' : 'page-hero'}><div className="container"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{children && <p>{children}</p>}</div></section>;
}
