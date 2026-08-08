export default function LoadingState({ label = 'Loading…' }) { return <div className="state-card" role="status"><div className="spinner"/><p>{label}</p></div>; }
export function ErrorState({ message, action }) { return <div className="state-card error-state"><h2>Something needs attention</h2><p>{message}</p>{action}</div>; }
export function EmptyState({ title = 'Nothing here yet', children, action }) { return <div className="state-card"><h2>{title}</h2>{children && <p>{children}</p>}{action}</div>; }
