import React,{useEffect,useState} from 'react';
import {BarChart,Bar,LineChart,Line,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts';
import {api,inr,useLoad,Form,Table} from './ui.jsx';
import {PaymentVouchers} from './vouchers.jsx';
import * as XLSX from 'xlsx';
const API_BASE=import.meta.env.VITE_API_URL||'https://accounting-inovice-server.vercel.app';
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CSS='<style>body{font-family:sans-serif;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:6px;text-align:left}</style>';
async function openDoc(build){const w=window.open('');w.document.write('Loading…');
 try{const html=await build();w.document.open();w.document.write(html);w.document.close();setTimeout(()=>w.print(),300)}catch(e){w.close();alert(e.message)}}

export const printInvoice=id=>openDoc(async()=>{const[i,s]=await Promise.all([api('/invoices/'+id),api('/settings')]);
 return CSS+`<h2>${esc(s.company||'Company')}</h2><p>${esc(s.address)}<br>GSTIN: ${esc(s.gstin)}</p><h3>${i.kind==='sales'?'Tax Invoice':'Purchase Invoice'} ${esc(i.number)}</h3>
 <p>Date: ${esc(i.date?.slice(0,10))} &nbsp; Due: ${esc(i.dueDate?.slice(0,10))}<br>${i.kind==='sales'?'Bill to':'Supplier'}: ${esc(i.party?.name)}<br>${esc(i.party?.address)} ${esc(i.party?.gstin)}</p>
 <table><tr><th>Description</th><th>Amount</th></tr><tr><td>${esc(i.description||i.salesType||'')}${i.qty?` (${i.qty} × ${i.rate})`:''}</td><td>${inr(i.amount)}</td></tr><tr><td>GST</td><td>${inr(i.tax)}</td></tr>
 <tr><th>Total</th><th>${inr(i.total)}</th></tr><tr><td>Paid</td><td>${inr(i.paid)}</td></tr><tr><td>Balance</td><td>${inr(i.total-i.paid)}</td></tr></table>
 ${i.companyExpenses?.length?`<h4>Company Expenses</h4><ul>${i.companyExpenses.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}
 ${i.signedBy?(()=>{const d=new Date(i.signedAt);const pad=n=>String(n).padStart(2,"0");const ts=d.getFullYear()+"."+pad(d.getMonth()+1)+"."+pad(d.getDate())+" "+pad(d.getHours())+":"+pad(d.getMinutes())+":"+pad(d.getSeconds())+" +05'30'";return `<p style="font-family:monospace;font-size:12px;line-height:1.8">Chidanand Mudakavi<br>Digitally signed by: Chidanand Mudakavi<br>Date: ${ts}</p><p style="font-family:sans-serif;font-size:13px;font-weight:700;color:#111;margin:4px 0"><strong>Authorised signatory: ${esc(i.signedBy)}</strong> &nbsp; ${ts}</p>`;})():'<p>(unsigned)</p>'}`});

const printVoucher=v=>openDoc(async()=>{const s=await api('/settings');
 return CSS+`<h2>${esc(s.company||'Company')}</h2><h3>${esc(v.voucherType.toUpperCase())} VOUCHER ${esc(v.voucherNo)}</h3><p>Date: ${esc(v.date?.slice(0,10))} &nbsp; Ref: ${esc(v.ref)}<br>${esc(v.narration)}</p>
 <table><tr><th>Account</th><th>Party</th><th>Debit</th><th>Credit</th></tr>${v.lines.map(l=>`<tr><td>${esc(l.account?.name)}</td><td>${esc(l.party?.name)}</td><td>${l.debit?inr(l.debit):''}</td><td>${l.credit?inr(l.credit):''}</td></tr>`).join('')}</table>
 <br><br><table style="border:0"><tr><td style="border:0">Prepared by</td><td style="border:0">Authorised by</td><td style="border:0">Received by</td></tr></table>`});

export function Vouchers(){
 const[tab,setTab]=useState('payment');
 const[type,setType]=useState(''),[n,setN]=useState(0),rows=useLoad('/vouchers?type='+type,n);
 const rev=async v=>{if(confirm('Reverse '+v.voucherNo+'?'))try{await api(`/entries/${v._id}/reverse`,'POST');setN(n+1)}catch(e){alert(e.message)}};
 return <>
  <div className="sub-tabs" style={{marginBottom:14}}>
   <button className={tab==='payment'?'on':''} onClick={()=>setTab('payment')}>💳 Payment Vouchers</button>
   <button className={tab==='journal'?'on':''} onClick={()=>setTab('journal')}>📒 Journal / Accounting Entries</button>
  </div>
  {tab==='payment'&&<PaymentVouchers/>}
  {tab==='journal'&&<>
   <select value={type} onChange={e=>setType(e.target.value)}><option value="">All vouchers</option>{['sales','purchase','receipt','payment','expense','refund','transfer','reversal'].map(t=><option key={t}>{t}</option>)}</select>
   <Table rows={Array.isArray(rows)?rows.map(v=>({...v,date:v.date?.slice(0,10),amount:v.lines.reduce((t,l)=>t+l.debit,0)})):[]} cols={['voucherNo','date','voucherType','ref','amount']}
    actions={v=><><button onClick={()=>printVoucher(v)}>Print</button>{['expense','transfer'].includes(v.voucherType)&&<button onClick={()=>rev(v)}>Reverse</button>}</>}/>
  </>}
 </>}

const UOM_OPTIONS=['Nos','Kg','Litre','Hours','Days','Box','Meter','Pcs','Set','Pair','Dozen','Quintal','MT','Gram','ML','Sq.Ft','Sq.Mt','Running Ft'];
const RATE_FROM=['Fixed','Negotiable','Contract'];
const ITEM_PREFIXES=['Mr.','Mrs.','Ms.','Dr.','Prof.'];
const EMPTY_ITEM={name:'',prefix:'',hsnSac:'',unit:'',kind:'product',rate:'',rateFrom:'fixed',description:'',gstRate:'',cgst:'',sgst:'',igst:'',isActive:true};
function FF({label,children}){return <div style={{display:'flex',flexDirection:'column',gap:3}}><label style={{fontSize:11,color:'#6b7280',fontWeight:500}}>{label}</label>{children}</div>;}

export function Items({canAdd=true,canEdit=true}){
 const[n,setN]=useState(0),R=()=>setN(c=>c+1);
 const[all,setAll]=useState([]),[mode,setMode]=useState('list'),[editing,setEditing]=useState(null);
 const[v,setV]=useState(EMPTY_ITEM),[err,setErr]=useState('');
 useEffect(()=>{api('/items').then(setAll).catch(()=>{})},[n]);
 const set=(k,val)=>setV(p=>({...p,[k]:val}));
 const setGst=val=>{
  const g=parseFloat(val)||0;
  const half=+(g/2).toFixed(2);
  setV(p=>({...p,gstRate:val,cgst:half,sgst:half,igst:g}));
 };
 const startAdd=()=>{setV(EMPTY_ITEM);setEditing(null);setErr('');setMode('form');};
 const startEdit=i=>{setV({...EMPTY_ITEM,...i});setEditing(i);setErr('');setMode('form');};
 const submit=async e=>{
  e.preventDefault();setErr('');
  if(!v.name.trim()){setErr('Item name is required');return;}
  try{
   if(editing)await api('/items/'+editing._id,'PUT',v);
   else await api('/items','POST',v);
   R();setMode('list');
  }catch(x){setErr(x.message);}
 };

 const inp2={width:'100%',padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,boxSizing:'border-box'};
 const sel2={...inp2,background:'#fff'};
 const row2={display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px 20px',marginBottom:12};

 if(mode==='form') return(
  <>
   <h3 style={{marginBottom:16}}>{editing?'Edit Item':'Add Item'}</h3>
   <form onSubmit={submit} style={{maxWidth:860}}>

    {/* ── Item Details card ── */}
    <div style={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:10,marginBottom:16,overflow:'hidden'}}>
     <div style={{background:'#f8fafc',borderBottom:'1px solid #e2e8f0',padding:'12px 20px'}}>
      <span style={{fontWeight:700,fontSize:15,color:'#1e293b'}}>Item Details</span>
     </div>
     <div style={{padding:'20px 24px'}}>
      <div style={row2}>
       <FF label="Firm Name *"><input style={inp2} value={v.name} onChange={e=>set('name',e.target.value)} placeholder="Firm name" required/></FF>
       <FF label="Prefix"><select style={sel2} value={v.prefix} onChange={e=>set('prefix',e.target.value)}><option value="">— None —</option>{ITEM_PREFIXES.map(p=><option key={p} value={p}>{p}</option>)}</select></FF>
      </div>
      <div style={row2}>
       <FF label="HSN / SAC Code"><input style={inp2} value={v.hsnSac} onChange={e=>set('hsnSac',e.target.value)} placeholder="e.g. 3004 or 998314"/></FF>
       <FF label="UOM"><select style={sel2} value={v.unit} onChange={e=>set('unit',e.target.value)}><option value="">Select</option>{UOM_OPTIONS.map(u=><option key={u} value={u}>{u}</option>)}</select></FF>
      </div>
      <div style={row2}>
       <FF label="Is Good or Service"><select style={sel2} value={v.kind} onChange={e=>set('kind',e.target.value)}><option value="product">Good (Product)</option><option value="service">Service</option></select></FF>
       <FF label="Rate / Unit"><input style={inp2} type="number" value={v.rate} onChange={e=>set('rate',e.target.value)} placeholder="0.00"/></FF>
      </div>
      <div style={row2}>
       <FF label="Rate From"><select style={sel2} value={v.rateFrom} onChange={e=>set('rateFrom',e.target.value)}>{RATE_FROM.map(r=><option key={r} value={r.toLowerCase()}>{r}</option>)}</select></FF>
       <FF label="Is Active"><select style={sel2} value={v.isActive?'yes':'no'} onChange={e=>set('isActive',e.target.value==='yes')}><option value="yes">Yes</option><option value="no">No</option></select></FF>
      </div>
      <FF label="Description"><textarea style={{...inp2,resize:'vertical',minHeight:72}} value={v.description} onChange={e=>set('description',e.target.value)}/></FF>
     </div>
    </div>

    {/* ── GST Details card ── */}
    <div style={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:10,marginBottom:16,overflow:'hidden'}}>
     <div style={{background:'#f8fafc',borderBottom:'1px solid #e2e8f0',padding:'12px 20px'}}>
      <span style={{fontWeight:700,fontSize:15,color:'#1e293b'}}>GST Details</span>
     </div>
     <div style={{padding:'20px 24px'}}>
      <div style={row2}>
       <FF label="GST %"><input style={inp2} type="number" value={v.gstRate} onChange={e=>setGst(e.target.value)} placeholder="e.g. 18"/></FF>
       <FF label="IGST %"><input style={inp2} type="number" value={v.igst} onChange={e=>set('igst',e.target.value)} placeholder="e.g. 18"/></FF>
      </div>
      <div style={row2}>
       <FF label="CGST %"><input style={inp2} type="number" value={v.cgst} onChange={e=>set('cgst',e.target.value)} placeholder="e.g. 9"/></FF>
       <FF label="SGST %"><input style={inp2} type="number" value={v.sgst} onChange={e=>set('sgst',e.target.value)} placeholder="e.g. 9"/></FF>
      </div>
     </div>
    </div>

    {err&&<div style={{color:'#dc2626',fontSize:13,marginBottom:10}}>⚠ {err}</div>}
    <div style={{display:'flex',gap:8}}>
     <button type="submit" className="p">Save</button>
     <button type="button" onClick={()=>setMode('list')} style={{padding:'8px 18px',borderRadius:6,border:'1px solid #d1d5db',background:'#fff',cursor:'pointer'}}>Cancel</button>
    </div>
   </form>
  </>
 );
 return(
  <>
   <div style={{display:'flex',gap:8,marginBottom:12}}>
    {canAdd&&<button className="p" onClick={startAdd}>+ Add Item</button>}
   </div>
   <div className="table-wrap">
    <table><thead><tr><th>Name</th><th>HSN/SAC</th><th>Kind</th><th>Unit</th><th>Rate</th><th>GST%</th><th>Active</th><th>Actions</th></tr></thead>
    <tbody>{all.map(i=>(
     <tr key={i._id}>
      <td style={{fontWeight:600}}>{[i.prefix,i.name].filter(Boolean).join(' ')}</td>
      <td>{i.hsnSac||'—'}</td>
      <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:i.kind==='product'?'#dbeafe':'#f3e8ff',color:i.kind==='product'?'#1d4ed8':'#7c3aed'}}>{i.kind}</span></td>
      <td>{i.unit||'—'}</td>
      <td>{i.rate!=null&&i.rate!==''?i.rate:'—'}</td>
      <td>{i.gstRate!=null&&i.gstRate!==''?i.gstRate+'%':'—'}</td>
      <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:i.isActive!==false?'#dcfce7':'#fee2e2',color:i.isActive!==false?'#166534':'#991b1b'}}>{i.isActive!==false?'Yes':'No'}</span></td>
      <td>
       {canEdit&&<button onClick={()=>startEdit(i)} style={{marginRight:4}}>Edit</button>}
       {canEdit&&<button onClick={async()=>{if(confirm('Delete?')){await api('/items/'+i._id,'DELETE');R();}}}>Delete</button>}
      </td>
     </tr>
    ))}</tbody>
    </table>
   </div>
  </>
 );
}

export function Charts(){const[d,setD]=useState(null);useEffect(()=>{api('/dashboard/charts').then(setD).catch(()=>{})},[]);if(!d?.months)return null;const C=['#2f5bea','#e8743b'];
 const P=(t,c)=><div className="card" style={{height:280}}>{t}<ResponsiveContainer>{c}</ResponsiveContainer></div>;
 const B=(t,data,x,keys)=>P(t,<BarChart data={data}><XAxis dataKey={x}/><YAxis/><Tooltip/>{keys.length>1&&<Legend/>}{keys.map((k,i)=><Bar key={k} dataKey={k} fill={C[i]}/>)}</BarChart>);
 const L=(t,k)=>P(t,<LineChart data={d.months}><XAxis dataKey="m"/><YAxis/><Tooltip/><Line dataKey={k} stroke={C[0]}/></LineChart>);
 return <div className="grid2">{B('Monthly income vs expenses',d.months,'m',['income','expenses'])}{L('Monthly profit trend','profit')}{L('Bank & cash balance trend','balance')}
  {B('Customer-wise outstanding',d.customers,'name',['value'])}{B('Supplier-wise outstanding',d.suppliers,'name',['value'])}{B('Expense-head-wise',d.expenses,'name',['value'])}</div>}

export function Reconcile({account}){const[n,setN]=useState(0),[stmt,setStmt]=useState(0),rows=useLoad(account?'/bank/reconcile?account='+account:'/none',n),list=Array.isArray(rows)?rows:[];
 const cleared=list.filter(r=>r.cleared).reduce((t,r)=>t+r.debit-r.credit,0);
 if(!account)return <p>Select a bank account.</p>;
 return <><input type="number" placeholder="Bank statement closing balance" onChange={e=>setStmt(+e.target.value)}/> <b>Cleared (book) {inr(cleared)} | Difference {inr(stmt-cleared)}</b>
  <table><thead><tr><th>✓</th><th>Date</th><th>Voucher</th><th>Ref</th><th>Debit</th><th>Credit</th></tr></thead><tbody>{list.map((r,i)=><tr key={i}>
  <td><input type="checkbox" checked={r.cleared} onChange={async()=>{await api('/bank/reconcile','POST',{entry:r.entry,account,cleared:!r.cleared});setN(n+1)}}/></td>
  <td>{r.date}</td><td>{r.voucher}</td><td>{r.ref}</td><td>{inr(r.debit)}</td><td>{inr(r.credit)}</td></tr>)}</tbody></table></>}

const RPT_TABS=[
 ['trial','Trial Balance'],['pl','Profit & Loss'],['bs','Balance Sheet'],['cashflow','Cash Flow'],
 ['sales','Sales Outstanding'],['purchase','Purchase Outstanding'],
 ['cust','Customer Balances'],['supp','Supplier Balances'],
 ['ledger','Account Ledger'],['recon','Bank Reconciliation'],['reminders','Payment Reminders'],
 ['cust-bal','Customer Balance'],['cust-led','Customer Ledger'],
 ['vend-bal','Vendor Balance'],['vend-led','Vendor Ledger'],
 ['stock-bal','Stock Balance'],['stock-led','Stock Ledger'],
];

const fldS={padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,background:'#fff',height:34,boxSizing:'border-box'};

function ReportToolbar({rows,cols,title}){
 const xl=()=>{const ws=XLSX.utils.json_to_sheet(rows.map(r=>Object.fromEntries(cols.map(c=>[c,r[c]]))));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,title||'Report');XLSX.writeFile(wb,(title||'report')+'.xlsx')};
 const csv=()=>{const t=[cols,...rows.map(r=>cols.map(c=>r[c]))].map(r=>r.join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download=(title||'report')+'.csv';a.click()};
 return <div style={{display:'flex',gap:8,marginBottom:10}}>
  <button onClick={xl} style={{...fldS,cursor:'pointer'}}>⬇ Excel</button>
  <button onClick={csv} style={{...fldS,cursor:'pointer'}}>⬇ CSV</button>
  <button onClick={()=>window.print()} style={{...fldS,cursor:'pointer'}}>🖨 Print</button>
 </div>;
}

function RTable({rows,cols,totals}){
 if(!rows?.length)return <p style={{padding:'20px',textAlign:'center',color:'#6b7280'}}>No records found</p>;
 return <div className="table-wrap" style={{overflowX:'auto'}}>
  <table><thead><tr>{cols.map(([k,l])=><th key={k}>{l}</th>)}</tr></thead>
  <tbody>{rows.map((r,i)=><tr key={i}>{cols.map(([k])=><td key={k}>{typeof r[k]==='number'?inr(r[k]):String(r[k]??'')}</td>)}</tr>)}</tbody>
  {totals&&<tfoot><tr style={{background:'#f8fafc',fontWeight:700}}>{cols.map(([k,l])=><td key={k} style={{fontWeight:700,borderTop:'2px solid #e2e8f0'}}>{totals[k]!=null?(typeof totals[k]==='number'?inr(totals[k]):totals[k]):''}</td>)}</tr></tfoot>}
  </table>
 </div>;
}

function CustomerBalance({from,to}){
 const[party,setParty]=useState(''),[search,setSearch]=useState(''),[rows,setRows]=useState([]),[loading,setLoading]=useState(false);
 const parties=useLoad('/parties?type=customer');
 const load=()=>{setLoading(true);api(`/reports/customer-balance?from=${from}&to=${to}&party=${party}`).then(d=>{setRows(d||[]);setLoading(false);}).catch(()=>{setRows([]);setLoading(false);});};
 useEffect(()=>{load();},[from,to,party]);
 const filtered=rows.filter(r=>!search||r.name.toLowerCase().includes(search.toLowerCase()));
 const cols=[['name','Customer Name'],['code','Code'],['openingBalance','Opening Bal'],['totalSales','Total Sales'],['totalReceipts','Total Receipts'],['outstanding','Outstanding'],['type','Dr/Cr'],['closingBalance','Closing Bal']];
 const tot={name:'TOTAL',openingBalance:filtered.reduce((t,r)=>t+r.openingBalance,0),totalSales:filtered.reduce((t,r)=>t+r.totalSales,0),totalReceipts:filtered.reduce((t,r)=>t+r.totalReceipts,0),outstanding:filtered.reduce((t,r)=>t+r.outstanding,0),closingBalance:filtered.reduce((t,r)=>t+r.closingBalance,0)};
 return <>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:12,alignItems:'center'}}>
   <select style={fldS} value={party} onChange={e=>setParty(e.target.value)}><option value="">All Customers</option>{parties.map?.(p=><option key={p._id} value={p._id}>{p.name}</option>)}</select>
   <input style={{...fldS,minWidth:180}} placeholder="Search customer…" value={search} onChange={e=>setSearch(e.target.value)}/>
   <button onClick={load} className="p" style={{height:34,padding:'0 16px',fontSize:13}}>Search</button>
   <button onClick={()=>{setParty('');setSearch('');}} style={{...fldS,cursor:'pointer'}}>Reset</button>
   <ReportToolbar rows={filtered} cols={cols.map(([k])=>k)} title="Customer Balance"/>
  </div>
  {loading?<p>Loading…</p>:<RTable rows={filtered} cols={cols} totals={tot}/>}
 </>;
}

function CustomerLedger({from,to}){
 const[party,setParty]=useState(''),[rows,setRows]=useState([]),[loading,setLoading]=useState(false);
 const parties=useLoad('/parties?type=customer');
 const load=()=>{if(!party)return;setLoading(true);api(`/reports/customer-ledger?party=${party}&from=${from}&to=${to}`).then(d=>{setRows(d);setLoading(false);}).catch(()=>setLoading(false));};
 useEffect(()=>{load();},[party,from,to]);
 const cols=[['date','Date'],['voucher','Voucher No'],['invoiceNo','Invoice No'],['particulars','Particulars'],['debit','Debit'],['credit','Credit'],['balance','Balance'],['remarks','Remarks']];
 const tot={date:'TOTAL',debit:rows.reduce((t,r)=>t+r.debit,0),credit:rows.reduce((t,r)=>t+r.credit,0)};
 return <>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:12,alignItems:'center'}}>
   <select style={{...fldS,minWidth:200}} value={party} onChange={e=>setParty(e.target.value)}><option value="">Select Customer *</option>{parties.map?.(p=><option key={p._id} value={p._id}>{p.name}</option>)}</select>
   <button onClick={load} className="p" style={{height:34,padding:'0 16px',fontSize:13}}>Load</button>
   {rows.length>0&&<ReportToolbar rows={rows} cols={cols.map(([k])=>k)} title="Customer Ledger"/>}
  </div>
  {!party?<p>Select a customer to view ledger.</p>:loading?<p>Loading…</p>:<RTable rows={rows} cols={cols} totals={rows.length?tot:null}/>}
 </>;
}

function VendorBalance({from,to}){
 const[party,setParty]=useState(''),[search,setSearch]=useState(''),[rows,setRows]=useState([]),[loading,setLoading]=useState(false);
 const parties=useLoad('/parties');
 const load=()=>{setLoading(true);api(`/reports/vendor-balance?from=${from}&to=${to}&party=${party}`).then(d=>{setRows(d||[]);setLoading(false);}).catch(()=>{setRows([]);setLoading(false);});};
 useEffect(()=>{load();},[from,to,party]);
 const filtered=rows.filter(r=>!search||r.name.toLowerCase().includes(search.toLowerCase()));
 const cols=[['name','Vendor Name'],['code','Code'],['openingBalance','Opening Bal'],['totalPurchases','Total Purchases'],['totalPayments','Total Payments'],['outstanding','Outstanding'],['type','Cr/Dr'],['closingBalance','Closing Bal']];
 const tot={name:'TOTAL',openingBalance:filtered.reduce((t,r)=>t+r.openingBalance,0),totalPurchases:filtered.reduce((t,r)=>t+r.totalPurchases,0),totalPayments:filtered.reduce((t,r)=>t+r.totalPayments,0),outstanding:filtered.reduce((t,r)=>t+r.outstanding,0),closingBalance:filtered.reduce((t,r)=>t+r.closingBalance,0)};
 return <>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:12,alignItems:'center'}}>
   <select style={fldS} value={party} onChange={e=>setParty(e.target.value)}><option value="">All Vendors</option>{parties.map?.(p=><option key={p._id} value={p._id}>{p.name}</option>)}</select>
   <input style={{...fldS,minWidth:180}} placeholder="Search vendor…" value={search} onChange={e=>setSearch(e.target.value)}/>
   <button onClick={load} className="p" style={{height:34,padding:'0 16px',fontSize:13}}>Search</button>
   <button onClick={()=>{setParty('');setSearch('');}} style={{...fldS,cursor:'pointer'}}>Reset</button>
   <ReportToolbar rows={filtered} cols={cols.map(([k])=>k)} title="Vendor Balance"/>
  </div>
  {loading?<p>Loading…</p>:<RTable rows={filtered} cols={cols} totals={tot}/>}
 </>;
}

function VendorLedger({from,to}){
 const[party,setParty]=useState(''),[rows,setRows]=useState([]),[loading,setLoading]=useState(false);
 const parties=useLoad('/parties');
 const load=()=>{if(!party)return;setLoading(true);api(`/reports/vendor-ledger?party=${party}&from=${from}&to=${to}`).then(d=>{setRows(d);setLoading(false);}).catch(()=>setLoading(false));};
 useEffect(()=>{load();},[party,from,to]);
 const cols=[['date','Date'],['voucher','Voucher No'],['billNo','Bill No'],['particulars','Particulars'],['debit','Debit'],['credit','Credit'],['balance','Balance'],['remarks','Remarks']];
 const tot={date:'TOTAL',debit:rows.reduce((t,r)=>t+r.debit,0),credit:rows.reduce((t,r)=>t+r.credit,0)};
 return <>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:12,alignItems:'center'}}>
   <select style={{...fldS,minWidth:200}} value={party} onChange={e=>setParty(e.target.value)}><option value="">Select Vendor *</option>{parties.map?.(p=><option key={p._id} value={p._id}>{p.name}</option>)}</select>
   <button onClick={load} className="p" style={{height:34,padding:'0 16px',fontSize:13}}>Load</button>
   {rows.length>0&&<ReportToolbar rows={rows} cols={cols.map(([k])=>k)} title="Vendor Ledger"/>}
  </div>
  {!party?<p>Select a vendor to view ledger.</p>:loading?<p>Loading…</p>:<RTable rows={rows} cols={cols} totals={rows.length?tot:null}/>}
 </>;
}

function StockBalance({from,to}){
 const[item,setItem]=useState(''),[search,setSearch]=useState(''),[rows,setRows]=useState([]),[loading,setLoading]=useState(false);
 const items=useLoad('/items');
 const load=()=>{setLoading(true);api(`/reports/stock-balance?item=${item}&from=${from}&to=${to}`).then(d=>{setRows(d||[]);setLoading(false);}).catch(()=>{setRows([]);setLoading(false);});};
 useEffect(()=>{load();},[item,from,to]);
 const filtered=rows.filter(r=>!search||(r.name||'').toLowerCase().includes(search.toLowerCase()));
 const cols=[['code','Item Code'],['name','Item Name'],['category','Category'],['unit','Unit'],['openingStock','Opening Stock'],['stockIn','Stock In'],['stockOut','Stock Out'],['available','Available'],['purchaseRate','Purchase Rate'],['stockValue','Stock Value']];
 const tot={code:'TOTAL',stockIn:filtered.reduce((t,r)=>t+r.stockIn,0),stockOut:filtered.reduce((t,r)=>t+r.stockOut,0),available:filtered.reduce((t,r)=>t+r.available,0),stockValue:filtered.reduce((t,r)=>t+r.stockValue,0)};
 return <>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:12,alignItems:'center'}}>
   <select style={fldS} value={item} onChange={e=>setItem(e.target.value)}><option value="">All Items</option>{items.map?.(i=><option key={i._id} value={i._id}>{i.name}</option>)}</select>
   <input style={{...fldS,minWidth:180}} placeholder="Search item…" value={search} onChange={e=>setSearch(e.target.value)}/>
   <button onClick={load} className="p" style={{height:34,padding:'0 16px',fontSize:13}}>Search</button>
   <button onClick={()=>{setItem('');setSearch('');}} style={{...fldS,cursor:'pointer'}}>Reset</button>
   <ReportToolbar rows={filtered} cols={cols.map(([k])=>k)} title="Stock Balance"/>
  </div>
  {loading?<p>Loading…</p>:<RTable rows={filtered} cols={cols} totals={tot}/>}
 </>;
}

function StockLedger({from,to}){
 const[item,setItem]=useState(''),[rows,setRows]=useState([]),[loading,setLoading]=useState(false);
 const items=useLoad('/items');
 const load=()=>{setLoading(true);api(`/reports/stock-ledger?item=${item}&from=${from}&to=${to}`).then(d=>{setRows(d);setLoading(false);}).catch(()=>setLoading(false));};
 useEffect(()=>{load();},[item,from,to]);
 const cols=[['date','Date'],['code','Item Code'],['name','Item Name'],['voucher','Voucher No'],['txnType','Txn Type'],['openQty','Open Qty'],['stockIn','Stock In'],['stockOut','Stock Out'],['closingQty','Closing Qty'],['rate','Rate'],['amount','Amount']];
 const tot={date:'TOTAL',stockIn:rows.reduce((t,r)=>t+r.stockIn,0),stockOut:rows.reduce((t,r)=>t+r.stockOut,0),amount:rows.reduce((t,r)=>t+r.amount,0)};
 return <>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:12,alignItems:'center'}}>
   <select style={{...fldS,minWidth:200}} value={item} onChange={e=>setItem(e.target.value)}><option value="">All Items</option>{items.map?.(i=><option key={i._id} value={i._id}>{i.name}</option>)}</select>
   <button onClick={load} className="p" style={{height:34,padding:'0 16px',fontSize:13}}>Load</button>
   {rows.length>0&&<ReportToolbar rows={rows} cols={cols.map(([k])=>k)} title="Stock Ledger"/>}
  </div>
  {loading?<p>Loading…</p>:<RTable rows={rows} cols={cols} totals={rows.length?tot:null}/>}
 </>;
}

export function Reports(){
 const[t,setT]=useState(()=>new URLSearchParams(window.location.search).get('tab')||'trial'),[acc,setAcc]=useState(''),[party,setParty]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState(''),[d,setD]=useState(null),accs=useLoad('/accounts'),parties=useLoad('/parties');
 useEffect(()=>{
  const tab=new URLSearchParams(window.location.search).get('tab');
  if(tab)setT(tab);
 },[window.location.search]);
 const qs=`from=${from}&to=${to}&account=${acc}&party=${party}`;
 useEffect(()=>{
  const u={trial:'/reports/trial?',pl:'/reports/pl?',bs:'/reports/balance-sheet?',cashflow:'/reports/cashflow?',sales:'/reports/outstanding?kind=sales&',purchase:'/reports/outstanding?kind=purchase&',
   cust:'/reports/party-balances?type=customer&',supp:'/reports/party-balances?type=supplier&',ledger:'/reports/ledger?',reminders:'/reminders?'}[t];
  if(u)api(u+qs).then(r=>setD(r)).catch(()=>setD(null));else setD(null);
 },[t,qs]);
 const arr=x=>x||[],lbl=a=>a.map?.(x=><option key={x._id} value={x._id}>{x.name}</option>);let b=null;
 const data=d??null;
 if(t==='recon')b=<Reconcile account={acc}/>;
 else if(['cust-bal','cust-led','vend-bal','vend-led','stock-bal','stock-led'].includes(t))b=null;
 else if(data){
  if(t==='trial')b=<><Table rows={data.rows}/><p><b>Debit {inr(data.totalDebit)} | Credit {inr(data.totalCredit)}</b></p></>;
  else if(t==='pl')b=<><Table rows={[...arr(data.income).map(x=>({type:'Income',...x})),...arr(data.expenses).map(x=>({type:'Expense',...x}))]}/><p><b>Net profit {inr(data.netProfit)}</b></p></>;
  else if(t==='bs')b=<><Table rows={[...data.assets.map(x=>({side:'Asset',...x})),...data.liabilities.map(x=>({side:'Liability',...x})),...data.equity.map(x=>({side:'Equity',...x}))]}/><p><b>Assets {inr(data.totalAssets)} | Liabilities+Equity {inr(data.totalLiabilitiesEquity)}</b></p></>;
  else if(t==='cashflow')b=<><Table rows={data.rows}/><p><b>Net cash flow {inr(data.netCashFlow)}</b></p></>;
  else if(t==='reminders')b=<><button onClick={async()=>{try{alert((await api('/reminders/send','POST')).sent+' emails sent')}catch(e){alert(e.message)}}}>Send reminder emails</button>
   <Table rows={data.map(i=>({invoice:i.number,customer:i.party?.name,mobile:i.party?.mobile,due:i.dueDate?.slice(0,10),balance:i.total-i.paid}))}/>
   {data.map(i=><a key={i._id} style={{display:'block'}} target="_blank" href={'https://wa.me/91'+(i.party?.mobile||'').replace(/\D/g,'').slice(-10)+'?text='+encodeURIComponent(`Reminder: invoice ${i.number}, balance Rs ${i.total-i.paid}`)}>WhatsApp {i.party?.name}</a>)}</>;
  else b=<Table rows={Array.isArray(data)?data:[]}/>;
 }
 const NEW_TABS=['cust-bal','cust-led','vend-bal','vend-led','stock-bal','stock-led'];
 const showDateFilters=!NEW_TABS.includes(t);
 return <>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:14,alignItems:'center'}}>
   <select value={t} onChange={e=>setT(e.target.value)} style={{minWidth:200}}>
    <optgroup label="Financial Reports">{[['trial','Trial Balance'],['pl','Profit & Loss'],['bs','Balance Sheet'],['cashflow','Cash Flow'],['sales','Sales Outstanding'],['purchase','Purchase Outstanding'],['cust','Customer Balances'],['supp','Supplier Balances'],['ledger','Account Ledger'],['recon','Bank Reconciliation'],['reminders','Payment Reminders']].map(([k,l])=><option key={k} value={k}>{l}</option>)}</optgroup>
    <optgroup label="Party & Stock Reports">{[['cust-bal','Customer Balance'],['cust-led','Customer Ledger'],['vend-bal','Vendor Balance'],['vend-led','Vendor Ledger'],['stock-bal','Stock Balance'],['stock-led','Stock Ledger']].map(([k,l])=><option key={k} value={k}>{l}</option>)}</optgroup>
   </select>
   {showDateFilters&&<><input type="date" value={from} onChange={e=>setFrom(e.target.value)} placeholder="From" style={{height:34}}/>
   <input type="date" value={to} onChange={e=>setTo(e.target.value)} placeholder="To" style={{height:34}}/></>}
   {['ledger','recon'].includes(t)&&<select value={acc} onChange={e=>setAcc(e.target.value)}><option value="">Account</option>{lbl(accs)}</select>}
   {showDateFilters&&!['ledger','recon','cust-bal','cust-led','vend-bal','vend-led','stock-bal','stock-led'].includes(t)&&<select value={party} onChange={e=>setParty(e.target.value)}><option value="">All customers/suppliers</option>{lbl(parties)}</select>}
  </div>
  {t==='cust-bal'&&<CustomerBalance from={from} to={to}/>}
  {t==='cust-led'&&<CustomerLedger from={from} to={to}/>}
  {t==='vend-bal'&&<VendorBalance from={from} to={to}/>}
  {t==='vend-led'&&<VendorLedger from={from} to={to}/>}
  {t==='stock-bal'&&<StockBalance from={from} to={to}/>}
  {t==='stock-led'&&<StockLedger from={from} to={to}/>}
  {!NEW_TABS.includes(t)&&b}
 </>;
}

export function Admin(){const[n,setN]=useState(0),R=()=>setN(n+1),users=useLoad('/users',n),logs=useLoad('/logs',n),st=useLoad('/settings',n);
 const sig=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{try{await api('/signature','PUT',{data:r.result});alert('Signature saved')}catch(x){alert(x.message)}};r.readAsDataURL(f)};
 return <><h3>Users & roles</h3><Form onSubmit={async v=>{await api('/users','POST',v);R()}} fields={[{name:'name',label:'Name'},{name:'email',label:'Email'},{name:'password',label:'Password',type:'password'},{name:'role',label:'Role',options:['admin','accountant','staff']}]}/>
  <Table rows={Array.isArray(users)?users.map(u=>({...u,active:String(u.active)})):[]} cols={['name','email','role','active']} actions={u=><><button onClick={async()=>{await api('/users/'+u._id,'PATCH',{active:u.active!=='true'});R()}}>{u.active==='true'?'Deactivate':'Activate'}</button>
   <button onClick={async()=>{const role=prompt('Role (admin/accountant/staff)',u.role);if(role){await api('/users/'+u._id,'PATCH',{role});R()}}}>Role</button></>}/>
  <p>Permissions — admin: everything incl. delete; accountant: add/edit/approve/sign; staff: data entry & view.</p>
  <h3>Company & invoice settings</h3><p>{st.company} {st.gstin} FY {st.financialYear}</p>
  <Form label="Save settings" onSubmit={async v=>{await api('/settings','PUT',{...st,...v});R()}} fields={['company','address','gstin','financialYear','invoicePrefix'].map(name=>({name,label:name,req:false}))}/>
  <h3>My digital signature (PNG/JPG)</h3><input type="file" accept="image/png,image/jpeg" onChange={sig}/>
  <h3>Activity log</h3><Table rows={Array.isArray(logs)?logs.map(l=>({when:l.createdAt?.slice(0,16),user:l.user?.name,action:l.action,detail:l.detail})):[]}/></>
}

// Visual placement picker: renders template PDF page in an iframe, overlays draggable pins for each field.
// PDF pts → screen px: pdfW=595pt rendered at iframeW px → scale = iframeW/595.
// pdf-lib Y is from bottom; iframe/screen Y is from top → screenY = (pdfH - pdfY) * scale.
function PlacementPicker({pl,onChange}){
 const[pdfSize]=useState({w:595,h:842});
 const[dragging,setDragging]=useState(null);
 const[blobUrl,setBlobUrl]=useState(null);
 const ref=React.useRef();
 const iW=ref.current?.offsetWidth||700;
 const scale=iW/pdfSize.w;

 useEffect(()=>{
  let url;
  fetch(API_BASE+'/api/sales-entry/template/file',{headers:{Authorization:'Bearer '+localStorage.token}})
   .then(r=>{if(!r.ok)throw new Error('fetch failed');return r.blob()})
   .then(b=>{url=URL.createObjectURL(b);setBlobUrl(url);})
   .catch(()=>{});
  return()=>{if(url)URL.revokeObjectURL(url);};
 },[]);

 const toScreen=(px,py)=>({left:px*scale,top:(pdfSize.h-py)*scale});
 const toPdf=(sx,sy)=>({x:Math.round(sx/scale),y:Math.round(pdfSize.h-sy/scale)});

 const rowH=pl.rowHeight||16;
 const labelX=pl.labelX??(pl.valueX-120);
 const colonX=pl.colonX??(pl.valueX-8);
 const pins=[
  {field:'numY',  label:'① Inv.No row',  color:'#2563eb', x:pl.valueX, y:pl.numY},
  {field:'dateY', label:'② Date row',    color:'#16a34a', x:pl.valueX, y:pl.numY-rowH},
  {field:'labelX',label:'Label X',        color:'#0891b2', x:labelX,    y:pl.numY-rowH/2},
  {field:'colonX',label:'Colon (:)',      color:'#b45309', x:colonX,    y:pl.numY-rowH/2},
  {field:'valueX',label:'Value X',        color:'#dc2626', x:pl.valueX, y:pl.numY-rowH/2},
  {field:'sigPos',label:'(Authorised Signatory) label',color:'#9333ea', x:pl.sigX, y:pl.sigY},
 ];

 const onMouseDown=(e,field)=>{
  e.preventDefault();
  const rect=ref.current.getBoundingClientRect();
  setDragging({field,offX:e.clientX-rect.left,offY:e.clientY-rect.top});
 };
 const onMouseMove=e=>{
  if(!dragging)return;
  const rect=ref.current.getBoundingClientRect();
  const sx=e.clientX-rect.left,sy=e.clientY-rect.top;
  const{x,y}=toPdf(sx,sy);
  if(dragging.field==='numY') onChange({...pl,numY:y,dateY:y-(pl.rowHeight||16)});
  else if(dragging.field==='dateY') onChange({...pl,dateY:y,rowHeight:Math.round(pl.numY-y)});
  else if(dragging.field==='labelX') onChange({...pl,labelX:x});
  else if(dragging.field==='colonX') onChange({...pl,colonX:x});
  else if(dragging.field==='valueX') onChange({...pl,valueX:x,numX:x,dateX:x});
  else if(dragging.field==='sigPos') onChange({...pl,sigX:x,sigY:y});
 };
 const onMouseUp=()=>setDragging(null);

 return(
  <div ref={ref} style={{position:'relative',userSelect:'none',cursor:dragging?'grabbing':'default',border:'1px solid #d1d5db',borderRadius:6,overflow:'hidden',marginBottom:10}}
   onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>
   {blobUrl
    ?<iframe src={blobUrl+'#toolbar=0'} style={{width:'100%',height:Math.round(pdfSize.h*scale),display:'block',pointerEvents:'none',border:'none'}}/>
    :<div style={{height:Math.round(pdfSize.h*scale),display:'flex',alignItems:'center',justifyContent:'center',color:'#6b7280',fontSize:13}}>Loading template…</div>}
   {pins.map(pin=>{
    const{left,top}=toScreen(pin.x,pin.y);
    return(
     <div key={pin.field}
      onMouseDown={e=>onMouseDown(e,pin.field)}
      style={{position:'absolute',left,top,transform:'translate(-50%,-50%)',cursor:'grab',
       background:pin.color,color:'#fff',fontSize:10,fontWeight:700,padding:'2px 6px',borderRadius:3,
       whiteSpace:'nowrap',boxShadow:'0 1px 4px rgba(0,0,0,.4)',zIndex:10}}>
      {pin.label}
     </div>
    );
   })}
   <div style={{position:'absolute',top:4,right:6,fontSize:10,color:'#374151',background:'rgba(255,255,255,.85)',padding:'2px 6px',borderRadius:3}}>
    Drag pins to position fields
   </div>
  </div>
 );
}

const STATES_LIST=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];

const EMPTY_ITEM_ROW=()=>({item:'',itemId:'',gstPct:'',qty:'',rate:'',amt:'',ti:'',bRate:'',sgst:'',cgst:'',poNumber:'',dcNumber:'',tGst:'',sTot:''});

function calcRow(r){
 const qty=parseFloat(r.qty)||0,rate=parseFloat(r.rate)||0,gst=parseFloat(r.gstPct)||0;
 const amt=+(qty*rate).toFixed(2);
 const ti=amt; // taxable income = amount before GST
 const bRate=rate; // base rate same as rate
 const half=+(gst/2).toFixed(2);
 const sgst=+(ti*half/100).toFixed(2);
 const cgst=+(ti*half/100).toFixed(2);
 const tGst=+(sgst+cgst).toFixed(2);
 const sTot=+(ti+tGst).toFixed(2);
 return{...r,amt:amt||'',ti:ti||'',bRate:bRate||'',sgst:sgst||'',cgst:cgst||'',tGst:tGst||'',sTot:sTot||''};
}

export function ListSalesInvoices(){const[contacts,setContacts]=useState([]);useEffect(()=>{api('/contacts').then(setContacts).catch(()=>{})},[]);
function ListSalesInvoicesInner({contacts}){
 const[all,setAll]=useState([]),[filtered,setFiltered]=useState([]);
 const[invNo,setInvNo]=useState(''),[contact,setContact]=useState('');
 const[from,setFrom]=useState(''),[to,setTo]=useState('');
 const[po,setPo]=useState(''),[dc,setDc]=useState(''),[status,setStatus]=useState('ALL');
 const[n,setN]=useState(0);

 useEffect(()=>{api('/sales-invoices').then(d=>{setAll(d);setFiltered(d);}).catch(()=>{})},[n]);

 const fld2={padding:'6px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,background:'#fff',height:34,boxSizing:'border-box'};

 const search=()=>{
  let r=[...all];
  if(invNo.trim()) r=r.filter(x=>(x.prefix+x.invoiceNo).toLowerCase().includes(invNo.trim().toLowerCase()));
  if(contact) r=r.filter(x=>x.contactId===contact||x.contactName?.toLowerCase().includes(contacts.find(c=>c._id===contact)?.companyName?.toLowerCase()||''));
  if(from) r=r.filter(x=>x.billDate>=from);
  if(to) r=r.filter(x=>x.billDate<=to);
  if(po.trim()) r=r.filter(x=>x.items?.some(i=>i.poNumber?.toLowerCase().includes(po.trim().toLowerCase())));
  if(dc.trim()) r=r.filter(x=>x.items?.some(i=>i.dcNumber?.toLowerCase().includes(dc.trim().toLowerCase())));
  if(status!=='ALL') r=r.filter(x=>x.status===status);
  setFiltered(r);
 };

 const reset=()=>{
  setInvNo('');setContact('');setFrom('');setTo('');setPo('');setDc('');setStatus('ALL');
  setFiltered(all);
 };

 const exportCsv=()=>{
  const rows=[['Invoice #','Contact','Bill Date','Grand Total','PO Numbers','DC Numbers']];
  filtered.forEach(x=>rows.push([
   (x.prefix||'')+x.invoiceNo, x.contactName||'',
   x.billDate||'', x.grandTotal||0,
   [...new Set(x.items?.map(i=>i.poNumber).filter(Boolean))].join('; '),
   [...new Set(x.items?.map(i=>i.dcNumber).filter(Boolean))].join('; '),
  ]));
  const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
  const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);
  a.download='sales-invoices.csv';a.click();
 };

 const today2=new Date();
 const fmtD=d=>`${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
 const todayStr=fmtD(today2);

 return(
  <div style={{marginTop:32}}>
   <div style={{fontWeight:700,fontSize:15,color:'#1e293b',marginBottom:14,paddingBottom:8,borderBottom:'2px solid #e2e8f0'}}>List Sales Invoices</div>

   {/* Filter bar */}
   <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:8,padding:'14px 16px',marginBottom:14}}>
    <div style={{display:'flex',flexWrap:'wrap',gap:'10px 14px',alignItems:'flex-end'}}>

     <div style={{display:'flex',flexDirection:'column',gap:3}}>
      <span style={{fontSize:11,color:'#6b7280',fontWeight:600}}>Invoice #</span>
      <input style={{...fld2,width:140}} placeholder="Enter Invoice" value={invNo} onChange={e=>setInvNo(e.target.value)}/>
     </div>

     <div style={{display:'flex',flexDirection:'column',gap:3}}>
      <span style={{fontSize:11,color:'#6b7280',fontWeight:600}}>Contact</span>
      <select style={{...fld2,width:180}} value={contact} onChange={e=>setContact(e.target.value)}>
       <option value="">Select</option>
       {contacts.map(c=><option key={c._id} value={c._id}>{c.companyName}</option>)}
      </select>
     </div>

     <div style={{display:'flex',flexDirection:'column',gap:3}}>
      <span style={{fontSize:11,color:'#6b7280',fontWeight:600}}>FROM</span>
      <input type="date" style={{...fld2,width:150}} value={from} onChange={e=>setFrom(e.target.value)}/>
     </div>

     <div style={{display:'flex',flexDirection:'column',gap:3}}>
      <span style={{fontSize:11,color:'#6b7280',fontWeight:600}}>TO</span>
      <input type="date" style={{...fld2,width:150}} value={to} onChange={e=>setTo(e.target.value)}/>
     </div>

     <div style={{display:'flex',flexDirection:'column',gap:3}}>
      <span style={{fontSize:11,color:'#6b7280',fontWeight:600}}>Sales P.O.</span>
      <input style={{...fld2,width:140}} placeholder="Select P.O." value={po} onChange={e=>setPo(e.target.value)}/>
     </div>

     <div style={{display:'flex',flexDirection:'column',gap:3}}>
      <span style={{fontSize:11,color:'#6b7280',fontWeight:600}}>Incoming D.C.</span>
      <input style={{...fld2,width:140}} placeholder="Select D.C." value={dc} onChange={e=>setDc(e.target.value)}/>
     </div>

     <div style={{display:'flex',flexDirection:'column',gap:3}}>
      <span style={{fontSize:11,color:'#6b7280',fontWeight:600}}>Status</span>
      <select style={{...fld2,width:110}} value={status} onChange={e=>setStatus(e.target.value)}>
       <option value="ALL">ALL</option>
       <option value="draft">Draft</option>
       <option value="confirmed">Confirmed</option>
       <option value="cancelled">Cancelled</option>
      </select>
     </div>

     <div style={{display:'flex',gap:8,alignItems:'flex-end'}}>
      <button onClick={search} className="p" style={{height:34,padding:'0 16px',fontSize:13}}>Search</button>
      <button onClick={reset} style={{height:34,padding:'0 14px',fontSize:13,border:'1px solid #d1d5db',borderRadius:6,background:'#fff',cursor:'pointer'}}>Reset</button>
      <button onClick={exportCsv} style={{height:34,padding:'0 14px',fontSize:13,border:'1px solid #d1d5db',borderRadius:6,background:'#fff',cursor:'pointer'}}>Export</button>
     </div>

    </div>
   </div>

   {/* Results table */}
   <div className="table-wrap">
    <table><thead><tr><th>Invoice #</th><th>Contact</th><th>Bill Date</th><th>Grand Total</th><th>P.O. Numbers</th><th>D.C. Numbers</th></tr></thead>
    <tbody>{filtered.length===0
     ?<tr><td colSpan={6} style={{textAlign:'center',color:'#6b7280',padding:20}}>No records found</td></tr>
     :filtered.map(x=>(
      <tr key={x._id}>
       <td style={{fontWeight:600}}>{(x.prefix||'')+x.invoiceNo}</td>
       <td>{x.contactName||'—'}</td>
       <td>{x.billDate||'—'}</td>
       <td style={{fontWeight:600}}>₹{(+x.grandTotal||0).toFixed(2)}</td>
       <td style={{fontSize:12}}>{[...new Set(x.items?.map(i=>i.poNumber).filter(Boolean))].join(', ')||'—'}</td>
       <td style={{fontSize:12}}>{[...new Set(x.items?.map(i=>i.dcNumber).filter(Boolean))].join(', ')||'—'}</td>
      </tr>
     ))}
    </tbody></table>
   </div>
  </div>
 );
}
return <ListSalesInvoicesInner contacts={contacts}/>;}

