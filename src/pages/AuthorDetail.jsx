import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';
import '@/theme.css';

export const route = { path: '/authors/:id', layout: 'owner', access: 'authenticated' };
const AF=['Id','Name','email_c','phone_c','city_c','joined_date_c','book_count_c','author_id_c'];
const BF=['Id','Name','author_c','status_c','total_copies_sold_c','total_royalty_earned_c','royalty_paid_c','royalty_pending_c'];

export default function AuthorDetail() {
  const {id}=useParams(); const navigate=useNavigate(); const {profile}=useProfile(); const [deleting,setDeleting]=useState(false);
  const {data:author,loading,error}=useFetch(()=>sdk.table('authors_c').select(AF).get(id).then(r=>r.data),[id]);
  const {data:books}=useFetch(()=>author?sdk.table('books_c').select(BF).where(window.ApperSDK.CoreSDK.eq('author_c',author.author_id_c)).fetch().then(r=>r.data):Promise.resolve([]),[author?.author_id_c]);
  if(loading) return <div className="page"><div className="card panel">Loading author record…</div></div>;
  if(error) return <div className="page"><div className="alert" role="alert">{error.message}</div></div>;
  if(!author) return <div className="page"><div className="empty"><strong>Author not found.</strong><Link className="btn" to="/authors">Back to Authors</Link></div></div>;
  const earned=(books??[]).reduce((s,b)=>s+Number(b.total_royalty_earned_c||0),0);
  const paid=(books??[]).reduce((s,b)=>s+Number(b.royalty_paid_c||0),0);
  const pending=(books??[]).reduce((s,b)=>s+Number(b.royalty_pending_c||0),0);
  async function removeAuthor(){if(!window.confirm('Delete author '+author.Name+'?'))return;setDeleting(true);try{const r=await sdk.table('authors_c').remove(author.Id);if(r?.data?.length){toast.success('Author deleted');navigate('/authors');}else toast.error(r?.message||'Author could not be deleted');}finally{setDeleting(false);}}
  return <div className="page"><Link className="back-link" to="/authors">← Back to Authors</Link><div className="page-header"><div><h1>{author.Name}</h1><p>{author.city_c} · {author.author_id_c}</p></div>{profile==='Admin_c'&&<div className="actions"><Link className="btn" to={'/authors/'+author.Id+'/edit'}>Edit author</Link><button className="btn danger" disabled={deleting} onClick={removeAuthor}>{deleting?'Deleting…':'Delete author'}</button></div>}</div><section className="stat-grid"><article className="card stat-card"><div className="stat-label">Earned</div><div className="stat-value">₹{earned.toLocaleString('en-IN')}</div></article><article className="card stat-card"><div className="stat-label">Paid</div><div className="stat-value success">₹{paid.toLocaleString('en-IN')}</div></article><article className="card stat-card"><div className="stat-label">Pending</div><div className="stat-value warning">₹{pending.toLocaleString('en-IN')}</div></article><article className="card stat-card"><div className="stat-label">Books</div><div className="stat-value">{author.book_count_c}</div></article></section><section className="card panel"><h2 className="panel-title">Author details</h2><dl className="detail-grid"><div className="detail-item"><dt>Email</dt><dd>{author.email_c}</dd></div><div className="detail-item"><dt>Phone</dt><dd>{author.phone_c}</dd></div><div className="detail-item"><dt>Joined</dt><dd>{author.joined_date_c}</dd></div></dl></section><section className="card panel"><h2 className="panel-title">Books and royalties</h2><div className="book-list">{(books??[]).map(b=><Link className="book-row" key={b.Id} to={'/books/'+b.Id}><div><div className="book-title">{b.Name}</div><div className="book-meta">{b.status_c} · {Number(b.total_copies_sold_c||0).toLocaleString('en-IN')} copies</div></div><strong>₹{Number(b.royalty_pending_c||0).toLocaleString('en-IN')} pending</strong></Link>)}</div></section></div>;
}
