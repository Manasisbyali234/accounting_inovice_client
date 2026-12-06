import React,{useEffect,useState} from 'react';
import {BarChart,Bar,LineChart,Line,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts';
import {api,inr,useLoad,Form,Table} from './ui.jsx';
import {PaymentVouchers} from './vouchers.jsx';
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
 ${i.signature?`<p><img src="${esc(i.signature)}" height="60"><br>Authorised signatory: ${esc(i.signedBy)} (${esc(i.signedAt?.slice(0,10))})</p>`:'<p>(unsigned)</p>'}`});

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

export function Items(){const[n,setN]=useState(0),R=()=>setN(n+1),rows=useLoad('/items',n);
 return <><h3>Product / Service master</h3><Form onSubmit={async v=>{await api('/items','POST',v);R()}} fields={[{name:'kind',label:'Kind',options:['product','service']},{name:'name',label:'Name'},{name:'code',label:'Code',req:false},
  {name:'description',label:'Description',req:false},{name:'unit',label:'Unit',options:['Nos','Kg','Litre','Hours','Days','Box','Meter']},{name:'rate',label:'Rate',type:'number',req:false},{name:'gstRate',label:'GST %',type:'number',req:false}]}/>
  <Table rows={rows} cols={['kind','name','code','unit','rate','gstRate']} actions={i=><button onClick={async()=>{if(confirm('Delete?')){await api('/items/'+i._id,'DELETE');R()}}}>Delete</button>}/></>}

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

export function Reports(){const[t,setT]=useState('trial'),[acc,setAcc]=useState(''),[party,setParty]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState(''),[d,setD]=useState(null),accs=useLoad('/accounts'),parties=useLoad('/parties');
 const qs=`from=${from}&to=${to}&account=${acc}&party=${party}`;
 useEffect(()=>{const u={trial:'/reports/trial?',pl:'/reports/pl?',bs:'/reports/balance-sheet?',cashflow:'/reports/cashflow?',sales:'/reports/outstanding?kind=sales&',purchase:'/reports/outstanding?kind=purchase&',
  cust:'/reports/party-balances?type=customer&',supp:'/reports/party-balances?type=supplier&',ledger:'/reports/ledger?',reminders:'/reminders?'}[t];if(u)api(u+qs).then(setD).catch(()=>setD(null));else setD(null)},[t,qs]);
 const arr=x=>x||[],lbl=a=>a.map?.(x=><option key={x._id} value={x._id}>{x.name}</option>);let b=null;
 if(t==='recon')b=<Reconcile account={acc}/>;
 else if(d){if(t==='trial')b=<><Table rows={d.rows}/><p><b>Debit {inr(d.totalDebit)} | Credit {inr(d.totalCredit)}</b></p></>;
  else if(t==='pl')b=<><Table rows={[...arr(d.income).map(x=>({type:'Income',...x})),...arr(d.expenses).map(x=>({type:'Expense',...x}))]}/><p><b>Net profit {inr(d.netProfit)}</b></p></>;
  else if(t==='bs')b=<><Table rows={[...d.assets.map(x=>({side:'Asset',...x})),...d.liabilities.map(x=>({side:'Liability',...x})),...d.equity.map(x=>({side:'Equity',...x}))]}/><p><b>Assets {inr(d.totalAssets)} | Liabilities+Equity {inr(d.totalLiabilitiesEquity)}</b></p></>;
  else if(t==='cashflow')b=<><Table rows={d.rows}/><p><b>Net cash flow {inr(d.netCashFlow)}</b></p></>;
  else if(t==='reminders')b=<><button onClick={async()=>{try{alert((await api('/reminders/send','POST')).sent+' emails sent')}catch(e){alert(e.message)}}}>Send reminder emails</button>
   <Table rows={d.map(i=>({invoice:i.number,customer:i.party?.name,mobile:i.party?.mobile,due:i.dueDate?.slice(0,10),balance:i.total-i.paid}))}/>
   {d.map(i=><a key={i._id} style={{display:'block'}} target="_blank" href={'https://wa.me/91'+(i.party?.mobile||'').replace(/\D/g,'').slice(-10)+'?text='+encodeURIComponent(`Reminder: invoice ${i.number}, balance Rs ${i.total-i.paid}`)}>WhatsApp {i.party?.name}</a>)}</>;
  else b=<Table rows={Array.isArray(d)?d:[]}/>}
 return <><div className="report-filters" style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:14,alignItems:'center'}}>
  <select value={t} onChange={e=>setT(e.target.value)}>{[['trial','Trial Balance'],['pl','Profit & Loss'],['bs','Balance Sheet'],['cashflow','Cash Flow'],['sales','Sales outstanding'],['purchase','Purchase outstanding'],['cust','Customer balances'],['supp','Supplier balances'],['ledger','Account ledger / Bank & Cash book'],['recon','Bank reconciliation'],['reminders','Payment reminders']].map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
  <input type="date" value={from} onChange={e=>setFrom(e.target.value)} placeholder="From"/>
  <input type="date" value={to} onChange={e=>setTo(e.target.value)} placeholder="To"/>
  {['ledger','recon'].includes(t)&&<select value={acc} onChange={e=>setAcc(e.target.value)}><option value="">Account</option>{lbl(accs)}</select>}
  <select value={party} onChange={e=>setParty(e.target.value)}><option value="">All customers/suppliers</option>{lbl(parties)}</select>
 </div>{b}</>}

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

export function SalesEntry(){
 const[tab,setTab]=useState('single');
 const[tpl,setTpl]=useState(undefined),[n,setN]=useState(0),[preview,setPreview]=useState(null),[busy,setBusy]=useState(false),[err,setErr]=useState('');
 const[pl,setPl]=useState(null);
 const[bulkFile,setBulkFile]=useState(null),[bulkResults,setBulkResults]=useState([]);
 const[previewBlob,setPreviewBlob]=useState(null);
 const[manualErr,setManualErr]=useState(''),[manualOk,setManualOk]=useState('');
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
   {tab==='manual'&&<>
    <div className="card" style={{marginBottom:14}}>
     <div className="card-label">Manual Sales Invoice Entry</div>
     <Form label="Save Invoice" onSubmit={async v=>{
      setManualErr('');setManualOk('');
      if(v.qty&&v.rate){v.amount=v.qty*v.rate;if(!v.tax)v.tax=v.amount*(+v.gstRate||0)/100}
      if(!v.amount)throw new Error('Enter amount or qty & rate');
      const f=new FormData();Object.entries({...v,kind:'sales'}).forEach(([k,x])=>f.append(k,x));
      await api('/invoices','POST',f,true);
      setManualOk('Invoice saved successfully!');setN(x=>x+1);
     }} fields={[
      {name:'party',label:'Customer',options:parties.map?.(p=>({value:p._id,label:p.name}))||[]},
      {name:'salesType',label:'Sales type',options:['product','service','reimbursement']},
      {name:'number',label:'Invoice No'},
      {name:'date',label:'Date',type:'date'},
      {name:'dueDate',label:'Due date',type:'date',req:false},
      {name:'qty',label:'Qty',type:'number',req:false},
      {name:'rate',label:'Rate',type:'number',req:false},
      {name:'gstRate',label:'GST %',type:'number',req:false},
      {name:'amount',label:'Amount (or qty×rate)',type:'number',req:false},
      {name:'tax',label:'GST amount',type:'number',req:false},
      {name:'description',label:'Description',req:false},
     ]}>
      {manualOk&&<p style={{color:'#16a34a',margin:'4px 0'}}>{manualOk}</p>}
      {manualErr&&<p className="err">{manualErr}</p>}
     </Form>
    </div>
   </>}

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
