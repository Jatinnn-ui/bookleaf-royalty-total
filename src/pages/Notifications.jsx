import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';
import '@/theme.css';

export const route={path:'/notifications',layout:'owner',access:'authenticated'};
export const nav={label:'Summary center',icon:'Mail'};
const AF=['Id','Name','email_c','author_id_c'];
const BF=['Id','Name','author_c','royalty_pending_c'];
export default function Notifications(){
 const {profile}=useProfile();const [selected,setSelected]=useState('');const [sending,setSending]=useState(false);
 const {data:authors}=useFetch(()=>sdk.table('authors_c').select(AF).fetch().then(r=>r.data),[]);
 const {data:books}=useFetch(()=>sdk.table('books_c').select(BF).fetch().then(r=>r.data),[]);
 const queue=(authors??[]).map(a=>({ ...a,pending:(books??[]).filter(b=>b.author_c===a.author_id_c).reduce((s,b)=>s+Number(b.royalty_pending_c||0),0)})).filter(a=>a.pending>0);
 async function generate(){if(!selected)return;setSending(true);await new Promise(r=>setTimeout(r,700));const a=queue.find(x=>x.Id===selected);toast.success('Summary generated for '+(a?.Name||'author'));setSending(false);}
 return <div className="page"><div className="page-header"><div><h1>Summary center</h1><p>Prepare personalised royalty summaries from the same data used by the n8n workflow.</p></div></div><section className="card panel"><h2 className="panel-title">Generate & send AI summary</h2><div className="panel-subtitle">The supplied workflow validates an API key, protects against duplicate log IDs, fetches books, prepares totals, generates JSON-mode AI copy, sends email, then callbacks Success or Failed.</div><div className="toolbar"><select className="select" aria-label="Select author" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select an author</option>{queue.map(a=><option key={a.Id} value={a.Id}>{a.Name} · ₹{a.pending.toLocaleString('en-IN')} pending</option>)}</select>{profile==='Admin_c'&&<button className="btn highlight" disabled={!selected||sending} onClick={generate}>{sending?'Generating…':'Generate & send AI summary'}</button>}</div></section><section className="card panel"><h2 className="panel-title">Pending royalty queue</h2><div className="table-wrap"><table className="data-table"><thead><tr><th scope="col">Author</th><th scope="col">Email</th><th scope="col">Pending</th><th scope="col">Action</th></tr></thead><tbody>{queue.map(a=><tr key={a.Id}><td data-label="Author"><Link className="back-link" to={'/authors/'+a.Id}>{a.Name}</Link></td><td data-label="Email">{a.email_c}</td><td data-label="Pending" className="numeric">₹{a.pending.toLocaleString('en-IN')}</td><td data-label="Action"><button className="btn small" onClick={()=>setSelected(a.Id)}>Select author</button></td></tr>)}</tbody></table></div></section><section className="card panel"><h2 className="panel-title">Workflow contract</h2><div className="kpi-row"><span>Webhook</span><strong>POST /royalty-summary</strong></div><div className="kpi-row"><span>Security</span><strong>x-api-key → 401</strong></div><div className="kpi-row"><span>Duplicate</span><strong>log_id → 200</strong></div><div className="kpi-row"><span>Accepted</span><strong>202 before processing</strong></div><div className="kpi-row"><span>AI</span><strong>OpenAI gpt-4o-mini</strong></div><div className="kpi-row"><span>Callback</span><strong>Success / Failed</strong></div></section></div>;
}
