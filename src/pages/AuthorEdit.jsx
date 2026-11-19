import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link,useNavigate,useParams } from 'react-router-dom';
import { toast } from 'sonner';
import '@/theme.css';

export const route={path:'/authors/:id/edit',layout:'owner',access:'authenticated'};
const F=['Id','Name','email_c','phone_c','city_c','joined_date_c','book_count_c','author_id_c'];
export default function AuthorEdit(){
 const {id}=useParams();const navigate=useNavigate();const {data,loading}=useFetch(()=>sdk.table('authors_c').select(F).get(id).then(r=>r.data),[id]);const [form,setForm]=useState(null);const [saving,setSaving]=useState(false);
 if(loading)return <div className="page"><div className="card panel">Loading author record…</div></div>;if(!data)return <div className="page"><div className="empty"><strong>Author not found.</strong><Link className="btn" to="/authors">Back to Authors</Link></div></div>;
 const v=form??data;const set=(k,x)=>setForm({...v,[k]:x});
 async function save(e){e.preventDefault();setSaving(true);try{const r=await sdk.table('authors_c').update({Id:id,...v});if(r?.data?.length){toast.success('Author updated');navigate('/authors/'+id);}else toast.error(r?.message||'Could not update author');}finally{setSaving(false);}}
 return <div className="page"><Link className="back-link" to={'/authors/'+id}>← Back to author</Link><div className="page-header"><div><h1>Edit author</h1><p>Update author profile information.</p></div></div><form className="card panel" onSubmit={save}><div className="form-grid"><div className="field"><label htmlFor="name">Name</label><input id="name" value={v.Name} onChange={e=>set('Name',e.target.value)} required /></div><div className="field"><label htmlFor="email">Email</label><input id="email" type="email" value={v.email_c} onChange={e=>set('email_c',e.target.value)} required /></div><div className="field"><label htmlFor="phone">Phone</label><input id="phone" value={v.phone_c} onChange={e=>set('phone_c',e.target.value)} /></div><div className="field"><label htmlFor="city">City</label><input id="city" value={v.city_c} onChange={e=>set('city_c',e.target.value)} required /></div><div className="field"><label htmlFor="joined">Joined date</label><input id="joined" type="date" value={v.joined_date_c||''} onChange={e=>set('joined_date_c',e.target.value)} /></div><div className="field"><label htmlFor="count">Book count</label><input id="count" type="number" min="0" value={v.book_count_c} onChange={e=>set('book_count_c',Number(e.target.value))} /></div></div><div className="actions"><Link className="btn" to={'/authors/'+id}>Cancel</Link><button className="btn primary" disabled={saving}>{saving?'Saving…':'Save author'}</button></div></form></div>;
}
