import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import { StatsSkeleton } from '@/components/PageSkeleton';
import '@/theme.css';

export const route = { path: '/', layout: 'owner', access: 'authenticated' };
export const nav = { label: 'Dashboard', icon: 'LayoutDashboard' };

const AF = ['Id','Name','city_c','book_count_c'];
const BF = ['Id','Name','status_c','total_copies_sold_c','total_royalty_earned_c','royalty_paid_c','royalty_pending_c'];

export default function Home() {
  const {data: authors, loading: al} = useFetch(() => sdk.table('authors_c').select(AF).fetch().then(r => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const {data: books, loading: bl} = useFetch(() => sdk.table('books_c').select(BF).fetch().then(r => { if (!r.success) throw new Error(r.message); return r.data; }), []);
  const rows = books ?? [];
  const earned = rows.reduce((s,b) => s + Number(b.total_royalty_earned_c || 0), 0);
  const paid = rows.reduce((s,b) => s + Number(b.royalty_paid_c || 0), 0);
  const pending = rows.reduce((s,b) => s + Number(b.royalty_pending_c || 0), 0);
  const copies = rows.reduce((s,b) => s + Number(b.total_copies_sold_c || 0), 0);
  const attention = rows.filter(b => Number(b.royalty_pending_c || 0) > 0).sort((a,b) => Number(b.royalty_pending_c || 0) - Number(a.royalty_pending_c || 0)).slice(0,5);
  return (
    <div className="page">
      <div className="page-header"><div><h1>Royalty overview</h1><p>See what BookLeaf has earned, paid, and still owes.</p></div><div className="actions"><Link className="btn primary" to="/authors">View authors</Link><Link className="btn" to="/books">View books</Link></div></div>
      {(al || bl) && !authors && !books ? <StatsSkeleton count={4} /> : <>
        <section className="stat-grid" aria-label="Royalty totals">
          <article className="card stat-card"><div className="stat-label">Total earned</div><div className="stat-value">₹{earned.toLocaleString('en-IN')}</div><div className="stat-sub">Across 18 supplied books</div><div className="watermark" aria-hidden="true">₹</div></article>
          <article className="card stat-card"><div className="stat-label">Royalty paid</div><div className="stat-value success">₹{paid.toLocaleString('en-IN')}</div><div className="stat-sub">{copies.toLocaleString('en-IN')} copies sold</div><div className="watermark" aria-hidden="true">✓</div></article>
          <article className="card stat-card"><div className="stat-label">Pending</div><div className="stat-value warning">₹{pending.toLocaleString('en-IN')}</div><div className="stat-sub">Outstanding royalty balance</div><div className="watermark" aria-hidden="true">◷</div></article>
          <article className="card stat-card"><div className="stat-label">Authors</div><div className="stat-value">{(authors ?? []).length}</div><div className="stat-sub">10 supplied author records</div><div className="watermark" aria-hidden="true">✦</div></article>
        </section>
        <section className="panel-grid">
          <article className="card panel"><h2 className="panel-title">What needs attention</h2><div className="panel-subtitle">Highest pending balances first.</div><div className="book-list">{attention.map(b => <Link className="book-row" key={b.Id} to={'/books/' + b.Id}><div><div className="book-title">{b.Name}</div><div className="book-meta">{Number(b.total_copies_sold_c || 0).toLocaleString('en-IN')} copies sold</div></div><strong>₹{Number(b.royalty_pending_c || 0).toLocaleString('en-IN')}</strong></Link>)}</div></article>
          <article className="card panel"><h2 className="panel-title">n8n workflow</h2><div className="panel-subtitle">The UI follows the supplied royalty-summary automation.</div><div className="kpi-row"><span>Security</span><strong>x-api-key</strong></div><div className="kpi-row"><span>Idempotency</span><strong>log_id</strong></div><div className="kpi-row"><span>AI</span><strong>GPT-4o-mini</strong></div><div className="kpi-row"><span>Callback</span><strong>Success / Failed</strong></div><Link className="btn highlight" to="/notifications">Open summary center</Link></article>
        </section>
      </>}
    </div>
  );
}
