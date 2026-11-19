import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { StatsSkeleton } from '@/components/PageSkeleton';
import '@/theme.css';

export const route = { path: '/', layout: 'owner', access: 'authenticated' };
export const nav = { label: 'Dashboard', icon: 'LayoutDashboard' };

const AF = ['Id', 'Name', 'city_c', 'book_count_c'];
const BF = ['Id', 'Name', 'author_c', 'status_c', 'total_copies_sold_c', 'total_royalty_earned_c', 'royalty_paid_c', 'royalty_pending_c'];

export default function Home() {
  const { profile } = useProfile();
  const { data: authors, loading: authorsLoading } = useFetch(
    () => sdk.table('authors_c').select(AF).fetch().then(r => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }),
    []
  );
  const { data: books, loading: booksLoading } = useFetch(
    () => sdk.table('books_c').select(BF).fetch().then(r => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }),
    []
  );

  const rows = books ?? [];
  const earned = rows.reduce((sum, book) => sum + Number(book.total_royalty_earned_c || 0), 0);
  const paid = rows.reduce((sum, book) => sum + Number(book.royalty_paid_c || 0), 0);
  const pending = rows.reduce((sum, book) => sum + Number(book.royalty_pending_c || 0), 0);
  const copies = rows.reduce((sum, book) => sum + Number(book.total_copies_sold_c || 0), 0);
  const attention = rows
    .filter(book => Number(book.royalty_pending_c || 0) > 0)
    .sort((a, b) => Number(b.royalty_pending_c || 0) - Number(a.royalty_pending_c || 0))
    .slice(0, 5);

  const title = profile === 'Admin_c' ? 'Royalty overview' : 'My royalty overview';
  const description = profile === 'Admin_c'
    ? 'See what BookLeaf has earned, paid, and still owes.'
    : 'Track your books, royalty earnings, and pending payouts.';

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="actions">
          {profile === 'Admin_c' && <Link className="btn primary" to="/authors">View authors</Link>}
          <Link className="btn" to="/books">{profile === 'Admin_c' ? 'View books' : 'My books'}</Link>
        </div>
      </div>

      {(authorsLoading || booksLoading) && !authors && !books ? (
        <StatsSkeleton count={4} />
      ) : (
        <>
          <section className="stat-grid" aria-label="Royalty totals">
            <article className="card stat-card">
              <div className="stat-label">Total earned</div>
              <div className="stat-value">₹{earned.toLocaleString('en-IN')}</div>
              <div className="stat-sub">Across the available book records</div>
              <div className="watermark" aria-hidden="true">₹</div>
            </article>
            <article className="card stat-card">
              <div className="stat-label">Royalty paid</div>
              <div className="stat-value success">₹{paid.toLocaleString('en-IN')}</div>
              <div className="stat-sub">{copies.toLocaleString('en-IN')} copies sold</div>
              <div className="watermark" aria-hidden="true">✓</div>
            </article>
            <article className="card stat-card">
              <div className="stat-label">Pending</div>
              <div className="stat-value warning">₹{pending.toLocaleString('en-IN')}</div>
              <div className="stat-sub">Outstanding royalty balance</div>
              <div className="watermark" aria-hidden="true">◷</div>
            </article>
            <article className="card stat-card">
              <div className="stat-label">{profile === 'Admin_c' ? 'Authors' : 'Books'}</div>
              <div className="stat-value">{profile === 'Admin_c' ? (authors ?? []).length : rows.length}</div>
              <div className="stat-sub">{profile === 'Admin_c' ? 'Author records' : 'Book records'}</div>
              <div className="watermark" aria-hidden="true">✦</div>
            </article>
          </section>

          <section className="panel-grid">
            <article className="card panel">
              <h2 className="panel-title">What needs attention</h2>
              <div className="panel-subtitle">Highest pending balances first.</div>
              <div className="book-list">
                {attention.map(book => (
                  <Link className="book-row" key={book.Id} to={'/books/' + book.Id}>
                    <div>
                      <div className="book-title">{book.Name}</div>
                      <div className="book-meta">
                        {Number(book.total_copies_sold_c || 0).toLocaleString('en-IN')} copies sold
                      </div>
                    </div>
                    <strong>₹{Number(book.royalty_pending_c || 0).toLocaleString('en-IN')}</strong>
                  </Link>
                ))}
                {!attention.length && (
                  <div className="empty">
                    <strong>No pending royalties.</strong>
                    There is nothing requiring attention in the available records.
                  </div>
                )}
              </div>
            </article>

            {profile === 'Admin_c' ? (
              <article className="card panel">
                <h2 className="panel-title">AI summary workflow</h2>
                <div className="panel-subtitle">Generate and send personalised royalty summaries for authors with pending balances.</div>
                <div className="kpi-row"><span>AI</span><strong>GPT-4o-mini</strong></div>
                <div className="kpi-row"><span>Delivery</span><strong>n8n webhook</strong></div>
                <div className="kpi-row"><span>History</span><strong>Success / Failed</strong></div>
                <Link className="btn primary" to="/notifications">Open AI summary center</Link>
              </article>
            ) : (
              <article className="card panel">
                <h2 className="panel-title">Royalty status</h2>
                <div className="kpi-row"><span>Paid</span><strong>Green · fully paid</strong></div>
                <div className="kpi-row"><span>Pending</span><strong>Yellow · normal cycle</strong></div>
                <div className="kpi-row"><span>Overdue</span><strong>Red · over 90 days</strong></div>
                <Link className="btn" to="/books">View my books</Link>
              </article>
            )}
          </section>
        </>
      )}
    </div>
  );
}
