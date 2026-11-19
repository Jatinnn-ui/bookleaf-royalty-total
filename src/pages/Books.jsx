import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import '@/theme.css';

export const route={path:'/books',layout:'owner',access:'authenticated'};
export const nav={label:'Books',icon:'BookOpen'};
const F=['Id','Name','book_id_c','author_c','genre_c','status_c','total_copies_sold_c','total_royalty_earned_c','royalty_paid_c','royalty_pending_c'];
export default function Books(){
 const [search,setSearch]=useState('');const [status,setStatus]=useState('');const {profile}=useProfile();
 const {data,loading,error,run}=useFetch(()=>{let q=sdk.table('books_c').select(F);if(search)q=q.where(window.ApperSDK.CoreSDK.contains('Name',search));if(status)q=q.where(window.ApperSDK.CoreSDK.eq('status_c',status));return q.fetch().then(r=>{if(!r.success)throw new Error(r.message);return r.data;});},[search,status]);
 const rows=data??[];
 return <div className="page"><div className="page-header"><div><h1>Books</h1><p>Catalogue, publication status, sales, and royalty balances.</p></div>{profile==='Admin_c'&&<Link className="btn primary" to="/books/new">Add book</Link>}</div><div className="card panel"><div className="toolbar"><input className="input" aria-label="Search books" placeholder="Search by title" value={search} onChange={e=>setSearch(e.target.value)} /><select className="select" aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>Published & Live</option><option>In Production - Cover Design</option><option>In Production - Typesetting</option></select></div>{error&&<div className="alert" role="alert">{error.message} <button className="btn small" onClick={run}>Retry</button></div>}<div className="table-wrap" aria-busy={loading}><table className="data-table"><thead><tr><th scope="col">Book</th><th scope="col">Status</th><th scope="col">Copies</th><th scope="col">Earned</th><th scope="col">Paid</th><th scope="col">Pending</th></tr></thead><tbody>{rows.map(b=><tr key={b.Id}><td data-label="Book"><Link className="back-link" to={'/books/'+b.Id}>{b.Name}</Link><div className="book-meta">{b.genre_c}</div></td><td data-label="Status"><span className={'status '+(b.status_c==='Published & Live'?'success':'neutral')}><span className="status-dot" />{b.status_c}</span></td><td data-label="Copies" className="numeric">{Number(b.total_copies_sold_c||0).toLocaleString('en-IN')}</td><td data-label="Earned" className="numeric">₹{Number(b.total_royalty_earned_c||0).toLocaleString('en-IN')}</td><td data-label="Paid" className="numeric">₹{Number(b.royalty_paid_c||0).toLocaleString('en-IN')}</td><td data-label="Pending" className="numeric">₹{Number(b.royalty_pending_c||0).toLocaleString('en-IN')}</td></tr>)}</tbody></table>{!rows.length&&<div className="empty"><strong>No books match these filters.</strong>Try another title or status.</div>}</div></div></div>;
}
