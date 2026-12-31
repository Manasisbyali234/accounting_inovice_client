import React,{useEffect,useState} from 'react';
import {Routes,Route,NavLink,useNavigate,Navigate} from 'react-router-dom';
import {BarChart,Bar,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts';
import {api,inr,today,useLoad,Form,Table} from './ui.jsx';
import {Charts,Vouchers,Admin,Reports,Items,printInvoice,SalesEntry,GenerateSalesInvoice,ListSalesInvoices} from './extra.jsx';
import {ReimbursementBill} from './reimbursement.jsx';
import {GstReceived,GstPayable,TdsCollection,TdsDeduction,CompanyTaxConfig} from './tax.jsx';
import CompanyLoginScreen from './CompanyLogin.jsx';

const COMPANIES=['Blue Cross Laboratories Pvt Ltd','MAY Logistics','MY Pharma','Yashika Associates','Zenex Animal Health India Pvt Ltd','Zydus Healthcare Limited','Zydus Lifesciences Limited'];

const EXPENSE_HEADS=['Advertisement Expenses','Association Fees','Bank Charges','Bonus Account','Commission','Computer Services Charges','Computer Stationery','Consultation Fees','Conveyance Expenses','Courier & Postage Charges','Depreciation','Diesel for Generator','Donation','Electricity Charges','ESIC Account','Freight Charges','General & Office Expenses','Generator Maintenance','Housekeeping Charges','Insurance','Interest Paid to Bank','Labour Charges/Fees','License & Renewal Fees','Man Power Supply By Contract','Office Expenses','Packing Boxes','Pest Control Charges','Printing & Stationery','Professional Tax','Remuneration to Partners','Rent Account','Repairs & Maintenance','Salary Account','Sales Promotion','Service Charges','Shortage of Goods','Staff Welfare Expenses','Sticker Gumming Charges','Telephone Charges','Travelling Expenses','Vehicle Maintainance','Watch and Ward','Other'];

function CompanyExpenses({value,onChange}){
  const[sel,setSel]=useState([]),[other,setOther]=useState(''),[open,setOpen]=useState(false),[q,setQ]=useState('');
  const toggle=h=>{const n=sel.includes(h)?sel.filter(x=>x!==h):[...sel,h];setSel(n);onChange(n.map(x=>x==='Other'&&other?other:x).filter(Boolean));};
  const label=sel.length===0?'Select expenses…':`${sel.length} selected: ${sel.slice(0,2).join(', ')}${sel.length>2?'…':''}`;
  const filtered=EXPENSE_HEADS.filter(h=>h.toLowerCase().includes(q.toLowerCase()));
  return(
    <div style={{marginBottom:6}}>
      <div style={{fontSize:12,color:'#6b7280',marginBottom:4}}>Company Expenses (select all that apply)</div>
      <div onClick={()=>setOpen(o=>!o)} style={{border:'1px solid #d1d5db',borderRadius:open?'6px 6px 0 0':'6px',padding:'8px 10px',cursor:'pointer',display:'flex',justifyContent:'space-between',alignItems:'center',background:'#fff',fontSize:13,color:sel.length?'#111827':'#9ca3af'}}>
        <span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{label}</span>
        <span style={{fontSize:11,marginLeft:8,flexShrink:0}}>{open?'▲':'▼'}</span>
      </div>
      {open&&(
        <div style={{border:'1px solid #d1d5db',borderTop:'none',borderRadius:'0 0 6px 6px',background:'#fff'}}>
          <div style={{padding:'6px 8px',borderBottom:'1px solid #e5e7eb'}}>
            <input autoFocus value={q} onChange={e=>setQ(e.target.value)} onClick={e=>e.stopPropagation()} placeholder="Search expenses…" style={{width:'100%',padding:'6px 10px',border:'1px solid #d1d5db',borderRadius:5,fontSize:13,boxSizing:'border-box'}}/>
          </div>
          <div style={{maxHeight:200,overflowY:'auto'}}>
            {filtered.length===0&&<div style={{padding:'10px 12px',fontSize:13,color:'#9ca3af'}}>No match</div>}
            {filtered.map(h=>(
              <label key={h} style={{display:'flex',alignItems:'center',gap:8,padding:'7px 12px',cursor:'pointer',fontSize:13,background:sel.includes(h)?'#ede9fe':'transparent',borderBottom:'1px solid #f3f4f6'}}>
                <input type="checkbox" checked={sel.includes(h)} onChange={()=>toggle(h)}/>{h}
              </label>
            ))}
          </div>
        </div>
      )}
      {sel.includes('Other')&&<input style={{marginTop:6,width:'100%',padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,boxSizing:'border-box'}} placeholder="Describe other expense…" value={other}
        onChange={e=>{setOther(e.target.value);onChange(sel.map(x=>x==='Other'?e.target.value:x).filter(Boolean))}}/> }
    </div>
  );
}

const rm=(path,R)=>async()=>{if(!confirm('Delete?'))return;try{await api(path,'DELETE');R()}catch(e){alert(e.message)}};

const CO_LIST=[
  {slug:'pampa',name:'Pampa Logistics & Services',desc:'Logistics & Supply Chain Management',icon:'🚛',email:'admin@demo.com'},
  {slug:'may',name:'MAY Logistics',desc:'Freight & Distribution Services',icon:'📦',email:'mayadmin@demo.com'},
  {slug:'mypharma',name:'MY Pharma',desc:'Pharmaceutical Distribution & Sales',icon:'💊',email:'pharmaadmin@demo.com'},
];
const KPI_META=[
  {key:'totalSales',   label:'Total Sales',       icon:'🧾', color:'#4f46e5', bg:'#ede9fe', path:'/sales'},
  {key:'totalPurchases',label:'Total Purchases',  icon:'🛒', color:'#0891b2', bg:'#e0f2fe', path:'/purchase'},
  {key:'receivables',  label:'Receivables',        icon:'📥', color:'#16a34a', bg:'#dcfce7', path:'/reports?tab=sales'},
  {key:'payables',     label:'Payables',           icon:'📤', color:'#d97706', bg:'#fef3c7', path:'/reports?tab=purchase'},
  {key:'bank',         label:'Bank Balance',       icon:'🏦', color:'#7c3aed', bg:'#f3e8ff', path:'/bank-cash'},
  {key:'cash',         label:'Cash Balance',       icon:'💵', color:'#0f766e', bg:'#ccfbf1', path:'/bank-cash'},
  {key:'income',       label:'Income',             icon:'📈', color:'#15803d', bg:'#f0fdf4', path:'/reports?tab=pl'},
  {key:'expenses',     label:'Expenses',           icon:'💸', color:'#b91c1c', bg:'#fef2f2', path:'/expenses'},
  {key:'netProfit',    label:'Net Profit',         icon:'💰', color:'#1d4ed8', bg:'#dbeafe', path:'/reports?tab=pl'},
];

function KpiCard({label,value,icon,color,bg,path}){
  const navigate=useNavigate();
  return(
    <div onClick={()=>navigate(path)} style={{background:'#fff',borderRadius:12,padding:'18px 20px',boxShadow:'0 1px 4px rgba(0,0,0,.06)',border:'1px solid #e2e6f0',display:'flex',alignItems:'center',gap:14,cursor:'pointer',transition:'transform .15s,box-shadow .15s'}}
      onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 4px 12px rgba(0,0,0,.12)';}}
      onMouseLeave={e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,.06)';}}>
      <div style={{width:46,height:46,borderRadius:12,background:bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{icon}</div>
      <div style={{minWidth:0}}>
        <div style={{fontSize:11,color:'#64748b',fontWeight:600,textTransform:'uppercase',letterSpacing:.5,marginBottom:4}}>{label}</div>
        <div style={{fontSize:18,fontWeight:700,color,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{typeof value==='number'?inr(value):value}</div>
      </div>
    </div>
  );
}

function AlertBadge({label,value,icon,path}){
  const navigate=useNavigate();
  const warn=value>0;
  return(
    <div onClick={()=>navigate(path)} style={{background:warn?'#fff7ed':'#f8fafc',border:`1px solid ${warn?'#fed7aa':'#e2e6f0'}`,borderRadius:12,padding:'14px 18px',display:'flex',alignItems:'center',gap:12,cursor:'pointer',transition:'transform .15s,box-shadow .15s'}}
      onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-2px)';e.currentTarget.style.boxShadow='0 4px 10px rgba(0,0,0,.1)';}}
      onMouseLeave={e=>{e.currentTarget.style.transform='';e.currentTarget.style.boxShadow='';}}
    >
      <div style={{fontSize:24}}>{icon}</div>
      <div>
        <div style={{fontSize:22,fontWeight:700,color:warn?'#c2410c':'#374151'}}>{value}</div>
        <div style={{fontSize:11,color:warn?'#9a3412':'#64748b',fontWeight:600,textTransform:'uppercase',letterSpacing:.4}}>{label}</div>
      </div>
    </div>
  );
}

const QUICK_ACTIONS=[
  {label:'New Sale',     icon:'🧾', path:'/sales'},
  {label:'New Purchase', icon:'🛒', path:'/purchase'},
  {label:'Add Expense',  icon:'💸', path:'/expenses'},
  {label:'Bank / Cash',  icon:'🏦', path:'/bank-cash'},
  {label:'Reports',      icon:'📈', path:'/reports'},
  {label:'Masters',      icon:'🗂️', path:'/masters'},
];

function Dashboard(){
  const[d,setD]=useState(null),[err,setErr]=useState('');
  const navigate=useNavigate();
  const user=JSON.parse(localStorage.user||'{}');
  const now=new Date();
  const h=now.getHours();
  const greeting=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  useEffect(()=>{api('/dashboard').then(setD).catch(e=>setErr(e.message))},[]);
  if(err)return <p className="err">Dashboard error: {err}</p>;
  if(!d)return(
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:200,gap:12,color:'#64748b'}}>
      <span style={{fontSize:24,animation:'spin 1s linear infinite',display:'inline-block'}}>⏳</span> Loading dashboard…
    </div>
  );
  const mm=Array.from({length:12},(_,i)=>({m:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],Sales:0,Purchases:0}));
  d.monthly?.forEach(x=>{if(x._id.g==='sales')mm[x._id.m-1].Sales=x.v;if(x._id.g==='purchase')mm[x._id.m-1].Purchases=-x.v});
  const al=d.alerts||{};
  const totalAlerts=(al.overdueCustomers??0)+(al.dueSoon??0)+(al.pendingSuppliers??0);
  return(
    <div style={{maxWidth:1400}}>
      {/* ── Welcome banner ── */}
      <div style={{background:'linear-gradient(135deg,#1e1b4b 0%,#4f46e5 100%)',borderRadius:16,padding:'24px 28px',marginBottom:24,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
        <div>
          <div style={{color:'rgba(255,255,255,.7)',fontSize:13,marginBottom:4}}>{now.toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</div>
          <div style={{color:'#fff',fontSize:22,fontWeight:700}}>{greeting}, {user.name||user.email||'User'} 👋</div>
          <div style={{color:'rgba(255,255,255,.65)',fontSize:13,marginTop:4}}>{user.companyName||'AccountPro'} &nbsp;·&nbsp; {user.role||'staff'}</div>
        </div>
        {totalAlerts>0&&(
          <div style={{background:'rgba(255,255,255,.12)',border:'1px solid rgba(255,255,255,.2)',borderRadius:12,padding:'12px 20px',display:'flex',alignItems:'center',gap:10}}>
            <span style={{fontSize:22}}>⚠️</span>
            <div>
              <div style={{color:'#fde68a',fontWeight:700,fontSize:16}}>{totalAlerts} Alert{totalAlerts>1?'s':''}</div>
              <div style={{color:'rgba(255,255,255,.7)',fontSize:12}}>Require your attention</div>
            </div>
          </div>
        )}
      </div>

      {/* ── KPI cards ── */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:14,marginBottom:20}}>
        {KPI_META.map(m=><KpiCard key={m.key} label={m.label} value={d[m.key]??0} icon={m.icon} color={m.color} bg={m.bg} path={m.path}/>)}
      </div>

      {/* ── Alerts + Quick Actions ── */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:20}}>
        <div style={{background:'#fff',borderRadius:12,padding:'18px 20px',border:'1px solid #e2e6f0',boxShadow:'0 1px 4px rgba(0,0,0,.06)'}}>
          <div style={{fontSize:12,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:.5,marginBottom:14}}>🔔 Alerts</div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10}}>
            <AlertBadge label="Overdue" icon="🔴" value={al.overdueCustomers??0} path="/sales"/>
            <AlertBadge label="Due Soon" icon="🟡" value={al.dueSoon??0} path="/sales"/>
            <AlertBadge label="Pending Suppliers" icon="🟠" value={al.pendingSuppliers??0} path="/purchase"/>
          </div>
        </div>
        <div style={{background:'#fff',borderRadius:12,padding:'18px 20px',border:'1px solid #e2e6f0',boxShadow:'0 1px 4px rgba(0,0,0,.06)'}}>
          <div style={{fontSize:12,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:.5,marginBottom:14}}>⚡ Quick Actions</div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
            {QUICK_ACTIONS.map(a=>(
              <button key={a.path} onClick={()=>navigate(a.path)}
                style={{display:'flex',flexDirection:'column',alignItems:'center',gap:6,padding:'12px 8px',borderRadius:10,border:'1px solid #e2e6f0',background:'#f8fafc',cursor:'pointer',fontSize:12,fontWeight:600,color:'#374151',transition:'all .15s'}}
                onMouseEnter={e=>{e.currentTarget.style.background='#ede9fe';e.currentTarget.style.borderColor='#4f46e5';e.currentTarget.style.color='#4f46e5';}}
                onMouseLeave={e=>{e.currentTarget.style.background='#f8fafc';e.currentTarget.style.borderColor='#e2e6f0';e.currentTarget.style.color='#374151';}}>
                <span style={{fontSize:20}}>{a.icon}</span>{a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Monthly chart ── */}
      <div style={{background:'#fff',borderRadius:12,padding:'20px 22px',border:'1px solid #e2e6f0',boxShadow:'0 1px 4px rgba(0,0,0,.06)',marginBottom:20}}>
        <div style={{fontSize:13,fontWeight:700,color:'#1e293b',marginBottom:16}}>📊 Monthly Sales vs Purchases</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={mm} margin={{top:4,right:16,left:0,bottom:0}}>
            <XAxis dataKey="m" tick={{fontSize:12}}/>
            <YAxis tick={{fontSize:11}} tickFormatter={v=>v>=1e5?`${(v/1e5).toFixed(0)}L`:v>=1e3?`${(v/1e3).toFixed(0)}K`:v}/>
            <Tooltip formatter={v=>inr(v)}/>
            <Legend/>
            <Bar dataKey="Sales" fill="#4f46e5" radius={[4,4,0,0]}/>
            <Bar dataKey="Purchases" fill="#f97316" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Profit summary strip ── */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:20}}>
        {[{label:'Gross Revenue',value:(d.totalSales??0),icon:'📦',color:'#4f46e5'},{label:'Total Outflow',value:(d.totalPurchases??0)+(d.expenses??0),icon:'📉',color:'#dc2626'},{label:'Net Profit',value:d.netProfit??0,icon:'🏆',color:d.netProfit>=0?'#16a34a':'#dc2626'}].map(s=>(
          <div key={s.label} style={{background:'#fff',borderRadius:12,padding:'18px 22px',border:'1px solid #e2e6f0',boxShadow:'0 1px 4px rgba(0,0,0,.06)',display:'flex',alignItems:'center',gap:14}}>
            <span style={{fontSize:28}}>{s.icon}</span>
            <div>
              <div style={{fontSize:11,color:'#64748b',fontWeight:600,textTransform:'uppercase',letterSpacing:.5}}>{s.label}</div>
              <div style={{fontSize:20,fontWeight:800,color:s.color,marginTop:2}}>{inr(s.value)}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Extra charts ── */}
      <Charts/>
    </div>
  );
}

const STATES=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];
const GSTIN_RE=/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const PAN_RE=/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const MOBILE_RE=/^[6-9]\d{9}$/;
const PIN_RE=/^\d{6}$/;
const GSTIN_STATE_MAP={'01':'Jammu and Kashmir','02':'Himachal Pradesh','03':'Punjab','04':'Chandigarh','05':'Uttarakhand','06':'Haryana','07':'Delhi','08':'Rajasthan','09':'Uttar Pradesh','10':'Bihar','11':'Sikkim','12':'Arunachal Pradesh','13':'Nagaland','14':'Manipur','15':'Mizoram','16':'Tripura','17':'Meghalaya','18':'Assam','19':'West Bengal','20':'Jharkhand','21':'Odisha','22':'Chhattisgarh','23':'Madhya Pradesh','24':'Gujarat','26':'Dadra and Nagar Haveli and Daman and Diu','27':'Maharashtra','28':'Andhra Pradesh','29':'Karnataka','30':'Goa','31':'Lakshadweep','32':'Kerala','33':'Tamil Nadu','34':'Puducherry','35':'Andaman and Nicobar Islands','36':'Telangana','37':'Andhra Pradesh','38':'Ladakh'};

const EMPTY_PARTY={type:'customer',name:'',businessType:'',category:'',contactPerson:'',ownerName:'',managerName:'',designation:'',registrationNumber:'',status:'active',
 address:{doorNo:'',street:'',area:'',city:'',district:'',state:'',country:'India',pinCode:'',full:''},
 mobile:'',alternateMobile:'',ownerMobile:'',managerMobile:'',whatsapp:'',email:'',website:'',emergencyContact:'',
 gstin:'',pan:'',gstRegType:'unregistered',gstRegDate:'',gstState:'',taxpayerType:'',tdsApplicable:false,tdsSection:'',tdsPercentage:0,
 ownerFullName:'',ownerAadhaar:'',ownerPan:'',managerFullName:'',managerContact:'',authorizedPerson:'',authorizedDesignation:'',
 bank:{holderName:'',bankName:'',branch:'',accountNo:'',ifsc:'',accountType:'',upiId:''},
 openingBalance:0};

function SectionBox({title,children,open,onToggle}){
 return(
  <div style={{border:'1px solid #e2e8f0',borderRadius:8,marginBottom:10}}>
   <div onClick={onToggle} style={{padding:'10px 14px',background:'#f8fafc',borderRadius:open?'8px 8px 0 0':'8px',cursor:'pointer',display:'flex',justifyContent:'space-between',alignItems:'center',fontWeight:600,fontSize:13,color:'#374151'}}>
    {title}<span style={{fontSize:11,color:'#6b7280'}}>{open?'▲':'▼'}</span>
   </div>
   {open&&<div style={{padding:'14px',display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px 14px'}}>{children}</div>}
  </div>
 );
}

function FField({label,children}){
 return <div style={{display:'flex',flexDirection:'column',gap:3}}><label style={{fontSize:11,color:'#6b7280',fontWeight:500}}>{label}</label>{children}</div>;
}

const inp={width:'100%',padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,boxSizing:'border-box'};
const sel={...inp,background:'#fff'};

function PartyForm({initial,onSave,onCancel}){
 const[v,setV]=useState(initial||EMPTY_PARTY);
 const[open,setOpen]=useState({basic:true,addr:false,contact:false,gst:false,owner:false,bank:false,docs:false});
 const[files,setFiles]=useState({});
 const[err,setErr]=useState('');
 const tog=k=>setOpen(o=>({...o,[k]:!o[k]}));
 const set=(k,val)=>setV(p=>({...p,[k]:val}));
 const setAddr=(k,val)=>setV(p=>({...p,address:{...p.address,[k]:val}}));
 const setBank=(k,val)=>setV(p=>({...p,bank:{...p.bank,[k]:val}}));
 const setFile=(k,f)=>setFiles(p=>({...p,[k]:f}));

 const onGstinChange=val=>{
  val=val.toUpperCase();
  set('gstin',val);
  if(GSTIN_RE.test(val)){const st=GSTIN_STATE_MAP[val.slice(0,2)];if(st)set('gstState',st);}
 };

 const validate=()=>{
  if(v.mobile&&!MOBILE_RE.test(v.mobile))return 'Invalid primary mobile number';
  if(v.alternateMobile&&!MOBILE_RE.test(v.alternateMobile))return 'Invalid alternate mobile number';
  if(v.gstin&&!GSTIN_RE.test(v.gstin))return 'Invalid GSTIN format';
  if(v.pan&&!PAN_RE.test(v.pan))return 'Invalid PAN format';
  if(v.address?.pinCode&&!PIN_RE.test(v.address.pinCode))return 'Invalid PIN code (6 digits)';
  return '';
 };

 const submit=async e=>{
  e.preventDefault();setErr('');
  const ve=validate();if(ve){setErr(ve);return;}
  try{
   const fd=new FormData();
   const flat={...v,address:JSON.stringify(v.address),bank:JSON.stringify(v.bank)};
   // mask aadhaar before sending — store only last 4 visible
   if(flat.ownerAadhaar&&flat.ownerAadhaar.replace(/\s/g,'').length===12)
    flat.ownerAadhaar='XXXX-XXXX-'+flat.ownerAadhaar.replace(/\s/g,'').slice(-4);
   Object.entries(flat).forEach(([k,val])=>{if(val!==undefined&&val!==null&&val!=='')fd.append(k,val);});
   Object.entries(files).forEach(([k,f])=>{if(f)fd.append(k,f);});
   await onSave(fd);
  }catch(x){setErr(x.message);}
 };

 return(
  <form onSubmit={submit} style={{maxWidth:'100%'}}>
   <SectionBox title="1. Basic Information" open={open.basic} onToggle={()=>tog('basic')}>
    <FField label="Type"><select style={sel} value={v.type} onChange={e=>set('type',e.target.value)}><option value="customer">Customer</option><option value="supplier">Supplier</option></select></FField>
    <FField label="Business / Company Name"><input style={inp} value={v.name} onChange={e=>set('name',e.target.value)} placeholder="Company name"/></FField>
    <FField label="Business Type"><input style={inp} value={v.businessType} onChange={e=>set('businessType',e.target.value)} placeholder="e.g. Pvt Ltd, Partnership"/></FField>
    <FField label="Category"><input style={inp} value={v.category} onChange={e=>set('category',e.target.value)} placeholder="e.g. Pharma, Logistics"/></FField>
    <FField label="Contact Person"><input style={inp} value={v.contactPerson} onChange={e=>set('contactPerson',e.target.value)}/></FField>
    <FField label="Owner Name"><input style={inp} value={v.ownerName} onChange={e=>set('ownerName',e.target.value)}/></FField>
    <FField label="Manager Name"><input style={inp} value={v.managerName} onChange={e=>set('managerName',e.target.value)}/></FField>
    <FField label="Designation"><input style={inp} value={v.designation} onChange={e=>set('designation',e.target.value)}/></FField>
    <FField label="Registration Number"><input style={inp} value={v.registrationNumber} onChange={e=>set('registrationNumber',e.target.value)}/></FField>
    <FField label="Status"><select style={sel} value={v.status} onChange={e=>set('status',e.target.value)}><option value="active">Active</option><option value="inactive">Inactive</option></select></FField>
    <FField label="Opening Balance (₹)"><input style={inp} type="number" value={v.openingBalance} onChange={e=>set('openingBalance',e.target.value)}/></FField>
   </SectionBox>

   <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:10}}>
    {[['addr','2. Address Details'],['contact','3. Contact Details'],['gst','4. GST & Tax Details'],['owner','5. Owner / Manager Details'],['bank','6. Bank Details'],['docs','7. Document Upload']].map(([k,title])=>(
     <button key={k} type="button" onClick={()=>tog(k)}
      style={{padding:'7px 14px',borderRadius:6,border:'1px solid #e2e8f0',background:open[k]?'#4f46e5':'#f8fafc',color:open[k]?'#fff':'#374151',fontWeight:600,fontSize:12,cursor:'pointer',whiteSpace:'nowrap'}}>
      {title} {open[k]?'▲':'▼'}
     </button>
    ))}
   </div>

   {open.addr&&<div style={{border:'1px solid #e2e8f0',borderRadius:8,marginBottom:10,padding:14,display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px 14px'}}>
    <FField label="Door / Building No"><input style={inp} value={v.address.doorNo} onChange={e=>setAddr('doorNo',e.target.value)}/></FField>
    <FField label="Street Name"><input style={inp} value={v.address.street} onChange={e=>setAddr('street',e.target.value)}/></FField>
    <FField label="Area / Locality"><input style={inp} value={v.address.area} onChange={e=>setAddr('area',e.target.value)}/></FField>
    <FField label="City / Place"><input style={inp} value={v.address.city} onChange={e=>setAddr('city',e.target.value)}/></FField>
    <FField label="District"><input style={inp} value={v.address.district} onChange={e=>setAddr('district',e.target.value)}/></FField>
    <FField label="State"><select style={sel} value={v.address.state} onChange={e=>setAddr('state',e.target.value)}><option value="">Select state</option>{STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></FField>
    <FField label="Country"><input style={inp} value={v.address.country} onChange={e=>setAddr('country',e.target.value)}/></FField>
    <FField label="PIN Code"><input style={inp} value={v.address.pinCode} onChange={e=>setAddr('pinCode',e.target.value)} maxLength={6} placeholder="6-digit PIN"/></FField>
    <div style={{gridColumn:'1/-1'}}><FField label="Complete Address"><textarea style={{...inp,resize:'vertical',minHeight:60}} value={v.address.full} onChange={e=>setAddr('full',e.target.value)} placeholder="Full address (auto or manual)"/></FField></div>
   </div>}

   {open.contact&&<div style={{border:'1px solid #e2e8f0',borderRadius:8,marginBottom:10,padding:14,display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px 14px'}}>
    <FField label="Primary Mobile"><input style={inp} value={v.mobile} onChange={e=>set('mobile',e.target.value)} placeholder="10-digit mobile"/></FField>
    <FField label="Alternate Mobile"><input style={inp} value={v.alternateMobile} onChange={e=>set('alternateMobile',e.target.value)}/></FField>
    <FField label="Owner Contact"><input style={inp} value={v.ownerMobile} onChange={e=>set('ownerMobile',e.target.value)}/></FField>
    <FField label="Manager Contact"><input style={inp} value={v.managerMobile} onChange={e=>set('managerMobile',e.target.value)}/></FField>
    <FField label="WhatsApp Number"><input style={inp} value={v.whatsapp} onChange={e=>set('whatsapp',e.target.value)}/></FField>
    <FField label="Email Address"><input style={inp} type="email" value={v.email} onChange={e=>set('email',e.target.value)}/></FField>
    <FField label="Website"><input style={inp} value={v.website} onChange={e=>set('website',e.target.value)} placeholder="https://"/></FField>
    <FField label="Emergency / Additional Contact"><input style={inp} value={v.emergencyContact} onChange={e=>set('emergencyContact',e.target.value)}/></FField>
   </div>}

   {open.gst&&<div style={{border:'1px solid #e2e8f0',borderRadius:8,marginBottom:10,padding:14,display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px 14px'}}>
    <FField label="GST Registration Type"><select style={sel} value={v.gstRegType} onChange={e=>set('gstRegType',e.target.value)}><option value="unregistered">Unregistered</option><option value="registered">Registered</option><option value="composition">Composition</option></select></FField>
    <FField label="GSTIN"><input style={inp} value={v.gstin} onChange={e=>onGstinChange(e.target.value)} placeholder="15-char GSTIN" maxLength={15}/></FField>
    <FField label="PAN Number"><input style={inp} value={v.pan} onChange={e=>set('pan',e.target.value.toUpperCase())} placeholder="ABCDE1234F" maxLength={10}/></FField>
    <FField label="GST Registration Date"><input style={inp} type="date" value={v.gstRegDate} onChange={e=>set('gstRegDate',e.target.value)}/></FField>
    <FField label="GST State"><select style={sel} value={v.gstState} onChange={e=>set('gstState',e.target.value)}><option value="">Select state</option>{STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></FField>
    <FField label="Taxpayer Type"><input style={inp} value={v.taxpayerType} onChange={e=>set('taxpayerType',e.target.value)} placeholder="e.g. Regular, SEZ"/></FField>
    <FField label="TDS Applicable"><select style={sel} value={v.tdsApplicable?'yes':'no'} onChange={e=>set('tdsApplicable',e.target.value==='yes')}><option value="no">No</option><option value="yes">Yes</option></select></FField>
    {v.tdsApplicable&&<FField label="TDS Section"><input style={inp} value={v.tdsSection} onChange={e=>set('tdsSection',e.target.value)} placeholder="e.g. 194C"/></FField>}
    {v.tdsApplicable&&<FField label="TDS Percentage (%)"><input style={inp} type="number" min="0" max="100" step="0.01" value={v.tdsPercentage} onChange={e=>set('tdsPercentage',e.target.value)} placeholder="e.g. 2"/></FField>}
   </div>}

   {open.owner&&<div style={{border:'1px solid #e2e8f0',borderRadius:8,marginBottom:10,padding:14,display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px 14px'}}>
    <FField label="Owner Full Name"><input style={inp} value={v.ownerFullName} onChange={e=>set('ownerFullName',e.target.value)}/></FField>
    <FField label="Owner Aadhaar (optional — stored masked)"><input style={inp} value={v.ownerAadhaar} onChange={e=>set('ownerAadhaar',e.target.value)} placeholder="XXXX XXXX XXXX" maxLength={14}/></FField>
    <FField label="Owner PAN"><input style={inp} value={v.ownerPan} onChange={e=>set('ownerPan',e.target.value.toUpperCase())} maxLength={10}/></FField>
    <FField label="Manager Full Name"><input style={inp} value={v.managerFullName} onChange={e=>set('managerFullName',e.target.value)}/></FField>
    <FField label="Manager Contact"><input style={inp} value={v.managerContact} onChange={e=>set('managerContact',e.target.value)}/></FField>
    <FField label="Authorized Person Name"><input style={inp} value={v.authorizedPerson} onChange={e=>set('authorizedPerson',e.target.value)}/></FField>
    <FField label="Authorized Person Designation"><input style={inp} value={v.authorizedDesignation} onChange={e=>set('authorizedDesignation',e.target.value)}/></FField>
   </div>}

   {open.bank&&<div style={{border:'1px solid #e2e8f0',borderRadius:8,marginBottom:10,padding:14,display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px 14px'}}>
    <FField label="Account Holder Name"><input style={inp} value={v.bank.holderName} onChange={e=>setBank('holderName',e.target.value)}/></FField>
    <FField label="Bank Name"><input style={inp} value={v.bank.bankName} onChange={e=>setBank('bankName',e.target.value)}/></FField>
    <FField label="Branch Name"><input style={inp} value={v.bank.branch} onChange={e=>setBank('branch',e.target.value)}/></FField>
    <FField label="Account Number"><input style={inp} value={v.bank.accountNo} onChange={e=>setBank('accountNo',e.target.value)}/></FField>
    <FField label="IFSC Code"><input style={inp} value={v.bank.ifsc} onChange={e=>setBank('ifsc',e.target.value.toUpperCase())}/></FField>
    <FField label="Account Type"><select style={sel} value={v.bank.accountType} onChange={e=>setBank('accountType',e.target.value)}><option value="">Select</option><option>Savings</option><option>Current</option><option>OD</option><option>CC</option></select></FField>
    <FField label="UPI ID (optional)"><input style={inp} value={v.bank.upiId} onChange={e=>setBank('upiId',e.target.value)}/></FField>
   </div>}

   {open.docs&&<div style={{border:'1px solid #e2e8f0',borderRadius:8,marginBottom:10,padding:14,display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px 14px'}}>
    {[['gstCert','GST Certificate'],['panCard','PAN Card'],['aadhaarDoc','Aadhaar Document (optional)'],['regCert','Business Registration Certificate'],['shopLicense','Shop / Establishment License'],['cancelledCheque','Cancelled Cheque'],['others','Other Documents']].map(([k,lbl])=>(
     <FField key={k} label={lbl}>
      <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{fontSize:12}} onChange={e=>setFile(k,e.target.files[0])}/>
      {initial?.docs?.[k]&&<a href={initial.docs[k]} target="_blank" style={{fontSize:11,color:'#4f46e5'}}>View existing</a>}
     </FField>
    ))}
   </div>}

   {err&&<div style={{color:'#dc2626',fontSize:13,marginBottom:8}}>&#9888; {err}</div>}
   <div style={{display:'flex',gap:8}}>
    <button type="submit" className="p">Save</button>
    {onCancel&&<button type="button" onClick={onCancel} style={{padding:'8px 18px',borderRadius:6,border:'1px solid #d1d5db',background:'#fff',cursor:'pointer'}}>Cancel</button>}
   </div>
  </form>
 );
}

const truncCell={overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:0};
function PartyRow({p,onEdit,onDelete,canEdit}){
 const addr=p.address?.city?[p.address.city,p.address.state].filter(Boolean).join(', '):p.address?.full||'';
 return(
  <tr>
   <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:p.type==='customer'?'#dbeafe':'#fef3c7',color:p.type==='customer'?'#1d4ed8':'#92400e',whiteSpace:'nowrap'}}>{p.type}</span></td>
   <td style={truncCell}><div style={{fontWeight:600,fontSize:13,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}} title={p.name}>{p.name}</div>{p.businessType&&<div style={{fontSize:11,color:'#6b7280',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{p.businessType}</div>}</td>
   <td style={{whiteSpace:'nowrap'}}>{p.mobile||'—'}</td>
   <td style={{...truncCell,fontFamily:'monospace',fontSize:12}} title={p.gstin||''}>{p.gstin||'—'}</td>
   <td style={{fontFamily:'monospace',fontSize:12,whiteSpace:'nowrap'}}>{p.pan||'—'}</td>
   <td>{p.tdsApplicable?<span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:'#fef3c7',color:'#92400e',whiteSpace:'nowrap'}}>{p.tdsSection||'TDS'} {p.tdsPercentage?p.tdsPercentage+'%':''}</span>:'—'}</td>
   <td style={{...truncCell,fontSize:12}} title={addr}>{addr||'—'}</td>
   <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:p.status==='active'?'#dcfce7':'#fee2e2',color:p.status==='active'?'#166534':'#991b1b',whiteSpace:'nowrap'}}>{p.status||'active'}</span></td>
   <td style={{whiteSpace:'nowrap'}}>
    {canEdit&&<button onClick={onEdit} style={{marginRight:4}}>Edit</button>}
    {canEdit&&<button onClick={onDelete}>Delete</button>}
   </td>
  </tr>
 );
}

function MParties({canAdd,canEdit}){
 const[n,setN]=useState(0),R=()=>setN(n+1);
 const[all,setAll]=useState([]);
 const[search,setSearch]=useState('');
 const[mode,setMode]=useState('list'); // list | add | edit
 const[editing,setEditing]=useState(null);
 const[filter,setFilter]=useState('');

 useEffect(()=>{
  const q=search?`/parties?search=${encodeURIComponent(search)}`:filter?`/parties?type=${filter}`:'/parties';
  api(q).then(setAll).catch(()=>{});
 },[n,search,filter]);

 const startEdit=p=>{
  const norm={...EMPTY_PARTY,...p,
   address:{...EMPTY_PARTY.address,...(typeof p.address==='object'?p.address:{full:p.address||''})},
   bank:{...EMPTY_PARTY.bank,...(p.bank||{})},
   docs:{...(p.docs||{})}};
  setEditing(norm);setMode('edit');
 };

 const saveNew=async fd=>{await api('/parties','POST',fd,true);R();setMode('list');};
 const saveEdit=async fd=>{await api('/parties/'+editing._id,'PUT',fd,true);R();setMode('list');setEditing(null);};

 if(mode==='add')return <><h3 style={{marginBottom:12}}>Add Customer / Supplier</h3><PartyForm onSave={saveNew} onCancel={()=>setMode('list')}/></>;
 if(mode==='edit')return <><h3 style={{marginBottom:12}}>Edit: {editing?.name}</h3><PartyForm initial={editing} onSave={saveEdit} onCancel={()=>{setMode('list');setEditing(null);}}/></>;

 return(
  <>
   <div style={{display:'flex',gap:8,marginBottom:12,flexWrap:'wrap',alignItems:'center'}}>
    {canAdd&&<button className="p" onClick={()=>setMode('add')}>+ Add New</button>}
    <input style={{flex:1,minWidth:180,padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13}} placeholder="Search by name, mobile, GSTIN, PAN…" value={search} onChange={e=>setSearch(e.target.value)}/>
    <select style={{padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,background:'#fff'}} value={filter} onChange={e=>setFilter(e.target.value)}>
     <option value="">All types</option><option value="customer">Customers</option><option value="supplier">Suppliers</option>
    </select>
   </div>
   <div className="table-wrap">
    <table style={{tableLayout:'fixed',width:'100%'}}>
     <colgroup>
      <col style={{width:90}}/>
      <col style={{width:'22%'}}/>
      <col style={{width:110}}/>
      <col style={{width:150}}/>
      <col style={{width:110}}/>
      <col style={{width:110}}/>
      <col style={{width:'15%'}}/>
      <col style={{width:80}}/>
      <col style={{width:130}}/>
     </colgroup>
     <thead><tr><th>Type</th><th>Name</th><th>Mobile</th><th>GSTIN</th><th>PAN</th><th>TDS</th><th>City/State</th><th>Status</th><th>Actions</th></tr></thead>
     <tbody>{all.map(p=><PartyRow key={p._id} p={p} canEdit={canEdit} onEdit={()=>startEdit(p)} onDelete={rm('/parties/'+p._id,R)}/>)}</tbody>
    </table>
   </div>
  </>
 );
}

function MAccounts({canAdd,canEdit}){
  const[n,setN]=useState(0),R=()=>setN(n+1),acc=useLoad('/accounts',n);
  const navigate=useNavigate();
  return(
    <>
      <div style={{display:'flex',justifyContent:'flex-end',marginBottom:10}}>
        <button onClick={()=>navigate('/expenses')} style={{padding:'7px 16px',borderRadius:6,border:'1px solid #4f46e5',background:'#ede9fe',color:'#4f46e5',fontSize:13,fontWeight:600,cursor:'pointer'}}>💸 Go to Expenses →</button>
      </div>
      {canAdd&&<Form onSubmit={async v=>{await api('/accounts','POST',v);R()}} fields={[
        {name:'group',label:'Kind',options:['bank','expense']},{name:'name',label:'Name'},
        {name:'accountNo',label:'A/c no',req:false},{name:'ifsc',label:'IFSC',req:false},
        {name:'openingBalance',label:'Opening balance',type:'number',req:false}]}/>}
      <Table rows={acc.filter?.(a=>['bank','cash','expense'].includes(a.group))} cols={['name','group','accountNo','ifsc']}
        actions={canEdit?a=><button onClick={rm('/accounts/'+a._id,R)}>Delete</button>:undefined}/>
    </>
  );
}

const PREFIXES=['Mr.','Mrs.','Ms.','Dr.','Prof.'];
const EMPTY_CONTACT={
 companyName:'',prefix:'',contactPerson:'',ownerName:'',managerName:'',designation:'',
 mobile:'',alternateMobile:'',whatsapp:'',website:'',email:'',note1:'',note2:'',
 invoiceAddress:'',
 address:{doorNo:'',street:'',area:'',city:'',district:'',state:'',country:'India',pinCode:''},
 gstRegType:'unregistered',gstin:'',pan:'',gstRegDate:'',taxpayerType:'',
 ownerFullName:'',ownerMobile:'',ownerEmail:'',ownerPan:'',ownerAadhaar:'',
 managerFullName:'',managerMobile:'',managerEmail:'',
 authorizedPerson:'',authorizedDesignation:'',
 bank:{holderName:'',bankName:'',branch:'',accountNo:'',ifsc:'',accountType:'',upiId:''},
 isActive:true
};

const cInp={width:'100%',padding:'8px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,boxSizing:'border-box',height:36};
const cSel={...cInp,background:'#fff'};
const g3={display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'14px 20px',marginBottom:14};
const g2={display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:'14px 20px',marginBottom:14};
const CCard=({title,children})=>(
 <div style={{background:'#fff',border:'1px solid #e2e8f0',borderRadius:10,marginBottom:16,overflow:'hidden'}}>
  <div style={{background:'#f8fafc',borderBottom:'1px solid #e2e8f0',padding:'11px 20px'}}>
   <span style={{fontWeight:700,fontSize:14,color:'#1e293b'}}>{title}</span>
  </div>
  <div style={{padding:'18px 20px'}}>{children}</div>
 </div>
);
const CF=({label,children})=>(
 <div style={{display:'flex',flexDirection:'column',gap:4}}>
  <label style={{fontSize:11,color:'#6b7280',fontWeight:600,textTransform:'uppercase',letterSpacing:.4}}>{label}</label>
  {children}
 </div>
);

function ContactMaster({canAdd,canEdit}){
 const[all,setAll]=useState([]),[n,setN]=useState(0),R=()=>setN(c=>c+1);
 const[mode,setMode]=useState('list'),[editing,setEditing]=useState(null);
 const[v,setV]=useState(EMPTY_CONTACT),[files,setFiles]=useState({}),[err,setErr]=useState('');
 useEffect(()=>{api('/contacts').then(setAll).catch(()=>{})},[n]);
 const set=(k,val)=>setV(p=>({...p,[k]:val}));
 const setAddr=(k,val)=>setV(p=>({...p,address:{...p.address,[k]:val}}));
 const setBank=(k,val)=>setV(p=>({...p,bank:{...p.bank,[k]:val}}));
 const setFile=(k,f)=>setFiles(p=>({...p,[k]:f}));
 const startAdd=()=>{setV(EMPTY_CONTACT);setFiles({});setEditing(null);setErr('');setMode('form');};
 const startEdit=c=>{
  setV({...EMPTY_CONTACT,...c,
   address:{...EMPTY_CONTACT.address,...(c.address||{})},
   bank:{...EMPTY_CONTACT.bank,...(c.bank||{})}});
  setFiles({});setEditing(c);setErr('');setMode('form');
 };
 const reset=()=>setV(editing?{...EMPTY_CONTACT,...editing,address:{...EMPTY_CONTACT.address,...(editing.address||{})},bank:{...EMPTY_CONTACT.bank,...(editing.bank||{})}}:EMPTY_CONTACT);
 const submit=async(e,addAnother=false)=>{
  e.preventDefault();setErr('');
  if(!v.companyName.trim()){setErr('Company name is required');return;}
  try{
   const fd=new FormData();
   const flat={...v,address:JSON.stringify(v.address),bank:JSON.stringify(v.bank)};
   if(flat.ownerAadhaar&&flat.ownerAadhaar.replace(/\s/g,'').length===12)
    flat.ownerAadhaar='XXXX-XXXX-'+flat.ownerAadhaar.replace(/\s/g,'').slice(-4);
   Object.entries(flat).forEach(([k,val])=>{if(val!==undefined&&val!==null&&val!=='')fd.append(k,String(val));});
   Object.entries(files).forEach(([k,f])=>{if(f)fd.append(k,f);});
   if(editing)await api('/contacts/'+editing._id,'PUT',fd,true);
   else await api('/contacts','POST',fd,true);
   R();
   if(addAnother){setV(EMPTY_CONTACT);setFiles({});setEditing(null);}
   else setMode('list');
  }catch(x){setErr(x.message);}
 };

 if(mode==='form') return(
  <>
   <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
    <h3 style={{margin:0}}>{editing?'Edit Contact':'Add Contact'}</h3>
   </div>
   <form onSubmit={submit} style={{width:'100%'}}>

    <CCard title="Basic Information">
     <div style={g3}>
      <CF label="Contact Company Name *"><input style={cInp} value={v.companyName} onChange={e=>set('companyName',e.target.value)} placeholder="Company name" required/></CF>
      <CF label="Prefix"><select style={cSel} value={v.prefix} onChange={e=>set('prefix',e.target.value)}><option value="">— None —</option>{PREFIXES.map(p=><option key={p} value={p}>{p}</option>)}</select></CF>
      <CF label="Contact Person"><input style={cInp} value={v.contactPerson} onChange={e=>set('contactPerson',e.target.value)}/></CF>
      <CF label="Owner Name"><input style={cInp} value={v.ownerName} onChange={e=>set('ownerName',e.target.value)}/></CF>
      <CF label="Manager Name"><input style={cInp} value={v.managerName} onChange={e=>set('managerName',e.target.value)}/></CF>
      <CF label="Designation"><input style={cInp} value={v.designation} onChange={e=>set('designation',e.target.value)}/></CF>
      <CF label="Mobile Number"><input style={cInp} value={v.mobile} onChange={e=>set('mobile',e.target.value)} placeholder="10-digit"/></CF>
      <CF label="Alternate Mobile"><input style={cInp} value={v.alternateMobile} onChange={e=>set('alternateMobile',e.target.value)}/></CF>
      <CF label="WhatsApp Number"><input style={cInp} value={v.whatsapp} onChange={e=>set('whatsapp',e.target.value)}/></CF>
      <CF label="Website"><input style={cInp} value={v.website} onChange={e=>set('website',e.target.value)} placeholder="https://"/></CF>
      <CF label="E-Mail"><input style={cInp} type="email" value={v.email} onChange={e=>set('email',e.target.value)}/></CF>
      <CF label="Is Active"><select style={cSel} value={v.isActive?'yes':'no'} onChange={e=>set('isActive',e.target.value==='yes')}><option value="yes">Yes</option><option value="no">No</option></select></CF>
      <CF label="Note 1"><input style={cInp} value={v.note1} onChange={e=>set('note1',e.target.value)}/></CF>
      <CF label="Note 2"><input style={cInp} value={v.note2} onChange={e=>set('note2',e.target.value)}/></CF>
     </div>
    </CCard>

    <CCard title="Address &amp; GST">
     <div style={{marginBottom:14}}>
      <CF label="Invoice Address"><textarea style={{...cInp,height:'auto',minHeight:68,resize:'vertical'}} value={v.invoiceAddress} onChange={e=>set('invoiceAddress',e.target.value)}/></CF>
     </div>
     <div style={g3}>
      <CF label="Door / Building No"><input style={cInp} value={v.address.doorNo} onChange={e=>setAddr('doorNo',e.target.value)}/></CF>
      <CF label="Street"><input style={cInp} value={v.address.street} onChange={e=>setAddr('street',e.target.value)}/></CF>
      <CF label="Area / Locality"><input style={cInp} value={v.address.area} onChange={e=>setAddr('area',e.target.value)}/></CF>
      <CF label="City"><input style={cInp} value={v.address.city} onChange={e=>setAddr('city',e.target.value)}/></CF>
      <CF label="District"><input style={cInp} value={v.address.district} onChange={e=>setAddr('district',e.target.value)}/></CF>
      <CF label="State"><select style={cSel} value={v.address.state} onChange={e=>setAddr('state',e.target.value)}><option value="">Select state</option>{STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></CF>
      <CF label="Country"><input style={cInp} value={v.address.country} onChange={e=>setAddr('country',e.target.value)}/></CF>
      <CF label="PIN Code"><input style={cInp} value={v.address.pinCode} onChange={e=>setAddr('pinCode',e.target.value)} maxLength={6} placeholder="6-digit PIN"/></CF>
      <CF label="GST Reg. Type"><select style={cSel} value={v.gstRegType} onChange={e=>set('gstRegType',e.target.value)}><option value="registered">Registered</option><option value="unregistered">Unregistered</option><option value="composition">Registered Composition</option></select></CF>
      <CF label="GSTIN"><input style={cInp} value={v.gstin} onChange={e=>set('gstin',e.target.value.toUpperCase())} placeholder="15-char GSTIN" maxLength={15}/></CF>
      <CF label="PAN Number"><input style={cInp} value={v.pan} onChange={e=>set('pan',e.target.value.toUpperCase())} placeholder="ABCDE1234F" maxLength={10}/></CF>
      <CF label="GST Reg. Date"><input style={cInp} type="date" value={v.gstRegDate} onChange={e=>set('gstRegDate',e.target.value)}/></CF>
      <CF label="Taxpayer Type"><input style={cInp} value={v.taxpayerType} onChange={e=>set('taxpayerType',e.target.value)} placeholder="e.g. Regular, SEZ"/></CF>
     </div>
    </CCard>

    <CCard title="Owner / Manager Details">
     <div style={g3}>
      <CF label="Owner Full Name"><input style={cInp} value={v.ownerFullName} onChange={e=>set('ownerFullName',e.target.value)}/></CF>
      <CF label="Owner Mobile"><input style={cInp} value={v.ownerMobile} onChange={e=>set('ownerMobile',e.target.value)}/></CF>
      <CF label="Owner Email"><input style={cInp} type="email" value={v.ownerEmail} onChange={e=>set('ownerEmail',e.target.value)}/></CF>
      <CF label="Owner PAN"><input style={cInp} value={v.ownerPan} onChange={e=>set('ownerPan',e.target.value.toUpperCase())} maxLength={10}/></CF>
      <CF label="Owner Aadhaar (optional)"><input style={cInp} value={v.ownerAadhaar} onChange={e=>set('ownerAadhaar',e.target.value)} placeholder="XXXX XXXX XXXX" maxLength={14}/></CF>
      <CF label="Manager Full Name"><input style={cInp} value={v.managerFullName} onChange={e=>set('managerFullName',e.target.value)}/></CF>
      <CF label="Manager Mobile"><input style={cInp} value={v.managerMobile} onChange={e=>set('managerMobile',e.target.value)}/></CF>
      <CF label="Manager Email"><input style={cInp} type="email" value={v.managerEmail} onChange={e=>set('managerEmail',e.target.value)}/></CF>
      <CF label="Authorized Person"><input style={cInp} value={v.authorizedPerson} onChange={e=>set('authorizedPerson',e.target.value)}/></CF>
      <CF label="Authorized Designation"><input style={cInp} value={v.authorizedDesignation} onChange={e=>set('authorizedDesignation',e.target.value)}/></CF>
     </div>
    </CCard>

    <CCard title="Bank Details">
     <div style={g3}>
      <CF label="Account Holder Name"><input style={cInp} value={v.bank.holderName} onChange={e=>setBank('holderName',e.target.value)}/></CF>
      <CF label="Bank Name"><input style={cInp} value={v.bank.bankName} onChange={e=>setBank('bankName',e.target.value)}/></CF>
      <CF label="Branch Name"><input style={cInp} value={v.bank.branch} onChange={e=>setBank('branch',e.target.value)}/></CF>
      <CF label="Account Number"><input style={cInp} value={v.bank.accountNo} onChange={e=>setBank('accountNo',e.target.value)}/></CF>
      <CF label="IFSC Code"><input style={cInp} value={v.bank.ifsc} onChange={e=>setBank('ifsc',e.target.value.toUpperCase())}/></CF>
      <CF label="Account Type"><select style={cSel} value={v.bank.accountType} onChange={e=>setBank('accountType',e.target.value)}><option value="">Select</option><option>Savings</option><option>Current</option><option>OD</option><option>CC</option></select></CF>
      <CF label="UPI ID"><input style={cInp} value={v.bank.upiId} onChange={e=>setBank('upiId',e.target.value)}/></CF>
     </div>
    </CCard>

    <CCard title="Document Upload">
     <div style={g3}>
      {[['gstCert','GST Certificate'],['panCard','PAN Document'],['aadhaarDoc','Aadhaar Document (optional)'],['regCert','Business Registration Certificate'],['others','Other Supporting Documents']].map(([k,lbl])=>(
       <CF key={k} label={lbl}>
        <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{fontSize:12,padding:'4px 0'}} onChange={e=>setFile(k,e.target.files[0])}/>
        {editing?.docs?.[k]&&<a href={editing.docs[k]} target="_blank" style={{fontSize:11,color:'#4f46e5',marginTop:2}}>View existing</a>}
       </CF>
      ))}
     </div>
    </CCard>

    {err&&<div style={{color:'#dc2626',fontSize:13,marginBottom:12,padding:'8px 12px',background:'#fef2f2',borderRadius:6,border:'1px solid #fecaca'}}>⚠ {err}</div>}
    <div style={{display:'flex',gap:10,justifyContent:'flex-end',paddingBottom:8}}>
     <button type="button" onClick={reset} style={{padding:'8px 18px',borderRadius:6,border:'1px solid #d1d5db',background:'#fff',cursor:'pointer',fontSize:13}}>Reset</button>
     <button type="button" onClick={()=>setMode('list')} style={{padding:'8px 18px',borderRadius:6,border:'1px solid #d1d5db',background:'#fff',cursor:'pointer',fontSize:13}}>Cancel</button>
     <button type="button" className="p" onClick={e=>submit(e,true)} style={{fontSize:13}}>Save &amp; Add Another</button>
     <button type="submit" className="p" style={{fontSize:13}}>Save Contact</button>
    </div>
   </form>
  </>
 );
 return(
  <>
   <div style={{display:'flex',gap:8,marginBottom:12}}>
    {canAdd&&<button className="p" onClick={startAdd}>+ Add Contact</button>}
   </div>
   <div className="table-wrap">
    <table><thead><tr><th>Company</th><th>Contact Person</th><th>Mobile</th><th>Email</th><th>GST Type</th><th>Active</th><th>Actions</th></tr></thead>
    <tbody>{all.map(c=>(
     <tr key={c._id}>
      <td style={{fontWeight:600}}>{c.companyName}</td>
      <td>{[c.prefix,c.contactPerson].filter(Boolean).join(' ')||'—'}</td>
      <td>{c.mobile||'—'}</td>
      <td>{c.email||'—'}</td>
      <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:c.gstRegType==='registered'?'#dbeafe':c.gstRegType==='composition'?'#fef3c7':'#f3f4f6',color:c.gstRegType==='registered'?'#1d4ed8':c.gstRegType==='composition'?'#92400e':'#374151'}}>{c.gstRegType}</span></td>
      <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:c.isActive?'#dcfce7':'#fee2e2',color:c.isActive?'#166534':'#991b1b'}}>{c.isActive?'Yes':'No'}</span></td>
      <td>
       {canEdit&&<button onClick={()=>startEdit(c)} style={{marginRight:4}}>Edit</button>}
       {canEdit&&<button onClick={rm('/contacts/'+c._id,R)}>Delete</button>}
      </td>
     </tr>
    ))}</tbody>
    </table>
   </div>
  </>
 );
}

const RESTRICTED_COS=['zydus','zenex','bluecross'];
const NO_EDIT_COS=['fdc','mankind'];
function getPerms(u){const co=u.selectedCompany;const full=u.isSuperAdmin===true||co==='pampa'||co==='may'||co==='mypharma';const canAdd=full||RESTRICTED_COS.includes(co)||NO_EDIT_COS.includes(co);return{canAdd,canEdit:full&&!NO_EDIT_COS.includes(co)};}

function Masters(){
  const[sub,setSub]=useState('parties');
  const tabs=[['parties','Customer / Supplier'],['accounts','Bank / Expense Head'],['items','Product / Service'],['contacts','Contact Master']];
  const{canAdd,canEdit}=getPerms(JSON.parse(localStorage.user||'{}'));
  return(
    <>
      <div className="sub-tabs">{tabs.map(([k,l])=><button key={k} className={sub===k?'on':''} onClick={()=>setSub(k)}>{l}</button>)}</div>
      {sub==='parties'&&<MParties canAdd={canAdd} canEdit={canEdit}/>}
      {sub==='accounts'&&<MAccounts canAdd={canAdd} canEdit={canEdit}/>}
      {sub==='items'&&<Items canAdd={canAdd} canEdit={canEdit}/>}
      {sub==='contacts'&&<ContactMaster canAdd={canAdd} canEdit={canEdit}/>}
    </>
  );
}

function PayModal({inv,banks,sales,onClose,onDone}){
  const bal=inv.total-inv.paid;
  const[v,setV]=useState({account:banks[0]?._id||'',amount:'',date:today(),ref:'',remarks:''});
  const[tds,setTds]=useState(null),[tdsLoading,setTdsLoading]=useState(!sales);
  const[err,setErr]=useState(''),[loading,setLoading]=useState(false);

  useEffect(()=>{
    if(sales){setV(p=>({...p,amount:String(bal>0?bal:'')}));return;}
    setTdsLoading(true);
    api('/invoices/'+inv._id+'/tds-lookup')
      .then(t=>{
        setTds(t);
        const tdsAmt=t?+(t.tdsAmount-(t.deductedAmount||0)).toFixed(2):0;
        setV(p=>({...p,amount:String(+(bal-tdsAmt).toFixed(2))}));
      })
      .catch(()=>setV(p=>({...p,amount:String(bal)})))
      .finally(()=>setTdsLoading(false));
  },[inv._id,sales,bal]);

  const tdsAmt=tds?+(tds.tdsAmount-(tds.deductedAmount||0)).toFixed(2):0;
  const cashAmt=+v.amount||0;

  const submit=async e=>{
    e.preventDefault();setErr('');setLoading(true);
    try{
      const body={account:v.account,amount:v.amount,date:v.date,deduction:sales?'0':'0'};
      if(!sales&&tds&&tdsAmt>0){body.tdsId=tds._id;body.tdsDeductAmt=tdsAmt;}
      await api('/invoices/'+inv._id+'/payment','POST',body);
      onDone();
    }catch(x){setErr(x.message);}
    finally{setLoading(false);}
  };

  const hdr={fontSize:11,fontWeight:700,color:'#64748b',textTransform:'uppercase',letterSpacing:.5};
  const field={width:'100%',padding:'10px 13px',border:'1.5px solid #e2e8f0',borderRadius:8,fontSize:14,boxSizing:'border-box',background:'#fff',color:'#1e293b'};
  const lbl={fontSize:12,fontWeight:600,color:'#475569',textTransform:'uppercase',letterSpacing:.4,display:'block',marginBottom:5};

  return(
    <div style={{position:'fixed',inset:0,background:'rgba(15,23,42,.6)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:16}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div style={{background:'#fff',borderRadius:16,width:'100%',maxWidth:560,maxHeight:'94vh',overflowY:'auto',boxShadow:'0 24px 64px rgba(0,0,0,.25)'}}>

        {/* ── Header ── */}
        <div style={{background:'linear-gradient(135deg,#1e1b4b,#4f46e5)',padding:'20px 24px',display:'flex',alignItems:'center',justifyContent:'space-between',borderRadius:'16px 16px 0 0'}}>
          <div>
            <div style={{color:'#fff',fontWeight:700,fontSize:17}}>{sales?'Receive Payment':'Pay Invoice'}</div>
            <div style={{color:'rgba(255,255,255,.65)',fontSize:12,marginTop:2}}>{inv.party?.name||''} &nbsp;·&nbsp; #{inv.number}</div>
          </div>
          <button onClick={onClose} style={{background:'rgba(255,255,255,.15)',border:'none',color:'#fff',borderRadius:8,width:30,height:30,fontSize:18,cursor:'pointer',lineHeight:1}}>×</button>
        </div>

        <div style={{padding:'20px 24px',display:'flex',flexDirection:'column',gap:16}}>

          {/* ── TDS loading ── */}
          {!sales&&tdsLoading&&(
            <div style={{display:'flex',alignItems:'center',gap:8,padding:'10px 14px',background:'#f0f9ff',borderRadius:8,fontSize:13,color:'#0369a1'}}>
              <span style={{animation:'spin 1s linear infinite',display:'inline-block'}}>⏳</span> Looking up TDS record…
            </div>
          )}

          {/* ── Payment breakdown ── */}
          {!tdsLoading&&(
            <div style={{border:'2px solid #e2e8f0',borderRadius:12,overflow:'hidden'}}>
              <div style={{background:'#f8fafc',padding:'10px 16px',borderBottom:'1px solid #e2e8f0'}}>
                <span style={hdr}>Payment Breakdown</span>
              </div>
              <table style={{width:'100%',borderCollapse:'collapse',fontSize:14}}>
                <tbody>
                  <tr style={{borderBottom:'1px solid #f1f5f9'}}>
                    <td style={{padding:'11px 16px',color:'#374151'}}>Invoice Amount</td>
                    <td style={{padding:'11px 16px',textAlign:'right',fontWeight:600,color:'#1e293b'}}>{inr(inv.total)}</td>
                  </tr>
                  {inv.paid>0&&(
                    <tr style={{borderBottom:'1px solid #f1f5f9'}}>
                      <td style={{padding:'11px 16px',color:'#374151'}}>Previous Payments</td>
                      <td style={{padding:'11px 16px',textAlign:'right',fontWeight:600,color:'#dc2626'}}>− {inr(inv.paid)}</td>
                    </tr>
                  )}
                  <tr style={{borderBottom:'1px solid #f1f5f9',background:'#fafafa'}}>
                    <td style={{padding:'11px 16px',color:'#374151',fontWeight:600}}>Balance Due</td>
                    <td style={{padding:'11px 16px',textAlign:'right',fontWeight:700,color:'#4f46e5'}}>{inr(bal)}</td>
                  </tr>

                  {/* TDS rows — only for purchase */}
                  {!sales&&tds&&(
                    <>
                      <tr style={{borderBottom:'1px solid #f1f5f9'}}>
                        <td style={{padding:'11px 16px',color:'#374151'}}>
                          TDS Deduction
                          <span style={{marginLeft:8,fontSize:11,background:'#fef3c7',color:'#92400e',padding:'2px 7px',borderRadius:10,fontWeight:600}}>
                            {tds.tdsSection} @ {tds.tdsRate}%
                          </span>
                        </td>
                        <td style={{padding:'11px 16px',textAlign:'right',fontWeight:700,color:'#dc2626'}}>− {inr(tdsAmt)}</td>
                      </tr>
                      <tr style={{borderBottom:'1px solid #f1f5f9'}}>
                        <td style={{padding:'8px 16px 8px 28px',color:'#64748b',fontSize:12}}>Taxable Amount</td>
                        <td style={{padding:'8px 16px',textAlign:'right',fontSize:12,color:'#64748b'}}>{inr(tds.taxableAmount)}</td>
                      </tr>
                      <tr style={{borderBottom:'1px solid #f1f5f9'}}>
                        <td style={{padding:'8px 16px 8px 28px',color:'#64748b',fontSize:12}}>PAN</td>
                        <td style={{padding:'8px 16px',textAlign:'right',fontSize:12,color:'#64748b'}}>{tds.pan||'—'}</td>
                      </tr>
                      {(tds.deductedAmount||0)>0&&(
                        <tr style={{borderBottom:'1px solid #f1f5f9'}}>
                          <td style={{padding:'8px 16px 8px 28px',color:'#64748b',fontSize:12}}>Already Deducted</td>
                          <td style={{padding:'8px 16px',textAlign:'right',fontSize:12,color:'#64748b'}}>{inr(tds.deductedAmount)}</td>
                        </tr>
                      )}
                    </>
                  )}

                  {!sales&&!tds&&!tdsLoading&&(
                    <tr style={{borderBottom:'1px solid #f1f5f9'}}>
                      <td style={{padding:'11px 16px',color:'#94a3b8',fontSize:13}} colSpan={2}>ℹ No TDS record found — full amount payable</td>
                    </tr>
                  )}

                  {/* Net payable — highlighted */}
                  <tr style={{background:'linear-gradient(135deg,#1e1b4b,#4f46e5)'}}>
                    <td style={{padding:'14px 16px',color:'#fff',fontWeight:700,fontSize:15}}>Net Amount Payable</td>
                    <td style={{padding:'14px 16px',textAlign:'right',color:'#fff',fontWeight:800,fontSize:17}}>{inr(sales?cashAmt:cashAmt)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* ── Form fields ── */}
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px 16px'}}>
            <div style={{gridColumn:'1/-1'}}>
              <label style={lbl}>Payment Account</label>
              <select style={field} value={v.account} onChange={e=>setV(p=>({...p,account:e.target.value}))} required>
                <option value="">— Select account —</option>
                {banks.map(b=><option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label style={lbl}>Amount Paying (₹)</label>
              <input style={{...field,fontWeight:700,fontSize:15,color:'#4f46e5'}} type="number" min="0.01" step="0.01" value={v.amount}
                onChange={e=>setV(p=>({...p,amount:e.target.value}))} required/>
            </div>
            <div>
              <label style={lbl}>Payment Date</label>
              <input style={field} type="date" value={v.date} onChange={e=>setV(p=>({...p,date:e.target.value}))} required/>
            </div>
            {!sales&&<div>
              <label style={lbl}>Reference No</label>
              <input style={field} value={v.ref} onChange={e=>setV(p=>({...p,ref:e.target.value}))} placeholder="UTR / Cheque no"/>
            </div>}
            {!sales&&<div>
              <label style={lbl}>Remarks</label>
              <input style={field} value={v.remarks} onChange={e=>setV(p=>({...p,remarks:e.target.value}))} placeholder="Optional"/>
            </div>}
            {sales&&<div style={{gridColumn:'1/-1'}}>
              <label style={lbl}>TDS / Deduction (₹)</label>
              <input style={field} type="number" min="0" step="0.01" value={v.deduction||'0'} onChange={e=>setV(p=>({...p,deduction:e.target.value}))}/>
            </div>}
          </div>

          {err&&<div style={{color:'#dc2626',fontSize:13,padding:'10px 14px',background:'#fef2f2',borderRadius:8,border:'1px solid #fecaca'}}>⚠ {err}</div>}

          <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
            <button type="button" onClick={onClose} style={{padding:'10px 22px',borderRadius:8,border:'1.5px solid #e2e8f0',background:'#fff',cursor:'pointer',fontSize:13.5,fontWeight:500,color:'#475569'}}>Cancel</button>
            <button onClick={submit} className="p" disabled={loading||tdsLoading} style={{padding:'10px 28px',fontSize:13.5,fontWeight:600}}>
              {loading?'Saving…':sales?'Receive Payment':'Confirm Payment'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Invoices({kind}){
  const[n,setN]=useState(0),R=()=>setN(n+1);const sales=kind==='sales';
  const{canEdit}=getPerms(JSON.parse(localStorage.user||'{}'));
  const parties=useLoad('/parties'+(sales?'?type=customer':''),n),
        inv=useLoad('/invoices?kind='+kind,n),
        banks=[...useLoad('/accounts?group=bank',n),...useLoad('/accounts?group=cash',n)];
  const[compExp,setCompExp]=useState([]),[manualParty,setManualParty]=useState(false),[manualVal,setManualVal]=useState('');
  const[fv,setFv]=useState({}),[ferr,setFerr]=useState('');
  const[payInv,setPayInv]=useState(null),[viewInv,setViewInv]=useState(null);
  const pay=i=>setPayInv(i);
  const sign=async i=>{try{await api(`/invoices/${i._id}/sign`,'POST');R()}catch(e){alert(e.message)}};
  const del=async i=>{if(confirm('Delete invoice?'))try{await api('/invoices/'+i._id,'DELETE');R()}catch(e){alert(e.message)}};
  const refund=async i=>{const amount=prompt('Refund amount');if(!amount)return;try{await api(`/invoices/${i._id}/refund`,'POST',{amount,account:banks[0]._id,date:today()});R()}catch(e){alert(e.message)}};
  const statusBadge=s=>{const m={paid:'badge-paid',partial:'badge-partial',unpaid:'badge-unpaid',pending:'badge-pending'};return <span className={`badge ${m[s]||'badge-pending'}`}>{s}</span>};

  const handleFvChange=(k,val)=>{
    const next={...fv,[k]:val};
    if(['qty','rate','gstRate'].includes(k)){
      const q=+next.qty||0,r=+next.rate||0,g=+next.gstRate||0;
      if(q&&r) next.amount=+(q*r).toFixed(2);
      if(next.amount&&g) next.tax=+(+next.amount*g/100).toFixed(2);
    }
    setFv(next);
  };

  return(
    <>
      {payInv&&<PayModal inv={payInv} banks={banks} sales={sales} onClose={()=>setPayInv(null)} onDone={()=>{setPayInv(null);R();}}/>}
      {viewInv&&<AlertDetailModal inv={viewInv} onClose={()=>setViewInv(null)}/>}
      {!sales&&<div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
        <span style={{fontSize:13,color:'var(--muted)',fontWeight:500}}>Supplier:</span>
        <div style={{display:'flex',background:'#f1f5f9',borderRadius:8,padding:3,gap:2}}>
          <button type="button" onClick={()=>{setManualParty(false);setManualVal('');}} style={{padding:'5px 14px',borderRadius:6,fontSize:12.5,fontWeight:600,border:'none',background:!manualParty?'#fff':'transparent',color:!manualParty?'var(--primary)':'var(--muted)',boxShadow:!manualParty?'0 1px 4px rgba(0,0,0,.1)':'none',transition:'all .15s'}}>Select from list</button>
          <button type="button" onClick={()=>{setManualParty(true);setManualVal('');}} style={{padding:'5px 14px',borderRadius:6,fontSize:12.5,fontWeight:600,border:'none',background:manualParty?'#fff':'transparent',color:manualParty?'var(--primary)':'var(--muted)',boxShadow:manualParty?'0 1px 4px rgba(0,0,0,.1)':'none',transition:'all .15s'}}>Enter manually</button>
        </div>
        {manualParty&&<input style={{flex:1,minWidth:180}} placeholder="Type supplier name…" value={manualVal} onChange={e=>setManualVal(e.target.value)}/>}
      </div>}
      <form onSubmit={async e=>{
        e.preventDefault();setFerr('');
        try{
          const v={...fv};
          if(!sales&&manualParty){
            if(!manualVal.trim())throw new Error('Enter supplier name');
            let p=parties?.find(x=>x.name.toLowerCase()===manualVal.trim().toLowerCase());
            if(!p)p=await api('/parties','POST',{type:'supplier',name:manualVal.trim()});
            v.party=p._id;
          }
          if(v.qty&&v.rate){v.amount=+(+v.qty*+v.rate).toFixed(2);if(!v.tax&&v.gstRate)v.tax=+(v.amount*+v.gstRate/100).toFixed(2);}
          if(!v.amount)throw new Error('Enter amount or qty & rate');
          const f=new FormData();Object.entries({...v,kind}).forEach(([k,x])=>{if(x!==''&&x!==undefined&&x!==null)f.append(k,x);});
          f.append('companyExpenses',JSON.stringify(compExp));
          await api('/invoices','POST',f,true);setCompExp([]);setManualVal('');setFv({});R();
        }catch(x){setFerr(x.message);}
      }}>
        {[...(!sales&&manualParty?[]:[{name:'party',label:sales?'Customer':'Supplier',options:parties?.map(p=>({value:p._id,label:p.name}))||[]}]),
          ...(sales?[{name:'salesType',label:'Sales type',options:['product','service','reimbursement']}]:[]),
          {name:'number',label:'Invoice no'},{name:'date',label:'Date',type:'date'},
          {name:'dueDate',label:'Due date',type:'date',req:false},
          {name:'qty',label:'Qty',type:'number',req:false},{name:'rate',label:'Rate',type:'number',req:false},
          {name:'gstRate',label:'GST %',type:'number',req:false},{name:'amount',label:'Amount (or qty×rate)',type:'number',req:false},
          {name:'tax',label:'GST amount',type:'number',req:false},
          {name:'reminderDays',label:'Reminder days (15)',type:'number',req:false},
          {name:'description',label:'Description',req:false},{name:'file',label:'Invoice PDF/image',type:'file'}
        ].map(f=>f.options&&!(f.options[0]==='')
          ?<select key={f.name} required={f.req!==false} value={fv[f.name]||''} onChange={e=>handleFvChange(f.name,e.target.value)}>
              <option value="">{f.label}</option>{f.options.map(o=><option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
            </select>
          :<input key={f.name} type={f.type||'text'} placeholder={f.label} title={f.label} required={f.req!==false&&f.type!=='file'}
              value={f.type==='file'?undefined:fv[f.name]||''}
              onChange={e=>handleFvChange(f.name,f.type==='file'?e.target.files[0]:e.target.value)}/>
        )}
        <CompanyExpenses value={compExp} onChange={setCompExp}/>
        <button className="p">Save invoice</button><span className="err">{ferr}</span>
      </form>
      <div className="table-wrap">
        <table><thead><tr><th>No</th><th>Party</th><th>Date</th><th>Total</th><th>Paid</th><th>Status</th><th>File</th><th>Actions</th></tr></thead>
        <tbody>{inv.map?.(i=><tr key={i._id}>
          <td>{i.number}</td><td>{i.party?.name}</td><td>{i.date?.slice(0,10)}</td>
          <td>{inr(i.total)}</td><td>{inr(i.paid)}</td><td>{statusBadge(i.status)}</td>
          <td>{i.file&&<a href={i.file} target="_blank">view</a>}</td>
          <td>
            <div style={{display:'flex',flexWrap:'wrap',gap:4}}>
              <button onClick={()=>setViewInv(i)}>View</button>
              <button onClick={()=>pay(i)}>{sales?'Receive':'Pay'}</button>
              {sales&&i.paid>0&&<button onClick={()=>refund(i)}>Refund</button>}
              <button onClick={()=>sign(i)}>{i.signedBy?'Re-sign':'Sign'}</button>
              <button onClick={()=>printInvoice(i._id)}>Print</button>
              {canEdit&&<button onClick={()=>del(i)}>Del</button>}
            </div>
          </td>
        </tr>)}</tbody></table>
      </div>
    </>
  );
}

function Expenses(){
  const heads=useLoad('/accounts?group=expense'),banks=[...useLoad('/accounts?group=bank'),...useLoad('/accounts?group=cash')];
  return <Form label="Add expense" onSubmit={async v=>{const f=new FormData();Object.entries(v).forEach(([k,x])=>f.append(k,x));await api('/expenses','POST',f,true);alert('Expense voucher posted')}}
    fields={[{name:'head',label:'Expense head',options:heads.map?.(h=>({value:h._id,label:h.name}))||[]},
    {name:'date',label:'Date',type:'date'},{name:'amount',label:'Amount',type:'number'},
    {name:'account',label:'Paid from (cash/bank)',options:banks.map(h=>({value:h._id,label:h.name}))},
    {name:'ref',label:'Reference',req:false},{name:'file',label:'Bill',type:'file'}]}/>;
}

function Bank(){
  const a=[...useLoad('/accounts?group=bank'),...useLoad('/accounts?group=cash')],
        o=a.map(x=>({value:x._id,label:x.name})),
        [sel,setSel]=useState(''),
        rows=useLoad('/reports/ledger?account='+sel,sel);
  return(
    <>
      <h3>Deposit / Withdrawal / Transfer</h3>
      <Form label="Transfer" onSubmit={async v=>{await api('/bank/transfer','POST',v);alert('Done')}}
        fields={[{name:'from',label:'From',options:o},{name:'to',label:'To',options:o},{name:'amount',label:'Amount',type:'number'},{name:'date',label:'Date',type:'date'}]}/>
      <h3>Bank / Cash book</h3>
      <select onChange={e=>setSel(e.target.value)} style={{marginBottom:12}}>
        <option value="">Select account</option>{o.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}
      </select>
      {sel&&<Table rows={rows.map?.(r=>({...r,date:r.date?.slice(0,10)}))} cols={['date','voucher','ref','debit','credit','balance']}/>}
    </>
  );
}

const TAX_ROUTES=[
  {k:'Company Config',icon:'🏢',path:'/tax/company-config',el:<CompanyTaxConfig/>},
  {k:'GST Received',icon:'📥',path:'/tax/gst-received',el:<GstReceived/>},
  {k:'GST Payable',icon:'📤',path:'/tax/gst-payable',el:<GstPayable/>},
  {k:'TDS Collection',icon:'🏷️',path:'/tax/tds-collection',el:<TdsCollection/>},
  {k:'TDS Deduction',icon:'✂️',path:'/tax/tds-deduction',el:<TdsDeduction/>},
];
function AlertDetailModal({inv,onClose}){
  const apiBase=import.meta.env.VITE_API||'';
  const R=r=><div style={{display:'flex',justifyContent:'space-between',padding:'9px 0',borderBottom:'1px solid #f1f5f9',fontSize:13}}><span style={{color:'#64748b',fontWeight:500}}>{r[0]}</span><span style={{fontWeight:600,color:'#1e293b',textAlign:'right',maxWidth:'60%'}}>{r[1]||'—'}</span></div>;
  const statusColor={paid:'#16a34a',partial:'#d97706',outstanding:'#dc2626',pending:'#ea580c'};
  const s=inv.status;
  return(
    <div style={{position:'fixed',inset:0,background:'rgba(15,23,42,.6)',zIndex:2000,display:'flex',alignItems:'center',justifyContent:'center',padding:16}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div style={{background:'#fff',borderRadius:16,width:'100%',maxWidth:560,maxHeight:'92vh',overflowY:'auto',boxShadow:'0 24px 64px rgba(0,0,0,.25)'}}>
        <div style={{background:'linear-gradient(135deg,#1e1b4b,#4f46e5)',padding:'18px 22px',borderRadius:'16px 16px 0 0',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div>
            <div style={{color:'#fff',fontWeight:700,fontSize:16}}>Invoice Details</div>
            <div style={{color:'rgba(255,255,255,.65)',fontSize:12,marginTop:2}}>#{inv.number} · {inv.party?.name||inv.party}</div>
          </div>
          <button onClick={onClose} style={{background:'rgba(255,255,255,.15)',border:'none',color:'#fff',borderRadius:8,width:30,height:30,fontSize:18,cursor:'pointer',lineHeight:1}}>×</button>
        </div>
        <div style={{padding:'20px 22px'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
            <span style={{fontSize:11,fontWeight:700,padding:'4px 12px',borderRadius:20,background:statusColor[s]+'22',color:statusColor[s]||'#374151',textTransform:'uppercase',letterSpacing:.5}}>{s}</span>
            <div style={{display:'flex',gap:8}}>
              {inv.file&&<a href={inv.file} target="_blank" style={{padding:'7px 16px',borderRadius:8,background:'#4f46e5',color:'#fff',fontSize:12,fontWeight:600,textDecoration:'none'}}>📄 View File</a>}
              <button onClick={()=>printInvoice(inv._id)} style={{padding:'7px 16px',borderRadius:8,background:'#f8fafc',border:'1px solid #e2e8f0',fontSize:12,fontWeight:600,cursor:'pointer',color:'#374151'}}>🖨 Print</button>
            </div>
          </div>
          {R(['Invoice No',inv.number])}
          {R(['Party',inv.party?.name||inv.party])}
          {R(['Invoice Date',inv.date?.slice(0,10)])}
          {R(['Due Date',inv.dueDate?.slice(0,10)])}
          {R(['Description',inv.description])}
          {R(['Qty',inv.qty])}
          {R(['Rate',inv.rate?inr(inv.rate):null])}
          {R(['GST %',inv.gstRate?inv.gstRate+'%':null])}
          {R(['Amount',inr(inv.amount)])}
          {R(['GST Amount',inv.tax?inr(inv.tax):null])}
          <div style={{display:'flex',justifyContent:'space-between',padding:'12px 0',borderBottom:'1px solid #f1f5f9',fontSize:14}}><span style={{fontWeight:700,color:'#1e293b'}}>Total</span><span style={{fontWeight:800,color:'#4f46e5'}}>{inr(inv.total)}</span></div>
          {R(['Paid',inr(inv.paid)])}
          <div style={{display:'flex',justifyContent:'space-between',padding:'12px 0',fontSize:14}}><span style={{fontWeight:700,color:'#1e293b'}}>Balance Due</span><span style={{fontWeight:800,color:'#dc2626'}}>{inr(inv.total-inv.paid)}</span></div>
          {inv.signedBy&&R(['Signed By',inv.signedBy])}
        </div>
      </div>
    </div>
  );
}

function AlertsPage(){
  const[salesInv,setSalesInv]=useState(null);
  const[purchInv,setPurchInv]=useState(null);
  const[tab,setTab]=useState('overdue');
  const[detail,setDetail]=useState(null);
  const now=new Date(),soon=new Date(now.getTime()+7*864e5);

  useEffect(()=>{
    api('/invoices?kind=sales').then(rows=>setSalesInv(rows.filter(r=>['outstanding','partial'].includes(r.status)))).catch(()=>setSalesInv([]));
    api('/invoices?kind=purchase').then(rows=>setPurchInv(rows.filter(r=>['outstanding','partial'].includes(r.status)))).catch(()=>setPurchInv([]));
  },[]);

  const overdue=salesInv?.filter(r=>r.dueDate&&new Date(r.dueDate)<now);
  const dueSoon=salesInv?.filter(r=>r.dueDate&&new Date(r.dueDate)>=now&&new Date(r.dueDate)<=soon);

  const TABS=[
    {k:'overdue',icon:'🔴',label:'Overdue Customers',data:overdue,color:'#dc2626',bg:'#fef2f2'},
    {k:'dueSoon',icon:'🟡',label:'Due Soon',data:dueSoon,color:'#d97706',bg:'#fffbeb'},
    {k:'pending',icon:'🟠',label:'Pending Suppliers',data:purchInv,color:'#ea580c',bg:'#fff7ed'},
  ];
  const active=TABS.find(t=>t.k===tab);
  const rows=active?.data;
  const daysLeft=d=>{if(!d)return null;return Math.ceil((new Date(d)-now)/864e5);};
  const thStyle={padding:'10px 14px',textAlign:'left',fontWeight:600,color:'#64748b',fontSize:11,textTransform:'uppercase',letterSpacing:.4,borderBottom:'2px solid #e2e8f0',whiteSpace:'nowrap',background:'#f8fafc'};

  return(
    <div style={{maxWidth:1100}}>
      {detail&&<AlertDetailModal inv={detail} onClose={()=>setDetail(null)}/>}
      <div style={{fontSize:16,fontWeight:700,color:'#1e293b',marginBottom:20}}>🔔 Alerts</div>

      {/* Summary cards */}
      <div style={{display:'flex',gap:12,marginBottom:24,flexWrap:'wrap'}}>
        {TABS.map(({k,icon,label,data,color,bg})=>(
          <div key={k} onClick={()=>setTab(k)}
            style={{flex:1,minWidth:140,padding:'10px 16px',borderRadius:10,background:tab===k?bg:'#fff',
              border:`2px solid ${tab===k?color:'#e2e8f0'}`,cursor:'pointer',transition:'all .15s',
              boxShadow:tab===k?`0 4px 14px ${color}33`:'',display:'flex',alignItems:'center',gap:12}}>
            <span style={{fontSize:22}}>{icon}</span>
            <div>
              <div style={{fontSize:22,fontWeight:800,color,lineHeight:1}}>{data?data.length:'…'}</div>
              <div style={{fontSize:11,fontWeight:600,color:'#64748b',textTransform:'uppercase',letterSpacing:.5,marginTop:3}}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{background:'#fff',borderRadius:12,border:'1px solid #e2e8f0',overflow:'hidden',boxShadow:'0 1px 4px rgba(0,0,0,.06)'}}>
        <div style={{padding:'14px 20px',borderBottom:'1px solid #e2e8f0',display:'flex',alignItems:'center',gap:8}}>
          <span style={{fontSize:16}}>{active?.icon}</span>
          <span style={{fontWeight:700,fontSize:14,color:'#1e293b'}}>{active?.label}</span>
          <span style={{marginLeft:'auto',fontSize:12,color:'#64748b'}}>{rows?.length??0} record{rows?.length!==1?'s':''}</span>
        </div>
        {!rows?(
          <div style={{padding:40,textAlign:'center',color:'#94a3b8'}}>Loading…</div>
        ):rows.length===0?(
          <div style={{padding:40,textAlign:'center',color:'#94a3b8',fontSize:14}}>✅ No {active?.label.toLowerCase()}</div>
        ):(
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
              <thead>
                <tr>
                  <th style={thStyle}>Invoice No</th>
                  <th style={thStyle}>Party</th>
                  <th style={thStyle}>Inv Date</th>
                  <th style={thStyle}>Due Date</th>
                  <th style={thStyle}>Days</th>
                  <th style={{...thStyle,textAlign:'right'}}>Total</th>
                  <th style={{...thStyle,textAlign:'right'}}>Paid</th>
                  <th style={{...thStyle,textAlign:'right'}}>Balance</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r,i)=>{
                  const d=daysLeft(r.dueDate);
                  const ov=d!==null&&d<0;
                  const sc={paid:'#16a34a',partial:'#d97706',outstanding:'#dc2626',pending:'#ea580c'};
                  return(
                    <tr key={r._id||i} style={{borderBottom:'1px solid #f1f5f9',background:i%2?'#fafafa':'#fff'}}
                      onMouseEnter={e=>e.currentTarget.style.background='#f0f9ff'}
                      onMouseLeave={e=>e.currentTarget.style.background=i%2?'#fafafa':'#fff'}>
                      <td style={{padding:'11px 14px',fontWeight:700,color:'#4f46e5',whiteSpace:'nowrap'}}>{r.number}</td>
                      <td style={{padding:'11px 14px',fontWeight:500,maxWidth:180,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.party?.name||r.party}</td>
                      <td style={{padding:'11px 14px',color:'#64748b',whiteSpace:'nowrap'}}>{r.date?.slice(0,10)||'—'}</td>
                      <td style={{padding:'11px 14px',color:'#374151',whiteSpace:'nowrap'}}>{r.dueDate?.slice(0,10)||'—'}</td>
                      <td style={{padding:'11px 14px'}}>
                        {d!==null?(
                          <span style={{fontSize:11,fontWeight:700,padding:'3px 9px',borderRadius:20,whiteSpace:'nowrap',
                            background:ov?'#fee2e2':d<=3?'#fef3c7':'#dcfce7',
                            color:ov?'#dc2626':d<=3?'#d97706':'#16a34a'}}>
                            {ov?`${Math.abs(d)}d overdue`:d===0?'Today':`${d}d left`}
                          </span>
                        ):'—'}
                      </td>
                      <td style={{padding:'11px 14px',textAlign:'right',fontWeight:600}}>{inr(r.total)}</td>
                      <td style={{padding:'11px 14px',textAlign:'right',color:'#16a34a'}}>{inr(r.paid)}</td>
                      <td style={{padding:'11px 14px',textAlign:'right',fontWeight:700,color:active?.color}}>{inr(r.total-r.paid)}</td>
                      <td style={{padding:'11px 14px'}}>
                        <span style={{fontSize:11,fontWeight:600,padding:'3px 9px',borderRadius:20,background:(sc[r.status]||'#94a3b8')+'22',color:sc[r.status]||'#94a3b8',textTransform:'capitalize'}}>{r.status}</span>
                      </td>
                      <td style={{padding:'11px 14px'}}>
                        <button onClick={()=>setDetail(r)}
                          style={{padding:'5px 14px',borderRadius:7,border:'1px solid #4f46e5',background:'#ede9fe',color:'#4f46e5',fontSize:12,fontWeight:600,cursor:'pointer',whiteSpace:'nowrap'}}>
                          👁 View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{background:'#f8fafc',borderTop:'2px solid #e2e8f0'}}>
                  <td colSpan={5} style={{padding:'10px 14px',fontWeight:700,fontSize:12,color:'#374151'}}>TOTAL ({rows.length} invoices)</td>
                  <td style={{padding:'10px 14px',textAlign:'right',fontWeight:700}}>{inr(rows.reduce((s,r)=>s+r.total,0))}</td>
                  <td style={{padding:'10px 14px',textAlign:'right',fontWeight:700,color:'#16a34a'}}>{inr(rows.reduce((s,r)=>s+r.paid,0))}</td>
                  <td style={{padding:'10px 14px',textAlign:'right',fontWeight:800,color:active?.color}}>{inr(rows.reduce((s,r)=>s+(r.total-r.paid),0))}</td>
                  <td colSpan={2}/>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const ROUTES=[
  {k:'Dashboard',icon:'📊',path:'/dashboard',el:<Dashboard/>},
  {k:'Alerts',icon:'🔔',path:'/alerts',el:<AlertsPage/>},
  {k:'Masters',icon:'🗂️',path:'/masters',el:<Masters/>},
  {k:'Sales Entry',icon:'🖨️',path:'/sales-entry',el:<SalesEntry/>},
  {k:'Generate Invoice',icon:'🧾',path:'/generate-invoice',el:<GenerateSalesInvoice/>},
  {k:'List Sales Invoices',icon:'📋',path:'/list-sales-invoices',el:<ListSalesInvoices/>},
  {k:'Sales',icon:'🧾',path:'/sales',el:<Invoices kind="sales" key="s"/>},
  {k:'Purchase',icon:'🛒',path:'/purchase',el:<Invoices kind="purchase" key="p"/>},
  {k:'Expenses',icon:'💸',path:'/expenses',el:<Expenses/>},
  {k:'Bank & Cash',icon:'🏦',path:'/bank-cash',el:<Bank/>},
  {k:'Reports',icon:'📈',path:'/reports',el:<Reports/>},
  {k:'Vouchers',icon:'📋',path:'/vouchers',el:<Vouchers/>},
  {k:'Reimbursement',icon:'🧾',path:'/reimbursement',el:<ReimbursementBill/>},
  {k:'Admin',icon:'⚙️',path:'/admin',el:<Admin/>,adminOnly:true},
];

function TaxGroup({open,setOpen,closeSidebar}){
  const loc=window.location.pathname;
  const anyActive=TAX_ROUTES.some(r=>loc.startsWith(r.path));
  const btnRef=React.useRef(null);
  const toggle=()=>{
    setOpen(o=>{
      if(!o){
        // scroll the nav so the submenu is visible after expand
        setTimeout(()=>{
          btnRef.current?.scrollIntoView({block:'nearest',behavior:'smooth'});
        },50);
      }
      return !o;
    });
  };
  return(
    <>
      <button ref={btnRef} onClick={toggle}
        className={anyActive?'on':''}>
        <span className="nav-icon">🧾</span>
        Tax Management
        <span style={{marginLeft:'auto',fontSize:11,opacity:.7,flexShrink:0}}>{open?'▲':'▼'}</span>
      </button>
      {open&&TAX_ROUTES.map(({k,icon,path})=>(
        <NavLink key={k} to={path} className={({isActive})=>isActive?'on tax-sub':'tax-sub'}
          onClick={closeSidebar}>
          <span className="nav-icon">{icon}</span>{k}
        </NavLink>
      ))}
    </>
  );
}

export default function App(){
  const isTokenValid=()=>{
    const t=localStorage.token;
    if(!t)return false;
    try{const p=JSON.parse(atob(t.split('.')[1]));return p.exp*1000>Date.now();}catch{return false;}
  };
  const[ok,setOk]=useState(isTokenValid),[sideOpen,setSideOpen]=useState(false),[taxOpen,setTaxOpen]=useState(false);
  const navigate=useNavigate();
  if(!ok){
    return <CompanyLoginScreen done={()=>{setOk(true);navigate('/dashboard')}}/>;
  }
  const user=JSON.parse(localStorage.user||'{}');
  const allRoutes=ROUTES.filter(r=>!r.adminOnly||user.role==='admin');
  const initials=(user.name||user.email||'U').slice(0,2).toUpperCase();
  const closeSide=()=>setSideOpen(false);
  return(
    <div className="app-shell">
      <div className={`sidebar-overlay${sideOpen?' open':''}`} onClick={closeSide}/>
      <aside className={`sidebar${sideOpen?' open':''}`}>
        <div className="sidebar-logo"><span>📒</span>{user.companyName||'Accounting'}</div>
        <nav className="sidebar-nav">
          {allRoutes.slice(0,7).map(({k,icon,path})=>(
            <NavLink key={k} to={path} className={({isActive})=>isActive?'on':''} onClick={closeSide}>
              <span className="nav-icon">{icon}</span>{k}
            </NavLink>
          ))}
          <TaxGroup open={taxOpen} setOpen={setTaxOpen} closeSidebar={closeSide}/>
          {allRoutes.slice(7).map(({k,icon,path})=>(
            <NavLink key={k} to={path} className={({isActive})=>isActive?'on':''} onClick={closeSide}>
              <span className="nav-icon">{icon}</span>{k}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button onClick={()=>{localStorage.clear();setOk(false);navigate('/')}}>Sign out</button>
        </div>
      </aside>
      <div className="main-wrap">
        <div className="topbar">
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <button className="ham-btn" onClick={()=>setSideOpen(o=>!o)}>☰</button>
          </div>
          <div className="topbar-user">
            <span style={{fontSize:12,color:'#6b7280',marginRight:4}}>{user.companyName||'Pampa Logistics & Services'}</span>
            <span>{user.name||user.email}</span>
            <div className="avatar">{initials}</div>
          </div>
        </div>
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
            {allRoutes.map(r=><Route key={r.path} path={r.path} element={r.el}/>)}
            {TAX_ROUTES.map(r=><Route key={r.path} path={r.path} element={r.el}/>)}
          </Routes>
        </main>
      </div>
    </div>
  );
}
