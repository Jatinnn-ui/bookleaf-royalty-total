import { useState } from 'react';
import { useFetch } from '@/hooks/useFetch';
import { sdk } from '@/services/sdk';
import { Link } from 'react-router-dom';
import { useProfile } from '@/hooks/useProfile';
import '@/theme.css';

export const route = { path: '/authors', layout: 'owner', access: 'authenticated' };
export const nav = { label: 'Authors', icon: 'Users' };
const FIELDS = ['Id','Name','email_c','phone_c','city_c','joined_date_c','book_count_c','author_id_c'];

export default function Authors() {
  const [search,setSearch] = useState('');
  const [city,setCity] = useState('');
  const {profile} = useProfile();
  const {data,loading,error,run} = useFetch(() => {
    let q = sdk.table('authors_c').select(FIELDS);
    if (search) q = q.where(window.ApperSDK.CoreSDK.contains('Name', search));
    return q.fetch().then(r => { if (!r.success) throw new Error(r.message); return r.data; });
  }, [search]);
  const rows = (data ?? []).filter(a => !city || a.city_c === city);
  const cities = [...new Set((data ?? []).map(a => a.city_c))].sort();
  return (
    <div className="page">
      <div className="page-header"><div><h1>Authors</h1><p>Review author accounts and royalty exposure.</p></div>{profile === 'Admin_c' && <Link className="btn primary" to="/authors/new">Add author</Link>}</div>
      <div className="card panel"><div className="toolbar"><input className="input" aria-label="Search authors" placeholder="Search by author name" value={search} onChange={e => setSearch(e.target.value)} /><select className="select" aria-label="Filter by city" value={city} onChange={e => setCity(e.target.value)}><option value="">All cities</option>{cities.map(c => <option key={c}>{c}</option>)}</select></div>{error && <div className="alert" role="alert">{error.message} <button className="btn small" onClick={run}>Retry</button></div>}<div className="table-wrap" aria-busy={loading}><table className="data-table"><thead><tr><th scope="col">Author</th><th scope="col">City</th><th scope="col">Books</th><th scope="col">Joined</th><th scope="col">Contact</th></tr></thead><tbody>{rows.map(a => <tr key={a.Id}><td data-label="Author"><Link className="back-link" to={'/authors/' + a.Id}>{a.Name}</Link></td><td data-label="City">{a.city_c}</td><td data-label="Books" className="numeric">{a.book_count_c}</td><td data-label="Joined">{a.joined_date_c}</td><td data-label="Contact">{a.email_c}<br />{a.phone_c}</td></tr>)}</tbody></table>{!rows.length && <div className="empty"><strong>No authors match these filters.</strong>Try a different name or city.</div>}</div></div>
    </div>
  );
}
