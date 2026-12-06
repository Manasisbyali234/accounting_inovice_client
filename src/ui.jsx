import React,{useEffect,useState} from 'react';
import * as XLSX from 'xlsx';
export const inr=n=>'₹'+(+n||0).toLocaleString('en-IN');
const BASE=import.meta.env.VITE_API_URL||'https://accounting-inovice-server.vercel.app';
export async function api(path,method='GET',body,form){
 const h={Authorization:'Bearer '+localStorage.token};if(body&&!form)h['Content-Type']='application/json';
 const r=await fetch(BASE+'/api'+path,{method,headers:h,body:form?body:body&&JSON.stringify(body)});
 if(r.status===401){localStorage.clear();window.location.reload();throw new Error('Session expired, please login again')}
 const ct=r.headers.get('content-type')||'';
 const d=ct.includes('application/json')?await r.json():{};
 if(!r.ok)throw new Error(d.error||`Server error (${r.status})`);return d}
export const today=()=>new Date().toISOString().slice(0,10);
export function useLoad(path,dep=0){const[d,set]=useState([]);useEffect(()=>{api(path).then(set).catch(()=>{})},[path,dep]);return d}
export function Form({fields,onSubmit,label='Save',children}){
 const[v,setV]=useState({}),[err,setErr]=useState('');
 return <form onSubmit={async e=>{e.preventDefault();try{await onSubmit(v);setV({});setErr('')}catch(x){setErr(x.message)}}}>
  {fields.map(f=>f.options&&!(f.options[0]==='')?<select key={f.name} required={f.req!==false} value={v[f.name]||''} onChange={e=>setV({...v,[f.name]:e.target.value})}>
    <option value="">{f.label}</option>{f.options.map(o=><option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}</select>
   :<>{f.options&&<datalist id={'dl-'+f.name}>{f.options.filter(Boolean).map(o=><option key={o} value={o}/>)}</datalist>}
    <input key={f.name} list={f.options?'dl-'+f.name:undefined} type={f.type||'text'} placeholder={f.label} title={f.label} required={f.req!==false&&f.type!=='file'}
     onChange={e=>setV({...v,[f.name]:f.type==='file'?e.target.files[0]:e.target.value})} value={f.type==='file'?undefined:v[f.name]||''}/></>
  )}
  {children}
  <button className="p">{label}</button><span className="err">{err}</span></form>}
export function Table({rows,cols,actions}){if(!rows?.length)return <p>No data</p>;cols=cols||Object.keys(rows[0]);
 const csv=()=>{const t=[cols,...rows.map(r=>cols.map(c=>r[c]))].map(r=>r.join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download='report.csv';a.click()};
 const xl=()=>{const ws=XLSX.utils.json_to_sheet(rows.map(r=>Object.fromEntries(cols.map(c=>[c,r[c]]))));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Report');XLSX.writeFile(wb,'report.xlsx')};
 return <><div className="table-toolbar"><button onClick={xl}>⬇ Excel</button><button onClick={csv}>⬇ CSV</button><button onClick={()=>print()}>🖨 Print</button></div>
  <div className="table-wrap"><table><thead><tr>{cols.map(c=><th key={c}>{c}</th>)}{actions&&<th>Actions</th>}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{cols.map(c=><td key={c}>{typeof r[c]==='number'?inr(r[c]):String(r[c]??'').slice(0,40)}</td>)}{actions&&<td>{actions(r)}</td>}</tr>)}</tbody></table></div></>
}