function GSI_F({label,children}){
 return <div style={{display:'flex',flexDirection:'column',gap:3,minWidth:0}}><span style={{fontSize:11,color:'#6b7280',fontWeight:600}}>{label}</span>{children}</div>;
}

export function GenerateSalesInvoice(){
 const[mainTab,setMainTab]=useState('invoice');
 const[contacts,setContacts]=useState([]);
 const[masterItems,setMasterItems]=useState([]);
 const[n,setN]=useState(0);
 useEffect(()=>{api('/contacts').then(setContacts).catch(()=>{})},[n]);
 useEffect(()=>{api('/items?isActive=true').then(setMasterItems).catch(()=>{})},[]);

 const today=new Date();
 const fmt=d=>`${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;

 const[prefix,setPrefix]=useState('INV');
 const[billDate,setBillDate]=useState(fmt(today));
 const[invoiceNo,setInvoiceNo]=useState('91');
 const[selectedContact,setSelectedContact]=useState('');
 const[contactName,setContactName]=useState('');
 const[contactGst,setContactGst]=useState('');
 const[placeOfSupply,setPlaceOfSupply]=useState('');
 const[mobile,setMobile]=useState('');
 const[pan,setPan]=useState('');
 const[aadhar,setAadhar]=useState('');
 const[ewayBill,setEwayBill]=useState('');
 const[vehicleNo,setVehicleNo]=useState('');
 const[orderRef,setOrderRef]=useState('');
 const[transporter,setTransporter]=useState('');
 const[rows,setRows]=useState([EMPTY_ITEM_ROW()]);
 const[saved,setSaved]=useState(false),[err,setErr]=useState('');

 const pickContact=id=>{
 setSelectedContact(id);
 if(!id){setContactName('');setContactGst('');setMobile('');setPan('');return;}
 const c=contacts.find(x=>x._id===id);
 if(!c)return;
 setContactName(c.companyName||'');
 setContactGst(c.gstin||'');
 setMobile(c.mobile||'');
 setPan(c.pan||'');
 setPlaceOfSupply(c.address?.state||'');
 };

 const setRow=(i,k,val)=>{
 setRows(prev=>{
 const next=[...prev];
 next[i]={...next[i],[k]:val};
 if(['qty','rate','gstPct'].includes(k)) next[i]=calcRow(next[i]);
 return next;
 });
 };

 const addRow=()=>setRows(r=>[...r,EMPTY_ITEM_ROW()]);
 const removeRow=i=>setRows(r=>r.filter((_,idx)=>idx!==i));

 const grandTotal=rows.reduce((t,r)=>t+(parseFloat(r.sTot)||0),0);

 const save=async e=>{
 e.preventDefault();setErr('');setSaved(false);
 const items=rows.filter(r=>r.item||r.qty||r.rate);
 if(!items.length){setErr('Add at least one item row');return;}
 try{
 await api('/sales-invoices','POST',{
 prefix,billDate,invoiceNo,contactId:selectedContact,contactName,contactGst,
 placeOfSupply,mobile,pan,aadhar,ewayBill,vehicleNo,orderRef,transporter,
 items,grandTotal
 });
 setSaved(true);
 }catch(x){setErr(x.message);}
 };

 // ── shared header-field style ────────────────────────────────
 const fld={padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,
  width:'100%',minWidth:0,boxSizing:'border-box',background:'#fff',height:36,outline:'none'};
 const F=GSI_F;

 // ── CSS Grid column definition (single source of truth) ──────
 // Each token is the track size for that column.
 // Using minmax(0,Xpx) so the track never grows beyond X but also
 // never forces overflow — the outer scroll wrapper handles that.
 const GRID='180px 64px 60px 76px 76px 72px 72px 64px 64px 104px 104px 72px 80px 36px';

 // column metadata: [header, dataKey, editable, inputType]
 const COLS=[
  ['Item',        'item',     true,  'select'],
  ['GST %',       'gstPct',   true,  'number'],
  ['Qty',         'qty',      true,  'number'],
  ['Rate',        'rate',     true,  'number'],
  ['AMT',         'amt',      false, null],
  ['T.I',         'ti',       false, null],
  ['B.Rate',      'bRate',    false, null],
  ['SGST %',      'sgst',     false, null],
  ['CGST %',      'cgst',     false, null],
  ['P.O. Number', 'poNumber', true,  'text'],
  ['D.C. Number', 'dcNumber', true,  'text'],
  ['T.GST',       'tGst',     false, null],
  ['S.TOT',       'sTot',     false, null],
  // last track (36px) is the delete button — no header entry needed
 ];

 // shared grid-row style used by both header and every data row
 const gridRow={
  display:'grid',
  gridTemplateColumns:GRID,
  columnGap:10,          // ← the 10px gap between every column
  alignItems:'center',
  minWidth:0,
  padding:'0 10px',      // left/right breathing room inside the scroll area
 };

 // input / display-cell styles — width:100% fills the grid track,
 // min-width:0 prevents the track from expanding beyond its definition
 const edInp={
  width:'100%',minWidth:0,boxSizing:'border-box',
  height:32,padding:'0 7px',
  border:'1px solid #cbd5e1',borderRadius:5,
  fontSize:12,background:'#fff',color:'#1e293b',outline:'none',
 };
 const calcCell={
  width:'100%',minWidth:0,boxSizing:'border-box',
  height:32,padding:'0 7px',lineHeight:'32px',
  border:'1px solid #bae6fd',borderRadius:5,
  fontSize:12,background:'#f0f9ff',color:'#0369a1',
  fontWeight:600,textAlign:'right',
 };
 const totCell={
  ...calcCell,
  border:'1px solid #86efac',background:'#f0fdf4',
  color:'#15803d',fontWeight:700,
 };

 // minimum total width so the scroll wrapper knows when to scroll
 // = sum of all track px values + (14 tracks - 1) * 10px gap + 2*10px padding
 const MIN_W=180+64+60+76+76+72+72+64+64+104+104+72+80+36+(13*10)+(2*10);

 return(
  <div style={{maxWidth:1400}}>
   <div className="sub-tabs" style={{marginBottom:14}}>
    <button className={mainTab==='invoice'?'on':''} onClick={()=>setMainTab('invoice')}>🧾 Generate Invoice</button>
    <button className={mainTab==='po'?'on':''} onClick={()=>setMainTab('po')}>📦 Sales P.O.</button>
   </div>

   {mainTab==='po'&&<SalesPO/>}
   {mainTab==='invoice'&&<form onSubmit={save} style={{display:'block',background:'#fff',border:'1px solid #e2e8f0',
    borderRadius:12,padding:'24px',marginBottom:0,boxShadow:'0 1px 6px rgba(0,0,0,.07)'}}>

    {/* ── Invoice Details header ── */}
    <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:8,
     padding:'16px 20px',marginBottom:20}}>
     <div style={{fontWeight:700,fontSize:12,color:'#475569',marginBottom:14,
      textTransform:'uppercase',letterSpacing:.6}}>Invoice Details</div>
     <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:'12px 16px'}}>
      <F label="Invoice No Prefix"><input style={fld} value={prefix} onChange={e=>setPrefix(e.target.value)}/></F>
      <F label="Bill Date"><input style={fld} value={billDate} onChange={e=>setBillDate(e.target.value)} placeholder="DD-MM-YYYY"/></F>
      <F label="Invoice Number"><input style={fld} value={invoiceNo} onChange={e=>setInvoiceNo(e.target.value)}/></F>
      <F label="Select Contact">
       <select style={fld} value={selectedContact} onChange={e=>pickContact(e.target.value)}>
        <option value="">Select Contact</option>
        {contacts.map(c=><option key={c._id} value={c._id}>{c.companyName}</option>)}
       </select>
      </F>
      <F label="Contact Name"><input style={fld} value={contactName} onChange={e=>setContactName(e.target.value)}/></F>
      <F label="Contact GST Number"><input style={fld} value={contactGst} onChange={e=>setContactGst(e.target.value)} maxLength={15}/></F>
      <F label="Place of Supply">
       <select style={fld} value={placeOfSupply} onChange={e=>setPlaceOfSupply(e.target.value)}>
        <option value="">Select State</option>
        {STATES_LIST.map(s=><option key={s} value={s}>{s}</option>)}
       </select>
      </F>
      <F label="Mobile"><input style={fld} value={mobile} onChange={e=>setMobile(e.target.value)}/></F>
      <F label="PAN No."><input style={fld} value={pan} onChange={e=>setPan(e.target.value.toUpperCase())} maxLength={10}/></F>
      <F label="Aadhar No."><input style={fld} value={aadhar} onChange={e=>setAadhar(e.target.value)} maxLength={14}/></F>
      <F label="E-way Bill No."><input style={fld} value={ewayBill} onChange={e=>setEwayBill(e.target.value)}/></F>
      <F label="Vehicle No."><input style={fld} value={vehicleNo} onChange={e=>setVehicleNo(e.target.value)}/></F>
      <F label="Order Ref. No."><input style={fld} value={orderRef} onChange={e=>setOrderRef(e.target.value)}/></F>
      <F label="Transporter"><input style={fld} value={transporter} onChange={e=>setTransporter(e.target.value)}/></F>
     </div>
    </div>

    {/* ── Item Details ── */}
    <div style={{fontWeight:700,fontSize:12,color:'#475569',marginBottom:10,
     textTransform:'uppercase',letterSpacing:.6}}>Item Details</div>

    {/* Scroll wrapper — horizontal scroll on small screens, never squishes */}
    <div style={{overflowX:'auto',WebkitOverflowScrolling:'touch',
     border:'1px solid #e2e8f0',borderRadius:8,marginBottom:14}}>

     {/* Inner container — enforces minimum width */}
     <div style={{minWidth:MIN_W}}>

      {/* ── Header row ── */}
      <div style={{
       ...gridRow,
       background:'#f1f5f9',
       borderBottom:'2px solid #cbd5e1',
       height:38,
      }}>
       {COLS.map(([h])=>(
        <div key={h} style={{
         fontSize:11,fontWeight:700,color:'#475569',
         textTransform:'uppercase',letterSpacing:.4,
         whiteSpace:'nowrap',textAlign:'center',
         overflow:'hidden',textOverflow:'ellipsis',
        }}>{h}</div>
       ))}
       <div/>{/* spacer for delete col */}
      </div>

      {/* ── Data rows ── */}
      {rows.map((r,i)=>(
       <div key={i} style={{
        ...gridRow,
        background:i%2===0?'#fff':'#fafbff',
        borderBottom:'1px solid #f1f5f9',
        paddingTop:6,
        paddingBottom:6,
       }}>

        {COLS.map(([,key,editable,type])=>(
         <div key={key} style={{minWidth:0}}>
          {editable
           ? (key==='item'
             ? <select style={{...edInp,paddingRight:4}} value={r.itemId||''} onChange={e=>{
                 const it=masterItems.find(x=>x._id===e.target.value);
                 if(it){
                   const next={...r,itemId:it._id,item:it.name,gstPct:it.gstRate||'',rate:it.rate||''};
                   setRows(prev=>{const a=[...prev];a[i]=calcRow(next);return a;});
                 }else{
                   setRows(prev=>{const a=[...prev];a[i]={...a[i],itemId:'',item:''};return a;});
                 }
               }}>
                <option value="">— select or type —</option>
                {masterItems.map(it=><option key={it._id} value={it._id}>{it.name}{it.hsnSac?` (${it.hsnSac})`:''}</option>)}
               </select>
             : <input
                 style={edInp}
                 type={type||'text'}
                 value={r[key]}
                 min={type==='number'?0:undefined}
                 onChange={e=>setRow(i,key,e.target.value)}
               />)
           : <div style={key==='sTot'?totCell:calcCell}>{r[key]||''}</div>
          }
         </div>
        ))}

        {/* delete button */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'center',minWidth:0}}>
         {rows.length>1&&(
          <button type="button" onClick={()=>removeRow(i)}
           style={{width:24,height:24,padding:0,fontSize:13,lineHeight:'22px',
            background:'#fee2e2',color:'#b91c1c',
            border:'1px solid #fecaca',borderRadius:4,cursor:'pointer',flexShrink:0}}>✕</button>
         )}
        </div>

       </div>
      ))}

     </div>{/* end inner container */}
    </div>{/* end scroll wrapper */}

    {/* ── Footer ── */}
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',
     flexWrap:'wrap',gap:10,marginBottom:18}}>
     <button type="button" onClick={addRow}
      style={{padding:'7px 18px',fontSize:13,fontWeight:500,
       background:'#f1f5f9',border:'1px solid #cbd5e1',borderRadius:6,cursor:'pointer'}}>
      + Add Row
     </button>
     <div style={{background:'#f0fdf4',border:'1px solid #86efac',borderRadius:8,
      padding:'8px 20px',fontWeight:700,fontSize:15,color:'#15803d'}}>
      Grand Total: ₹{grandTotal.toFixed(2)}
     </div>
    </div>

    {err&&<div style={{color:'#dc2626',fontSize:13,marginBottom:12,padding:'9px 14px',
     background:'#fef2f2',borderRadius:6,border:'1px solid #fecaca'}}>⚠ {err}</div>}
    {saved&&<div style={{color:'#16a34a',fontSize:13,marginBottom:12,padding:'9px 14px',
     background:'#f0fdf4',borderRadius:6,border:'1px solid #86efac'}}>✓ Invoice saved successfully!</div>}

    <button type="submit" className="p">Save Invoice</button>
   </form>}

  </div>
 );
}

export function SalesPO(){
 const[tab,setTab]=useState('create');
 const[contacts,setContacts]=useState([]),[all,setAll]=useState([]),[n,setN]=useState(0),R=()=>setN(c=>c+1);
 const[masterItems,setMasterItems]=useState([]);
 useEffect(()=>{api('/items').then(setMasterItems).catch(()=>{})},[]);
 const today2=new Date();
 const fmt=d=>`${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
 const[prefix,setPrefix]=useState('PO');
 const[poDate,setPoDate]=useState(fmt(today2));
 const[poNumber,setPoNumber]=useState('');
 const[selectedContact,setSelectedContact]=useState('');
 const[contactName,setContactName]=useState('');
 const[contactGst,setContactGst]=useState('');
 const[deliveryDate,setDeliveryDate]=useState(fmt(today2));
 const[kindAtten,setKindAtten]=useState('');
 const[poText,setPoText]=useState('');
 const[rows,setRows]=useState([{item:'',qty:'',rate:'',gstPct:'',amt:''}]);
 const[err,setErr]=useState(''),[saved,setSaved]=useState(false);
 const[editing,setEditing]=useState(null);

 useEffect(()=>{api('/contacts').then(setContacts).catch(()=>{})},[]);
 useEffect(()=>{if(tab==='list')api('/sales-po').then(setAll).catch(()=>{})},[tab,n]);

 const pickContact=id=>{
  setSelectedContact(id);
  if(!id){setContactName('');setContactGst('');return;}
  const c=contacts.find(x=>x._id===id);
  if(c){setContactName(c.companyName||'');setContactGst(c.gstin||'');}
 };

 const calcRow=(r)=>{
  const qty=parseFloat(r.qty)||0,rate=parseFloat(r.rate)||0,gst=parseFloat(r.gstPct)||0;
  const base=+(qty*rate).toFixed(2);
  const gstAmt=+(base*gst/100).toFixed(2);
  return{...r,amt:base?(base+gstAmt).toFixed(2):''};
 };
 const setRow=(i,k,val)=>setRows(prev=>{const next=[...prev];next[i]={...next[i],[k]:val};if(['qty','rate','gstPct'].includes(k))next[i]=calcRow(next[i]);return next;});
 const grandTotal=rows.reduce((t,r)=>t+(parseFloat(r.amt)||0),0);

 const resetForm=()=>{
  setPrefix('PO');setPoDate(fmt(today2));setPoNumber('');setSelectedContact('');setContactName('');
  setContactGst('');setDeliveryDate(fmt(today2));setKindAtten('');setPoText('');
  setRows([{item:'',qty:'',rate:'',gstPct:'',amt:''}]);setEditing(null);setErr('');setSaved(false);
 };

 const startEdit=po=>{
  setPrefix(po.prefix||'PO');setPoDate(po.poDate||'');setPoNumber(po.poNumber||'');
  setSelectedContact(po.contactId||'');setContactName(po.contactName||'');setContactGst(po.contactGst||'');
  setDeliveryDate(po.deliveryDate||'');setKindAtten(po.kindAtten||'');setPoText(po.poText||'');
  setRows(po.items?.length?po.items:[{item:'',qty:'',rate:'',gstPct:'',amt:''}]);
  setEditing(po);setErr('');setSaved(false);setTab('create');
 };

 const save=async e=>{
  e.preventDefault();setErr('');setSaved(false);
  const items=rows.filter(r=>r.item||r.qty||r.rate);
  if(!items.length){setErr('Add at least one item row');return;}
  try{
   const body={prefix,poDate,poNumber,contactId:selectedContact,contactName,contactGst,deliveryDate,kindAtten,poText,items:JSON.stringify(items),grandTotal};
   if(editing)await api('/sales-po/'+editing._id,'PUT',body);
   else await api('/sales-po','POST',body);
   setSaved(true);R();
   if(!editing)resetForm();
  }catch(x){setErr(x.message);}
 };

 const fld={padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,width:'100%',boxSizing:'border-box',background:'#fff',height:36,outline:'none'};
 const F=GSI_F;
 const edInp={width:'100%',boxSizing:'border-box',height:32,padding:'0 7px',border:'1px solid #cbd5e1',borderRadius:5,fontSize:12,background:'#fff',outline:'none'};
 const calcCell={width:'100%',boxSizing:'border-box',height:32,padding:'0 7px',lineHeight:'32px',border:'1px solid #bae6fd',borderRadius:5,fontSize:12,background:'#f0f9ff',color:'#0369a1',fontWeight:600,textAlign:'right'};

 return(
  <div style={{maxWidth:1200}}>
   <div className="sub-tabs" style={{marginBottom:14}}>
    <button className={tab==='create'?'on':''} onClick={()=>{setTab('create');if(!editing)resetForm();}}>📋 {editing?'Edit P.O.':'Create P.O.'}</button>
    <button className={tab==='list'?'on':''} onClick={()=>setTab('list')}>📄 List P.O.</button>
   </div>

   {tab==='create'&&(
    <form onSubmit={save} style={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:12,padding:'24px',boxShadow:'0 1px 6px rgba(0,0,0,.07)'}}>
     <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:8,padding:'16px 20px',marginBottom:20}}>
      <div style={{fontWeight:700,fontSize:12,color:'#475569',marginBottom:14,textTransform:'uppercase',letterSpacing:.6}}>P.O. Details</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'12px 16px'}}>
       <F label="P. Prefix"><input style={fld} value={prefix} onChange={e=>setPrefix(e.target.value)}/></F>
       <F label="P O Date"><input style={fld} value={poDate} onChange={e=>setPoDate(e.target.value)} placeholder="DD-MM-YYYY"/></F>
       <F label="P O Number"><input style={fld} value={poNumber} onChange={e=>setPoNumber(e.target.value)}/></F>
       <F label="Select Contact">
        <select style={fld} value={selectedContact} onChange={e=>pickContact(e.target.value)}>
         <option value="">Select Contact</option>
         {contacts.map(c=><option key={c._id} value={c._id}>{c.companyName}</option>)}
        </select>
       </F>
       <F label="Contact Name"><input style={fld} value={contactName} onChange={e=>setContactName(e.target.value)}/></F>
       <F label="Contact GST Number"><input style={fld} value={contactGst} onChange={e=>setContactGst(e.target.value)} maxLength={15}/></F>
       <F label="Delivery Date"><input style={fld} value={deliveryDate} onChange={e=>setDeliveryDate(e.target.value)} placeholder="DD-MM-YYYY"/></F>
       <F label="Kind Atten"><input style={fld} value={kindAtten} onChange={e=>setKindAtten(e.target.value)}/></F>
       <div style={{gridColumn:'1/-1'}}><F label="PO Text"><textarea style={{...fld,height:'auto',minHeight:64,resize:'vertical'}} value={poText} onChange={e=>setPoText(e.target.value)}/></F></div>
      </div>
     </div>

     <div style={{fontWeight:700,fontSize:12,color:'#475569',marginBottom:10,textTransform:'uppercase',letterSpacing:.6}}>Item Details</div>
     <div style={{overflowX:'auto',border:'1px solid #e2e8f0',borderRadius:8,marginBottom:14}}>
      <table style={{width:'100%',borderCollapse:'collapse',tableLayout:'fixed'}}>
       <colgroup><col/><col style={{width:80}}/><col style={{width:90}}/><col style={{width:80}}/><col style={{width:100}}/><col style={{width:36}}/></colgroup>
       <thead><tr style={{background:'#f1f5f9',borderBottom:'2px solid #cbd5e1'}}>
        {['Item','Qty','Rate','GST%','Amt',''].map(h=><th key={h} style={{fontSize:11,fontWeight:700,color:'#475569',textTransform:'uppercase',letterSpacing:.4,padding:'0 8px',height:38,textAlign:'left'}}>{h}</th>)}
       </tr></thead>
       <tbody>{rows.map((r,i)=>(
        <tr key={i} style={{background:i%2===0?'#fff':'#fafbff',borderBottom:'1px solid #f1f5f9'}}>
         <td style={{padding:'6px 8px'}}>
          <select style={edInp} value={r.itemId||''} onChange={e=>{
           const it=masterItems.find(x=>x._id===e.target.value);
           setRows(prev=>{const next=[...prev];next[i]={...next[i],itemId:it?._id||'',item:it?.name||e.target.value,gstPct:it?.gstRate||next[i].gstPct,rate:it?.rate||next[i].rate};if(it)next[i]=calcRow(next[i]);return next;});
          }}>
           <option value="">— select item —</option>
           {masterItems.map(it=><option key={it._id} value={it._id}>{it.name}</option>)}
          </select>
         </td>
         <td style={{padding:'6px 8px'}}><input style={edInp} type="number" min={0} value={r.qty} onChange={e=>setRow(i,'qty',e.target.value)}/></td>
         <td style={{padding:'6px 8px'}}><input style={edInp} type="number" min={0} value={r.rate} onChange={e=>setRow(i,'rate',e.target.value)}/></td>
         <td style={{padding:'6px 8px'}}><input style={edInp} type="number" min={0} value={r.gstPct} onChange={e=>setRow(i,'gstPct',e.target.value)}/></td>
         <td style={{padding:'6px 8px'}}><div style={calcCell}>{r.amt||''}</div></td>
         <td style={{padding:'6px 8px',textAlign:'center'}}>{rows.length>1&&<button type="button" onClick={()=>setRows(r=>r.filter((_,idx)=>idx!==i))} style={{width:24,height:24,padding:0,fontSize:13,background:'#fee2e2',color:'#b91c1c',border:'1px solid #fecaca',borderRadius:4,cursor:'pointer'}}>✕</button>}</td>
        </tr>
       ))}</tbody>
      </table>
     </div>

     <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:10,marginBottom:18}}>
      <button type="button" onClick={()=>setRows(r=>[...r,{item:'',qty:'',rate:'',gstPct:'',amt:''}])} style={{padding:'7px 18px',fontSize:13,background:'#f1f5f9',border:'1px solid #cbd5e1',borderRadius:6,cursor:'pointer'}}>+ Add Row</button>
      <div style={{background:'#f0fdf4',border:'1px solid #86efac',borderRadius:8,padding:'8px 20px',fontWeight:700,fontSize:15,color:'#15803d'}}>Grand Total: ₹{grandTotal.toFixed(2)}</div>
     </div>

     {err&&<div style={{color:'#dc2626',fontSize:13,marginBottom:12,padding:'9px 14px',background:'#fef2f2',borderRadius:6,border:'1px solid #fecaca'}}>⚠ {err}</div>}
     {saved&&<div style={{color:'#16a34a',fontSize:13,marginBottom:12,padding:'9px 14px',background:'#f0fdf4',borderRadius:6,border:'1px solid #86efac'}}>✓ P.O. {editing?'updated':'saved'} successfully!</div>}
     <div style={{display:'flex',gap:8}}>
      <button type="submit" className="p">{editing?'Update P.O.':'Save P.O.'}</button>
      {editing&&<button type="button" onClick={resetForm} style={{padding:'8px 18px',borderRadius:6,border:'1px solid #d1d5db',background:'#fff',cursor:'pointer'}}>Cancel</button>}
     </div>
    </form>
   )}

   {tab==='list'&&(
    <div className="table-wrap">
     <table><thead><tr><th>P.O. #</th><th>Date</th><th>Contact</th><th>Delivery Date</th><th>Grand Total</th><th>Status</th><th>Actions</th></tr></thead>
     <tbody>{all.length===0
      ?<tr><td colSpan={7} style={{textAlign:'center',color:'#6b7280',padding:20}}>No P.O. records found</td></tr>
      :all.map(po=>(
       <tr key={po._id}>
        <td style={{fontWeight:600}}>{(po.prefix||'PO')+'-'+(po.poNumber||'')}</td>
        <td>{po.poDate||'—'}</td>
        <td>{po.contactName||'—'}</td>
        <td>{po.deliveryDate||'—'}</td>
        <td style={{fontWeight:600}}>₹{(+po.grandTotal||0).toFixed(2)}</td>
        <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:po.status==='confirmed'?'#dcfce7':po.status==='cancelled'?'#fee2e2':'#f3f4f6',color:po.status==='confirmed'?'#166534':po.status==='cancelled'?'#991b1b':'#374151'}}>{po.status}</span></td>
        <td style={{display:'flex',gap:4}}>
         <button onClick={()=>startEdit(po)}>Edit</button>
         <button onClick={async()=>{if(confirm('Delete?')){await api('/sales-po/'+po._id,'DELETE');R();}}}>Del</button>
        </td>
       </tr>
      ))}
     </tbody></table>
    </div>
   )}
  </div>
 );
}

