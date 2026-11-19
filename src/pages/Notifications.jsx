import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { useFunction } from '@/hooks/useFunction';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';
import { formatLocalDate, DATE_FORMATS } from '@/utils/date';
import '@/theme.css';

export const route = { path: '/notifications', layout: 'owner', access: "profile === 'Admin_c'" };
export const nav = { label: 'Summary center', icon: 'Mail' };

const AF = ['Id', 'Name', 'email_c', 'author_id_c'];
const BF = ['Id', 'Name', 'author_c', 'royalty_pending_c', 'total_royalty_earned_c', 'royalty_paid_c', 'total_copies_sold_c'];
const LF = ['Id', 'Name', 'author_name_c', 'email_c', 'timestamp_c', 'status_c', 'log_id_c', 'message_c'];

export default function Notifications() {
  const { profile } = useProfile();
  const [selected, setSelected] = useState([]);
  const [sendingId, setSendingId] = useState('');
  const { invoke, loading: functionLoading } = useFunction(
    import.meta.env.VITE_GENERATE_ROYALTY_SUMMARY,
    { successMessage: 'Royalty summary sent.' }
  );

  const { data: authors } = useFetch(
    () => sdk.table('authors_c').select(AF).fetch().then(r => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }),
    []
  );

  const { data: books } = useFetch(
    () => sdk.table('books_c').select(BF).fetch().then(r => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }),
    []
  );

  const { data: logs, run: reloadLogs, loading: logsLoading } = useFetch(
    () => sdk.table('notification_logs_c').select(LF).orderByDesc('timestamp_c').limit(25, 0).fetch().then(r => {
      if (!r.success) throw new Error(r.message);
      return r.data;
    }),
    []
  );

  const queue = (authors ?? [])
    .map(author => {
      const authorBooks = (books ?? []).filter(book => book.author_c === author.author_id_c);
      return {
        ...author,
        pending: authorBooks.reduce((sum, book) => sum + Number(book.royalty_pending_c || 0), 0),
        books: authorBooks
      };
    })
    .filter(author => author.pending > 0);

  const selectedCount = selected.length;

  function toggleSelected(id) {
    setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  }

  function selectAll() {
    setSelected(selected.length === queue.length ? [] : queue.map(author => author.Id));
  }

  async function writeLog(author, status, message, logId) {
    await sdk.table('notification_logs_c').create({
      Name: author.Name + ' · ' + status,
      author_c: author.author_id_c,
      author_name_c: author.Name,
      email_c: author.email_c,
      timestamp_c: new Date().toISOString(),
      status_c: status,
      log_id_c: logId,
      message_c: message
    });
    reloadLogs();
  }

  async function sendOne(author) {
    setSendingId(author.Id);
    const logId = crypto.randomUUID();

    try {
      const result = await invoke({
        log_id: logId,
        author,
        books: author.books
      });

      if (!result) {
        await writeLog(author, 'Failed', 'The AI summary workflow did not return a successful response.', logId);
        return false;
      }

      await writeLog(
        author,
        'Success',
        'AI summary generated and forwarded to the n8n royalty-summary workflow.',
        result.log_id || logId
      );
      return true;
    } catch (error) {
      await writeLog(author, 'Failed', error?.message || 'Royalty summary workflow failed.', logId);
      toast.error('Summary failed for ' + author.Name);
      return false;
    } finally {
      setSendingId('');
    }
  }

  async function generateSelected() {
    if (!selected.length) return;

    const selectedAuthors = queue.filter(author => selected.includes(author.Id));

    for (const author of selectedAuthors) {
      await sendOne(author);
    }

    setSelected([]);
    toast.success(selectedAuthors.length + ' summary workflow' + (selectedAuthors.length === 1 ? '' : 's') + ' processed.');
  }

  if (profile !== 'Admin_c') {
    return (
      <div className="page">
        <div className="empty">
          <strong>Admin access required.</strong>
          This workflow is available only to BookLeaf administrators.
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>AI summary center</h1>
          <p>Generate accurate royalty summaries and send them through the configured n8n workflow.</p>
        </div>
      </div>

      <section className="card panel">
        <div className="summary-hero">
          <div>
            <span className="status info">
              <span className="status-dot" />
              AI workflow
            </span>
            <h2 className="panel-title">Generate & send AI summary</h2>
            <p className="panel-subtitle">
              The workflow receives the author’s real royalty records, generates structured AI copy,
              forwards it to n8n, and records Success or Failed history.
            </p>
          </div>
          <div className="summary-total">
            <span>Pending authors</span>
            <strong>{queue.length}</strong>
          </div>
        </div>

        <div className="toolbar">
          <button className="btn" type="button" onClick={selectAll} disabled={!queue.length}>
            {selected.length === queue.length && queue.length ? 'Clear selection' : 'Select all pending'}
          </button>
          <button
            className="btn primary"
            type="button"
            onClick={generateSelected}
            disabled={!selectedCount || functionLoading}
            aria-busy={functionLoading}
          >
            {functionLoading ? 'Processing…' : 'Generate & send selected (' + selectedCount + ')'}
          </button>
        </div>
      </section>

      <section className="card panel">
        <div className="section-heading">
          <div>
            <h2 className="panel-title">Pending royalty queue</h2>
            <p className="panel-subtitle">Only authors with an outstanding royalty balance appear here.</p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">
                  <input
                    type="checkbox"
                    checked={queue.length > 0 && selected.length === queue.length}
                    onChange={selectAll}
                    aria-label="Select all pending authors"
                  />
                </th>
                <th scope="col">Author</th>
                <th scope="col">Email</th>
                <th scope="col">Pending</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {queue.map(author => (
                <tr key={author.Id}>
                  <td data-label="Select">
                    <input
                      type="checkbox"
                      checked={selected.includes(author.Id)}
                      onChange={() => toggleSelected(author.Id)}
                      aria-label={'Select ' + author.Name}
                    />
                  </td>
                  <td data-label="Author">
                    <Link className="back-link" to={'/authors/' + author.Id}>{author.Name}</Link>
                  </td>
                  <td data-label="Email">{author.email_c}</td>
                  <td data-label="Pending" className="numeric">₹{author.pending.toLocaleString('en-IN')}</td>
                  <td data-label="Action">
                    <button
                      className="btn small"
                      type="button"
                      disabled={Boolean(sendingId) || functionLoading}
                      onClick={() => sendOne(author)}
                    >
                      {sendingId === author.Id ? 'Generating…' : 'Generate & send'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!queue.length && (
            <div className="empty">
              <strong>No authors with pending royalties.</strong>
              Everyone is currently paid within the available records.
            </div>
          )}
        </div>
      </section>

      <section className="card panel">
        <div className="section-heading">
          <div>
            <h2 className="panel-title">Notification history</h2>
            <p className="panel-subtitle">The latest 25 workflow attempts, including failures.</p>
          </div>
          <button className="btn small" type="button" onClick={reloadLogs} disabled={logsLoading}>
            {logsLoading ? 'Refreshing…' : 'Refresh history'}
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Author</th>
                <th scope="col">Timestamp</th>
                <th scope="col">Status</th>
                <th scope="col">Log ID</th>
                <th scope="col">Message</th>
              </tr>
            </thead>
            <tbody>
              {(logs ?? []).map(log => (
                <tr key={log.Id}>
                  <td data-label="Author">{log.author_name_c}</td>
                  <td data-label="Timestamp">
                    {log.timestamp_c ? formatLocalDate(log.timestamp_c, DATE_FORMATS.SHORT) : '—'}
                  </td>
                  <td data-label="Status">
                    <span className={'status ' + (log.status_c === 'Success' ? 'success' : 'danger')}>
                      <span className="status-dot" />
                      {log.status_c}
                    </span>
                  </td>
                  <td data-label="Log ID"><span className="mono">{log.log_id_c}</span></td>
                  <td data-label="Message">{log.message_c}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {!logs?.length && (
            <div className="empty">
              <strong>No notification history yet.</strong>
              Successful and failed summary attempts will appear here.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
