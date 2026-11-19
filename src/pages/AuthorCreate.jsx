import { useState } from 'react';
import { sdk } from '@/services/sdk';
import { Link,useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import '@/theme.css';

export const route={path:'/authors/new',layout:'owner',access:'authenticated'};
export default function AuthorCreate(){
 const navigate=useNavigate(); const [saving,setSaving]=useState(false); const [f,setF]=useState({Name:'',email_c:'',phone_c:'',city_c:'',joined_date_c:'',book_count_c:0,author_id_c:''});
 const set=(k,v)=>setF({...f,[k]:v});
 async function save(e){e.preventDefault();setSaving(true);try{const r=await sdk.table('authors_c').create(f);if(r?.data?.length){toast.success('Author created');navigate('/authors');}else toast.error(r?.message||'Could not create author');}finally{setSaving(false);}}
 return <div className="page"><Link className="back-link" to="/authors">← Back to Authors</Link><div className="page-header"><div><h1>Add author</h1><p>Create a complete author profile.</p></div></div><form className="card panel" onSubmit={save}><div className="form-grid"><div className="field"><label htmlFor="name">Name</label><input id="name" value={f.Name} onChange={e=>set('Name',e.target.value)} required /></div><div className="field"><label htmlFor="email">Email</label><input id="email" type="email" value={f.email_c} onChange={e=>set('email_c',e.target.value)} required /></div><div className="field"><label htmlFor="phone">Phone</label><input id="phone" value={f.phone_c} onChange={e=>set('phone_c',e.target.value)} /></div><div className="field"><label htmlFor="city">City</label><input id="city" value={f.city_c} onChange={e=>set('city_c',e.target.value)} required /></div><div className="field"><label htmlFor="joined">Joined date</label><input id="joined" type="date" value={f.joined_date_c} onChange={e=>set('joined_date_c',e.target.value)} /></div><div className="field"><label htmlFor="count">Book count</label><input id="count" type="number" min="0" value={f.book_count_c} onChange={e=>set('book_count_c',Number(e.target.value))} /></div></div><div className="actions"><Link className="btn" to="/authors">Cancel</Link><button className="btn primary" type="submit" disabled={saving}>{saving?'Saving…':'Create author'}</button></div></form></div>;
}