const TDS_SECTIONS=[{value:'194A',label:'194A – Interest',rate:10},{value:'194C',label:'194C – Contractor',rate:1},{value:'194D',label:'194D – Insurance',rate:5},{value:'194H',label:'194H – Commission',rate:5},{value:'194I',label:'194I – Rent',rate:10},{value:'194J',label:'194J – Professional/Technical',rate:10},{value:'194Q',label:'194Q – Purchase of Goods',rate:0.1},{value:'Other',label:'Other',rate:0}];

const MSE_i2={width:'100%',padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,boxSizing:'border-box',background:'#fff',height:34};
const MSE_hi={...MSE_i2,background:'#dcfce7',fontWeight:600};
const MSE_yi={...MSE_i2,background:'#fef9c3',fontWeight:600};
const MSE_g4={display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px 14px',padding:'14px 16px'};
const MSE_g8={display:'grid',gridTemplateColumns:'repeat(8,1fr)',gap:'10px 14px',padding:'14px 16px'};
function MSE_F({label,children,span}){
 return <div style={{display:'flex',flexDirection:'column',gap:3,gridColumn:span?`span ${span}`:undefined}}>
  <label style={{fontSize:11,color:'#6b7280',fontWeight:600,whiteSpace:'nowrap'}}>{label}</label>
  {children}
 </div>;
}
function MSE_SH({bg,border,color,title,right}){
 return <div style={{background:bg,borderBottom:`1px solid ${border}`,padding:'8px 16px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
  <span style={{fontWeight:700,fontSize:11,color,textTransform:'uppercase',letterSpacing:.7}}>{title}</span>
  {right}
 </div>;
}

function ManualSalesEntry({parties,banks,onSaved}){
 const today=new Date().toISOString().slice(0,10);
 const n=v=>+(v||0);
 const[v,setV]=useState({party:'',salesType:'product',number:'',date:today,dueDate:'',description:'',
  qty:'',rate:'',taxableAmount:'',cgst:'',sgst:'',igst:'',totalGst:'',invoiceTotal:'',
  tdsApplicable:false,tdsSection:'194J',tdsRate:10,tdsAmount:'',netReceivable:'',
  paymentStatus:'pending',file:null});
 const[err,setErr]=useState(''),[ok,setOk]=useState('');
 const[savedList,setSavedList]=useState([]);

 const set=k=>e=>{
  const val=e.target.type==='file'?e.target.files[0]:e.target.type==='checkbox'?e.target.checked:e.target.value;
  setV(prev=>{
  const next={...prev,[k]:val};
  // auto-calc qty*rate -> taxableAmount
  if(k==='qty'||k==='rate'){
   const t=+(n(k==='qty'?val:next.qty)*n(k==='rate'?val:next.rate)).toFixed(2);
   if(t){next.taxableAmount=t;
    const cg=+(t*n(next.cgst<=100?next.cgst:0)/100).toFixed(2)||n(next.cgst);
    const sg=+(t*n(next.sgst<=100?next.sgst:0)/100).toFixed(2)||n(next.sgst);
    const ig=+(t*n(next.igst<=100?next.igst:0)/100).toFixed(2)||n(next.igst);
    next.totalGst=+(cg+sg+ig).toFixed(2);next.invoiceTotal=+(t+next.totalGst).toFixed(2);
   }
  }
  if(k==='taxableAmount'){
   const t=n(val);
   // if cgst/sgst/igst look like rates (<=100), recalc amounts
   const cg=n(next.cgst)<=100&&n(next.cgst)>0?+(t*n(next.cgst)/100).toFixed(2):n(next.cgst);
   const sg=n(next.sgst)<=100&&n(next.sgst)>0?+(t*n(next.sgst)/100).toFixed(2):n(next.sgst);
   const ig=n(next.igst)<=100&&n(next.igst)>0?+(t*n(next.igst)/100).toFixed(2):n(next.igst);
   next.totalGst=+(cg+sg+ig).toFixed(2);next.invoiceTotal=+(t+next.totalGst).toFixed(2);
   if(next.tdsApplicable){const tds=+(t*n(next.tdsRate)/100).toFixed(2);next.tdsAmount=tds;next.netReceivable=+(t-tds).toFixed(2);}
  }
  if(['cgst','sgst','igst'].includes(k)){
   const tg=+(n(next.cgst)+n(next.sgst)+n(next.igst)).toFixed(2);
   next.totalGst=tg;next.invoiceTotal=+(n(next.taxableAmount)+tg).toFixed(2);
  }
  if(k==='tdsSection'){const found=TDS_SECTIONS.find(s=>s.value===val);if(found){next.tdsRate=found.rate;const tds=+(n(next.taxableAmount)*found.rate/100).toFixed(2);next.tdsAmount=tds;next.netReceivable=+(n(next.taxableAmount)-tds).toFixed(2);}}
  if(k==='tdsRate'){const tds=+(n(next.taxableAmount)*n(val)/100).toFixed(2);next.tdsAmount=tds;next.netReceivable=+(n(next.taxableAmount)-tds).toFixed(2);}
  if(k==='tdsAmount'){next.netReceivable=+(n(next.taxableAmount)-n(val)).toFixed(2);}
  return next;
 });
};

 const save=async e=>{
  e.preventDefault();setErr('');setOk('');
  if(!v.party)return setErr('Select a customer');
  if(!v.number)return setErr('Invoice number required');
  if(!n(v.taxableAmount)&&!n(v.invoiceTotal))return setErr('Enter taxable amount');
  try{
   // 1. Save invoice
   const fd=new FormData();
   const tax=n(v.totalGst);const amount=n(v.taxableAmount)||n(v.invoiceTotal)-tax;
   Object.entries({party:v.party,kind:'sales',salesType:v.salesType,number:v.number,date:v.date,
    dueDate:v.dueDate,description:v.description,qty:v.qty,rate:v.rate,amount,tax,total:n(v.invoiceTotal)||amount+tax}).forEach(([k,x])=>{if(x!==''&&x!=null)fd.append(k,x);});
   if(v.file)fd.append('file',v.file);
   await api('/invoices','POST',fd,true);
   // 2. Save GST Received record
   const gfd=new FormData();
   const party=parties?.find(p=>p._id===v.party);
   Object.entries({invoiceNumber:v.number,invoiceDate:v.date,customerName:party?.name||'',gstin:party?.gstin||'',
    taxableAmount:amount,cgst:n(v.cgst),sgst:n(v.sgst),igst:n(v.igst),totalGst:tax,
    invoiceTotal:n(v.invoiceTotal)||amount+tax,paymentStatus:v.paymentStatus}).forEach(([k,x])=>gfd.append(k,x));
   if(v.file)gfd.append('file',v.file);
   await api('/tax/gst-received','POST',gfd,true).catch(()=>{});// ignore dup
   // 3. Save TDS Collection record if applicable
   if(v.tdsApplicable&&n(v.tdsAmount)>0){
    const tfd=new FormData();
    Object.entries({invoiceNumber:v.number,invoiceDate:v.date,customerName:party?.name||'',pan:party?.pan||'',
     tdsSection:v.tdsSection,tdsRate:n(v.tdsRate),taxableAmount:amount,tdsAmount:n(v.tdsAmount),
     netReceivable:n(v.netReceivable),tdsStatus:'pending'}).forEach(([k,x])=>tfd.append(k,x));
    if(v.file)tfd.append('file',v.file);
    await api('/tax/tds-collection','POST',tfd,true).catch(()=>{});
   }
   const partyObj=parties?.find(p=>p._id===v.party);
   setSavedList(prev=>[{
    number:v.number,date:v.date,dueDate:v.dueDate,
    customer:partyObj?.name||'',salesType:v.salesType,
    taxableAmount:n(v.taxableAmount),cgst:n(v.cgst),sgst:n(v.sgst),igst:n(v.igst),
    totalGst:n(v.totalGst),invoiceTotal:n(v.invoiceTotal),
    gstStatus:v.paymentStatus,
    tdsApplicable:v.tdsApplicable,tdsSection:v.tdsSection,tdsRate:n(v.tdsRate),
    tdsAmount:n(v.tdsAmount),netReceivable:n(v.netReceivable),
   },...prev]);
   setOk('Invoice saved! GST'+(v.tdsApplicable?' & TDS':'')+' records captured.');onSaved();
   setV(p=>({...p,number:'',description:'',qty:'',rate:'',taxableAmount:'',cgst:'',sgst:'',igst:'',totalGst:'',invoiceTotal:'',tdsAmount:'',netReceivable:'',file:null}));
  }catch(x){setErr(x.message);}
 };

 const i2=MSE_i2,hi=MSE_hi,yi=MSE_yi,F=MSE_F,SH=MSE_SH,g4=MSE_g4,g8=MSE_g8;

 return(
  <div style={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:12,overflow:'hidden',boxShadow:'0 1px 6px rgba(0,0,0,.07)'}}>
   {/* Page header */}
   <div style={{background:'linear-gradient(135deg,#1e1b4b,#4f46e5)',padding:'14px 20px'}}>
    <div style={{color:'#fff',fontWeight:700,fontSize:15}}>✏️ Manual Sales Invoice Entry</div>
    <div style={{color:'rgba(255,255,255,.65)',fontSize:12,marginTop:2}}>Captures invoice + GST received + TDS collection in one step</div>
   </div>

   <form onSubmit={save} style={{display:'block',padding:0,margin:0,border:'none',boxShadow:'none',background:'transparent'}}>

    {/* ── Section 1: Invoice Details ── */}
    <div style={{border:'1px solid #e2e8f0',borderRadius:0,borderTop:'none'}}>
     <SH bg="#f8fafc" border="#e2e8f0" color="#475569" title="① Invoice Details"/>
     <div style={{...g4,gridTemplateColumns:'repeat(4,1fr)'}}>
      <F label="Customer *">
       <select style={i2} value={v.party} onChange={set('party')} required>
        <option value="">Select customer</option>
        {parties?.map(p=><option key={p._id} value={p._id}>{p.name}</option>)}
       </select>
      </F>
      <F label="Sales Type">
       <select style={i2} value={v.salesType} onChange={set('salesType')}>
        <option value="product">Product</option>
        <option value="service">Service</option>
        <option value="reimbursement">Reimbursement</option>
       </select>
      </F>
      <F label="Invoice No *"><input style={i2} value={v.number} onChange={set('number')} placeholder="INV-001" required/></F>
      <F label="Invoice Date"><input type="date" style={i2} value={v.date} onChange={set('date')}/></F>
      <F label="Due Date"><input type="date" style={i2} value={v.dueDate} onChange={set('dueDate')}/></F>
      <F label="Qty"><input type="number" style={i2} value={v.qty} onChange={set('qty')} placeholder="0" min={0}/></F>
      <F label="Rate ₹"><input type="number" style={i2} value={v.rate} onChange={set('rate')} placeholder="0" min={0}/></F>
      <F label="Description"><input style={i2} value={v.description} onChange={set('description')} placeholder="Optional"/></F>
     </div>
     {/* File upload row */}
     <div style={{padding:'0 16px 14px',display:'flex',alignItems:'center',gap:10}}>
      <label style={{fontSize:11,color:'#6b7280',fontWeight:600,whiteSpace:'nowrap'}}>Attach Invoice (PDF/Image)</label>
      <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{fontSize:12,flex:1}} onChange={set('file')}/>
     </div>
    </div>

    {/* ── Section 2: GST Received ── */}
    <div style={{border:'1px solid #86efac',borderRadius:0,marginTop:10}}>
     <SH bg="#f0fdf4" border="#86efac" color="#15803d" title="② GST Received"/>
     <div style={{...g8,gridTemplateColumns:'repeat(7,1fr)'}}>
      <F label="Taxable Amount ₹ *"><input type="number" style={i2} value={v.taxableAmount} onChange={set('taxableAmount')} placeholder="0" min={0}/></F>
      <F label="CGST ₹"><input type="number" style={i2} value={v.cgst} onChange={set('cgst')} placeholder="0" min={0}/></F>
      <F label="SGST ₹"><input type="number" style={i2} value={v.sgst} onChange={set('sgst')} placeholder="0" min={0}/></F>
      <F label="IGST ₹"><input type="number" style={i2} value={v.igst} onChange={set('igst')} placeholder="0" min={0}/></F>
      <F label="Total GST ₹"><input type="number" style={hi} value={v.totalGst} onChange={set('totalGst')} placeholder="auto"/></F>
      <F label="Invoice Total ₹"><input type="number" style={hi} value={v.invoiceTotal} onChange={set('invoiceTotal')} placeholder="auto"/></F>
      <F label="GST Status">
       <select style={i2} value={v.paymentStatus} onChange={set('paymentStatus')}>
        <option value="pending">Pending</option>
        <option value="received">Received</option>
       </select>
      </F>
     </div>
    </div>

    {/* ── Section 3: TDS Collection ── */}
    <div style={{border:'1px solid #fde047',borderRadius:0,marginTop:10}}>
     <SH bg="#fefce8" border="#fde047" color="#a16207" title="③ TDS Collection"
      right={
       <label style={{display:'flex',alignItems:'center',gap:6,fontSize:12,fontWeight:600,color:'#a16207',cursor:'pointer'}}>
        <input type="checkbox" checked={v.tdsApplicable} onChange={set('tdsApplicable')} style={{width:14,height:14}}/>
        TDS applicable on this invoice
       </label>
      }/>
     {v.tdsApplicable
      ?<div style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr 1fr',gap:'10px 14px',padding:'14px 16px'}}>
        <F label="TDS Section">
         <select style={i2} value={v.tdsSection} onChange={set('tdsSection')}>
          {TDS_SECTIONS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
         </select>
        </F>
        <F label="TDS Rate %"><input type="number" style={i2} value={v.tdsRate} onChange={set('tdsRate')} min={0}/></F>
        <F label="TDS Amount ₹"><input type="number" style={yi} value={v.tdsAmount} onChange={set('tdsAmount')} placeholder="auto"/></F>
        <F label="Net Receivable ₹"><input type="number" style={yi} value={v.netReceivable} onChange={set('netReceivable')} placeholder="auto"/></F>
       </div>
      :<div style={{padding:'10px 16px',fontSize:12,color:'#a16207'}}>Enable the checkbox to capture TDS deducted by the customer on this invoice.</div>
     }
    </div>

    {/* ── Footer ── */}
    <div style={{padding:'14px 16px',display:'flex',alignItems:'center',gap:12,borderTop:'1px solid #e2e8f0',marginTop:10,background:'#f8fafc',borderRadius:'0 0 12px 12px'}}>
     <button type="submit" className="p" style={{padding:'9px 24px',fontSize:13.5,fontWeight:600}}>💾 Save Invoice + Capture GST/TDS</button>
     {err&&<span style={{color:'#dc2626',fontSize:13}}>⚠ {err}</span>}
     {ok&&<span style={{color:'#16a34a',fontSize:13}}>✓ {ok}</span>}
    </div>

   </form>

   {/* ── Saved Invoices Table ── */}
   {savedList.length>0&&(
    <div style={{marginTop:20,border:'1px solid #e2e8f0',borderRadius:10,overflow:'hidden'}}>
     <div style={{background:'#f8fafc',borderBottom:'1px solid #e2e8f0',padding:'10px 16px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
      <span style={{fontWeight:700,fontSize:13,color:'#1e293b'}}>📋 Saved Invoices ({savedList.length})</span>
      <button onClick={()=>setSavedList([])} style={{fontSize:11,padding:'3px 10px',borderRadius:5,border:'1px solid #d1d5db',background:'#fff',cursor:'pointer',color:'#6b7280'}}>Clear</button>
     </div>
     <div style={{overflowX:'auto'}}>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}>
       <thead>
        <tr style={{background:'#f1f5f9',borderBottom:'2px solid #e2e8f0'}}>
         {['Invoice No','Date','Due Date','Customer','Type','Taxable Amt','CGST','SGST','IGST','Total GST','Invoice Total','GST Status','TDS Section','TDS %','TDS Amt','Net Receivable'].map(h=>(
          <th key={h} style={{padding:'8px 10px',textAlign:'left',fontWeight:700,color:'#475569',fontSize:11,textTransform:'uppercase',letterSpacing:.4,whiteSpace:'nowrap'}}>{h}</th>
         ))}
        </tr>
       </thead>
       <tbody>
        {savedList.map((r,i)=>(
         <tr key={i} style={{borderBottom:'1px solid #f1f5f9',background:i%2?'#fafafa':'#fff'}}>
          <td style={{padding:'8px 10px',fontWeight:700,color:'#4f46e5',whiteSpace:'nowrap'}}>{r.number}</td>
          <td style={{padding:'8px 10px',whiteSpace:'nowrap'}}>{r.date}</td>
          <td style={{padding:'8px 10px',whiteSpace:'nowrap',color:'#64748b'}}>{r.dueDate||'—'}</td>
          <td style={{padding:'8px 10px',maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.customer||'—'}</td>
          <td style={{padding:'8px 10px'}}><span style={{fontSize:10,padding:'2px 7px',borderRadius:10,background:'#dbeafe',color:'#1d4ed8'}}>{r.salesType}</span></td>
          <td style={{padding:'8px 10px',textAlign:'right',fontWeight:600}}>{inr(r.taxableAmount)}</td>
          <td style={{padding:'8px 10px',textAlign:'right'}}>{inr(r.cgst)}</td>
          <td style={{padding:'8px 10px',textAlign:'right'}}>{inr(r.sgst)}</td>
          <td style={{padding:'8px 10px',textAlign:'right'}}>{inr(r.igst)}</td>
          <td style={{padding:'8px 10px',textAlign:'right',fontWeight:600,color:'#0891b2'}}>{inr(r.totalGst)}</td>
          <td style={{padding:'8px 10px',textAlign:'right',fontWeight:700,color:'#4f46e5'}}>{inr(r.invoiceTotal)}</td>
          <td style={{padding:'8px 10px'}}><span style={{fontSize:10,padding:'2px 7px',borderRadius:10,background:r.gstStatus==='received'?'#dcfce7':'#fef3c7',color:r.gstStatus==='received'?'#166534':'#92400e'}}>{r.gstStatus}</span></td>
          <td style={{padding:'8px 10px',color:'#64748b'}}>{r.tdsApplicable?r.tdsSection:'—'}</td>
          <td style={{padding:'8px 10px',textAlign:'right'}}>{r.tdsApplicable?r.tdsRate+'%':'—'}</td>
          <td style={{padding:'8px 10px',textAlign:'right',color:'#dc2626',fontWeight:600}}>{r.tdsApplicable?inr(r.tdsAmount):'—'}</td>
          <td style={{padding:'8px 10px',textAlign:'right',fontWeight:700,color:'#16a34a'}}>{r.tdsApplicable?inr(r.netReceivable):'—'}</td>
         </tr>
        ))}
       </tbody>
       <tfoot>
        <tr style={{background:'#f8fafc',borderTop:'2px solid #e2e8f0',fontWeight:700}}>
         <td colSpan={5} style={{padding:'8px 10px',fontSize:12,color:'#374151'}}>TOTAL ({savedList.length})</td>
         <td style={{padding:'8px 10px',textAlign:'right'}}>{inr(savedList.reduce((t,r)=>t+r.taxableAmount,0))}</td>
         <td style={{padding:'8px 10px',textAlign:'right'}}>{inr(savedList.reduce((t,r)=>t+r.cgst,0))}</td>
         <td style={{padding:'8px 10px',textAlign:'right'}}>{inr(savedList.reduce((t,r)=>t+r.sgst,0))}</td>
         <td style={{padding:'8px 10px',textAlign:'right'}}>{inr(savedList.reduce((t,r)=>t+r.igst,0))}</td>
         <td style={{padding:'8px 10px',textAlign:'right',color:'#0891b2'}}>{inr(savedList.reduce((t,r)=>t+r.totalGst,0))}</td>
         <td style={{padding:'8px 10px',textAlign:'right',color:'#4f46e5'}}>{inr(savedList.reduce((t,r)=>t+r.invoiceTotal,0))}</td>
         <td colSpan={3}/>
         <td style={{padding:'8px 10px',textAlign:'right',color:'#dc2626'}}>{inr(savedList.reduce((t,r)=>t+r.tdsAmount,0))}</td>
         <td style={{padding:'8px 10px',textAlign:'right',color:'#16a34a'}}>{inr(savedList.reduce((t,r)=>t+r.netReceivable,0))}</td>
        </tr>
       </tfoot>
      </table>
     </div>
    </div>
   )}
  </div>
 );
}

export function SalesEntry(){
 const[tab,setTab]=useState('single');
 const[tpl,setTpl]=useState(undefined),[n,setN]=useState(0),[preview,setPreview]=useState(null),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 const[pl,setPl]=useState(null);
 const[bulkFile,setBulkFile]=useState(null),[bulkResults,setBulkResults]=useState([]);
 const[previewBlob,setPreviewBlob]=useState(null);
 
 const invoices=useLoad('/sales-entry/generated',n);
 const parties=useLoad('/parties?type=customer',n);
 const banks=[...useLoad('/accounts?group=bank',n),...useLoad('/accounts?group=cash',n)];

 const DEFAULTS={numY:705.75,dateY:693.75,rowHeight:12,labelX:307,colonX:420.95,valueX:432,numX:432,dateX:432,sigX:52,sigY:443,sigW:200,sigH:30};
 useEffect(()=>{api('/sales-entry/template').then(t=>{setTpl(t);if(t?.placement){const p=t.placement;setPl({...DEFAULTS,...p,dateY:p.dateY??p.numY-(p.rowHeight||16)})}else if(t){setPl(DEFAULTS);}}).catch(()=>setTpl(null))},[n]);

 const uploadTpl=async e=>{
  e.preventDefault();const fd=new FormData(e.target);
  try{const r=await api('/sales-entry/template','POST',fd,true);setTpl(r);setPl({...DEFAULTS,...r.placement});setN(x=>x+1);alert('Template saved')}catch(x){alert(x.message)}};

 const savePlacement=async()=>{
  try{
   await api('/sales-entry/template/placement','PUT',pl);
   setErr('');alert('Placement saved.');
  }catch(x){setErr(x.message)}};

 const testInvoice=async()=>{
  setBusy(true);setErr('');
  try{const r=await api('/sales-entry/generate','POST');setPreview(r);await loadPreviewBlob(r.id);setN(x=>x+1)}catch(x){setErr(x.message)}finally{setBusy(false)}};

 const loadPreviewBlob=async id=>{
  const res=await fetch(API_BASE+'/api/sales-entry/invoice-file/'+id,{headers:{Authorization:'Bearer '+localStorage.token}});
  if(!res.ok)throw new Error('Failed to load preview');
  const blob=await res.blob();
  if(previewBlob)URL.revokeObjectURL(previewBlob);
  setPreviewBlob(URL.createObjectURL(blob));
 };

 const generate=async()=>{
  if(!confirm('Generate next invoice?'))return;
  setBusy(true);setErr('');
  try{const r=await api('/sales-entry/generate','POST');setPreview(r);await loadPreviewBlob(r.id);setN(x=>x+1)}catch(x){setErr(x.message)}finally{setBusy(false)}};

 const generateBulk=async()=>{
  if(!bulkFile)return;
  if(!confirm(`Generate invoices from all pages of "${bulkFile.name}"?`))return;
  setBusy(true);setErr('');setBulkResults([]);
  try{
   const fd=new FormData();fd.append('file',bulkFile);
   const results=await api('/sales-entry/generate-bulk','POST',fd,true);
   setBulkResults(results);setN(x=>x+1);setBulkFile(null);
  }catch(x){setErr(x.message)}finally{setBusy(false)}};


 const dl=url=>{const a=document.createElement('a');a.href=API_BASE+url+(url.includes('?')?'&':'?')+'dl=1';a.target='_blank';a.click()};
 const inp=(label,key,min,max)=>(
  <label style={{display:'flex',flexDirection:'column',fontSize:12,gap:2,minWidth:90}}>
   {label}
   <input type="number" value={pl?.[key]??''} min={min} max={max}
    onChange={e=>{
     const v=+e.target.value;
     if(key==='numY') setPl(p=>({...p,numY:v,dateY:v-(p.rowHeight||16)}));
     else if(key==='rowHeight') setPl(p=>({...p,rowHeight:v,dateY:p.numY-v}));
     else if(key==='valueX') setPl(p=>({...p,valueX:v,numX:v,dateX:v}));
     else setPl(p=>({...p,[key]:v}));
    }}
    style={{width:72,padding:'2px 4px'}}/>
  </label>
 );

 const fmtDate=d=>{const x=new Date(d);return String(x.getDate()).padStart(2,'0')+'/'+String(x.getMonth()+1).padStart(2,'0')+'/'+x.getFullYear()};

 return(
  <div>
   <h3>Sales Entry — Invoice Generator</h3>

   {/* Tabs */}
   <div className="sub-tabs" style={{marginBottom:14}}>
    <button className={tab==='single'?'on':''} onClick={()=>setTab('single')}>⚡ Single Invoice</button>
    <button className={tab==='bulk'?'on':''} onClick={()=>setTab('bulk')}>📄 Bulk Upload</button>
    <button className={tab==='manual'?'on':''} onClick={()=>setTab('manual')}>✏️ Manual Entry</button>
   </div>

   {/* ── SINGLE INVOICE TAB ── */}
   {tab==='single'&&<>
    {/* Template upload */}
    <div className="card" style={{marginBottom:14}}>
     <div className="card-label">Step 1 — Upload Invoice Template (PDF)</div>
     {tpl
      ?<p>✅ Template active: <a href={API_BASE+'/api/sales-entry/template/file'} target="_blank">view</a> &nbsp; Next invoice: <b>{tpl.prefix}/{tpl.year}-{String((tpl.counter||0)+1).padStart(4,'0')}</b> &nbsp; Generated so far: <b>{tpl.counter}</b></p>
      :<p>⚠️ No template uploaded yet. Upload your invoice PDF below.</p>}
     <form onSubmit={uploadTpl} style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',marginTop:8}}>
      <input name="file" type="file" accept="application/pdf" required/>
      <input name="prefix" placeholder="Prefix (e.g. INV)" defaultValue={tpl?.prefix||'INV'} style={{width:120}}/>
      <button className="p" type="submit">Upload / Replace Template</button>
     </form>
     <p style={{fontSize:12,color:'#6b7280',margin:'6px 0 0'}}>Re-uploading preserves the existing invoice counter.</p>
    </div>

    {/* Placement configurator */}
    {tpl&&pl&&(
     <div className="card" style={{marginBottom:14}}>
      <div className="card-label">Step 2 — Position Fields on Template</div>
      <p style={{fontSize:12,color:'#6b7280',margin:'0 0 8px'}}>
       <b>Drag the coloured pins</b> onto the template below, or type exact PDF-point values.
       A4: width=595 pt, height=842 pt. X increases →, Y increases ↑ from bottom-left.
      </p>
      <PlacementPicker tplFile={tpl.file} pl={pl} onChange={setPl}/>
      <div className="placement-grid" style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:10,marginBottom:10}}>
       <fieldset style={{border:'2px solid #2563eb',borderRadius:6,padding:'8px 10px',margin:0}}>
        <legend style={{fontSize:11,fontWeight:700,color:'#2563eb',padding:'0 4px'}}>① Invoice No. row Y</legend>
        {inp('Y (baseline)','numY',0,1200)}
       </fieldset>
       <fieldset style={{border:'2px solid #16a34a',borderRadius:6,padding:'8px 10px',margin:0}}>
        <legend style={{fontSize:11,fontWeight:700,color:'#16a34a',padding:'0 4px'}}>② Date row Y</legend>
        {inp('Y (baseline)','dateY',0,1200)}
       </fieldset>
       <fieldset style={{border:'2px solid #6b7280',borderRadius:6,padding:'8px 10px',margin:0}}>
        <legend style={{fontSize:11,fontWeight:700,color:'#6b7280',padding:'0 4px'}}>Row height (pt)</legend>
        {inp('Row height','rowHeight',4,60)}
       </fieldset>
       <fieldset style={{border:'2px solid #0891b2',borderRadius:6,padding:'8px 10px',margin:0,background:'#ecfeff'}}>
        <legend style={{fontSize:11,fontWeight:700,color:'#0891b2',padding:'0 4px'}}>Label column X</legend>
        {inp('X','labelX',0,1000)}
       </fieldset>
       <fieldset style={{border:'2px solid #b45309',borderRadius:6,padding:'8px 10px',margin:0,background:'#fffbeb'}}>
        <legend style={{fontSize:11,fontWeight:700,color:'#b45309',padding:'0 4px'}}>Colon (:) column X</legend>
        {inp('X','colonX',0,1000)}
       </fieldset>
       <fieldset style={{border:'2px solid #dc2626',borderRadius:6,padding:'8px 10px',margin:0,background:'#fff5f5'}}>
        <legend style={{fontSize:11,fontWeight:700,color:'#dc2626',padding:'0 4px'}}>Value column X (shared)</legend>
        {inp('X','valueX',0,1000)}
       </fieldset>
       <fieldset style={{border:'2px solid #9333ea',borderRadius:6,padding:'8px 10px',margin:0,gridColumn:'span 2'}}>
        <legend style={{fontSize:11,fontWeight:700,color:'#9333ea',padding:'0 4px'}}>🟣 (Authorised Signatory) label position</legend>
        <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
         {inp('X','sigX',0,1000)}{inp('Y','sigY',0,1200)}{inp('W','sigW',40,300)}{inp('H','sigH',20,150)}
        </div>
       </fieldset>
      </div>
      <button className="p" onClick={savePlacement}>💾 Save Placement</button>
      <button className="p" onClick={testInvoice} disabled={busy} style={{marginLeft:8}}>🧪 Generate Test Invoice</button>
      {err&&<span className="err" style={{marginLeft:10}}>{err}</span>}
     </div>
    )}

    {/* Generate single */}
    <button className="p" onClick={generate} disabled={!tpl||busy} style={{marginBottom:14}}>
     {busy?'Generating…':'⚡ Generate Next Invoice'}
    </button>
    {err&&<p className="err">{err}</p>}

    {/* Preview */}
    {preview&&(
     <div className="card" style={{marginBottom:14}}>
      <div className="card-label">Preview — {preview.invoiceNumber} &nbsp;<span style={{fontWeight:400,fontSize:13}}>{fmtDate(preview.invoiceDate)}</span></div>
      <p style={{fontSize:12,color:'#374151',margin:'0 0 8px'}}>Invoice No, Date and Signature are embedded in the PDF below.</p>
      <iframe src={previewBlob||''} style={{width:'100%',height:700,border:'1px solid #d1d5db',borderRadius:6}}/>
      <div style={{marginTop:8,display:'flex',gap:8}}>
       <button className="p" onClick={()=>dl('/api/sales-entry/invoice-file/'+preview.id)}>⬇ Download PDF</button>
       <button onClick={()=>{setPreview(null);if(previewBlob)URL.revokeObjectURL(previewBlob);setPreviewBlob(null);}}>Close</button>
      </div>
     </div>
    )}

    {/* History */}
    <h4>Generated Invoice History</h4>
    {Array.isArray(invoices)&&invoices.length>0
     ?<div className="table-wrap"><table><thead><tr><th>Invoice No</th><th>Date</th><th>Generated by</th><th>File</th></tr></thead>
      <tbody>{invoices.map(i=>(
       <tr key={i._id}>
        <td>{i.invoiceNumber}</td>
        <td>{fmtDate(i.invoiceDate)}</td>
        <td>{i.createdBy?.name||'—'}</td>
        <td><a href={API_BASE+'/api/sales-entry/invoice-file/'+i._id} target="_blank">view</a> &nbsp;<button onClick={()=>dl('/api/sales-entry/invoice-file/'+i._id)}>⬇</button></td>
       </tr>))}
      </tbody></table></div>
     :<p>No invoices generated yet.</p>}
   </>}

   {/* ── MANUAL ENTRY TAB ── */}
   {tab==='manual'&&<ManualSalesEntry parties={parties} banks={banks} onSaved={()=>setN(x=>x+1)}/>}

   {/* ── BULK UPLOAD TAB ── */}
   {tab==='bulk'&&<>
    {!tpl&&<p>⚠️ Upload a template first (switch to the <b>Single Invoice</b> tab).</p>}
    {tpl&&(
     <div className="card" style={{marginBottom:14}}>
      <div className="card-label">Bulk Upload PDF — one invoice per page</div>
      <p style={{fontSize:12,color:'#6b7280',margin:'0 0 10px'}}>Upload a PDF where each page is a separate invoice. Each page gets a unique sequential number and today's date stamped automatically.</p>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
       <input type="file" accept="application/pdf" onChange={e=>setBulkFile(e.target.files[0])} disabled={busy}/>
       <button className="p" onClick={generateBulk} disabled={!bulkFile||busy}>{busy?'Processing…':'⚡ Generate All Invoices from PDF'}</button>
      </div>
      {err&&<p className="err" style={{marginTop:8}}>{err}</p>}
      {bulkResults.length>0&&(
       <div style={{marginTop:12}}>
        <b>{bulkResults.length} invoice{bulkResults.length>1?'s':''} generated:</b>
        <div className="table-wrap" style={{marginTop:6}}>
         <table><thead><tr><th>Invoice No</th><th>Date</th><th>File</th></tr></thead>
         <tbody>{bulkResults.map(r=>(
          <tr key={r.id}>
           <td>{r.invoiceNumber}</td>
           <td>{fmtDate(r.invoiceDate)}</td>
           <td><a href={API_BASE+'/api/sales-entry/invoice-file/'+r.id} target="_blank">view</a> &nbsp;<button onClick={()=>dl('/api/sales-entry/invoice-file/'+r.id)}>⬇</button></td>
          </tr>))}
         </tbody></table>
        </div>
       </div>
      )}
     </div>
    )}

    {/* Bulk history (same invoices list, all entries) */}
    <h4>Generated Invoice History</h4>
    {Array.isArray(invoices)&&invoices.length>0
     ?<div className="table-wrap"><table><thead><tr><th>Invoice No</th><th>Date</th><th>Generated by</th><th>File</th></tr></thead>
      <tbody>{invoices.map(i=>(
       <tr key={i._id}>
        <td>{i.invoiceNumber}</td>
        <td>{fmtDate(i.invoiceDate)}</td>
        <td>{i.createdBy?.name||'—'}</td>
        <td><a href={API_BASE+'/api/sales-entry/invoice-file/'+i._id} target="_blank">view</a> &nbsp;<button onClick={()=>dl('/api/sales-entry/invoice-file/'+i._id)}>⬇</button></td>
       </tr>))}
      </tbody></table></div>
     :<p>No invoices generated yet.</p>}
   </>}
  </div>
 );
}
