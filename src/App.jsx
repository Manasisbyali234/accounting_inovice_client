import React,{useEffect,useState} from 'react';
import {Routes,Route,NavLink,useNavigate,Navigate} from 'react-router-dom';
import {BarChart,Bar,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts';
import {api,inr,today,useLoad,Form,Table} from './ui.jsx';
import {Charts,Vouchers,Admin,Reports,Items,printInvoice,SalesEntry,GenerateSalesInvoice,ListSalesInvoices} from './extra.jsx';
import {ReimbursementBill} from './reimbursement.jsx';
import {GstReceived,GstPayable,TdsCollection,TdsDeduction,CompanyTaxConfig} from './tax.jsx';

const COMPANIES=['Blue Cross Laboratories Pvt Ltd','MAY Logistics','MY Pharma','Yashika Associates','Zenex Animal Health India Pvt Ltd','Zydus Healthcare Limited','Zydus Lifesciences Limited'];

const EXPENSE_HEADS=['Advertisement Expenses','Association Fees','Bank Charges','Bonus Account','Commission','Computer Services Charges','Computer Stationery','Consultation Fees','Conveyance Expenses','Courier & Postage Charges','Depreciation','Diesel for Generator','Donation','Electricity Charges','ESIC Account','Freight Charges','General & Office Expenses','Generator Maintenance','Housekeeping Charges','Insurance','Interest Paid to Bank','Labour Charges/Fees','License & Renewal Fees','Man Power Supply By Contract','Office Expenses','Packing Boxes','Pest Control Charges','Printing & Stationery','Professional Tax','Remuneration to Partners','Rent Account','Repairs & Maintenance','Salary Account','Sales Promotion','Service Charges','Shortage of Goods','Staff Welfare Expenses','Sticker Gumming Charges','Telephone Charges','Travelling Expenses','Vehicle Maintainance','Watch and Ward','Other'];

function CompanyExpenses({value,onChange}){
  const[sel,setSel]=useState([]),[other,setOther]=useState('');
  const toggle=h=>{const n=sel.includes(h)?sel.filter(x=>x!==h):[...sel,h];setSel(n);onChange(n.map(x=>x==='Other'&&other?other:x).filter(Boolean));};
  return(
    <div style={{border:'1px solid #d1d5db',borderRadius:6,padding:'8px 10px',marginBottom:6}}>
      <div style={{fontSize:12,color:'#6b7280',marginBottom:6}}>Company Expenses (select all that apply)</div>
      <div style={{display:'flex',flexWrap:'wrap',gap:'4px 10px',maxHeight:160,overflowY:'auto'}}>
        {EXPENSE_HEADS.map(h=>(
          <label key={h} style={{display:'flex',alignItems:'center',gap:4,fontSize:13,cursor:'pointer',minWidth:200}}>
            <input type="checkbox" checked={sel.includes(h)} onChange={()=>toggle(h)}/>{h}
          </label>
        ))}
      </div>
      {sel.includes('Other')&&<input style={{marginTop:6,width:'100%'}} placeholder="Describe other expense…" value={other}
        onChange={e=>{setOther(e.target.value);onChange(sel.map(x=>x==='Other'?e.target.value:x).filter(Boolean))}}/> }
    </div>
  );
}

const rm=(path,R)=>async()=>{if(!confirm('Delete?'))return;try{await api(path,'DELETE');R()}catch(e){alert(e.message)}};

function Login({done}){
  const[v,setV]=useState({email:'',password:''}),[err,setErr]=useState(''),[loading,setLoading]=useState(false);
  const submit=async e=>{
    e.preventDefault();setErr('');setLoading(true);
    try{const d=await api('/login','POST',v);localStorage.token=d.token;localStorage.user=JSON.stringify(d.user);done();}
    catch(e){setErr(e.message||'Invalid credentials');}
    finally{setLoading(false);}
  };
  return(
    <div className="login-wrap">
      <div className="login-panel">
        <div className="login-brand">
          <div className="login-brand-icon">📒</div>
          <div className="login-brand-name">AccountPro</div>
          <p className="login-brand-tagline">Complete financial management for modern businesses</p>
          <ul className="login-features">
            <li>✓  Double-entry accounting engine</li>
            <li>✓  GST-ready invoicing &amp; purchases</li>
            <li>✓  Real-time P&amp;L and balance sheet</li>
            <li>✓  Bank reconciliation &amp; cash flow</li>
          </ul>
        </div>
        <div className="login-form-side">
          <div className="login-box">
            <div className="login-logo-sm">📒</div>
            <h2>Welcome back</h2>
            <p className="login-sub">Sign in to your accounting dashboard</p>
            {err&&<div className="login-err">⚠️ {err}</div>}
            <form onSubmit={submit}>
              <div className="login-field">
                <label>Email address</label>
                <input type="email" placeholder="you@company.com" value={v.email} required
                  onChange={e=>setV({...v,email:e.target.value})}/>
              </div>
              <div className="login-field">
                <label>Password</label>
                <input type="password" placeholder="Enter your password" value={v.password} required
                  onChange={e=>setV({...v,password:e.target.value})}/>
              </div>
              <button className="p" disabled={loading}>{loading?'Signing in…':'Sign in'}</button>
            </form>
            <div className="login-hint">🔑 admin@demo.com &nbsp;/&nbsp; admin123</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({label,value,warn}){
  return(
    <div className={`card${warn?' warn':''}`}>
      <div className="card-label">{label}</div>
      <b>{typeof value==='number'?inr(value):value}</b>
    </div>
  );
}

function Dashboard(){
  const[d,setD]=useState(null),[err,setErr]=useState('');
  useEffect(()=>{api('/dashboard').then(setD).catch(e=>setErr(e.message))},[]);
  if(err)return <p className="err">Dashboard error: {err}</p>;
  if(!d)return <p>Loading…</p>;
  const mm=Array.from({length:12},(_,i)=>({m:i+1,Sales:0,Purchases:0}));
  d.monthly?.forEach(x=>{if(x._id.g==='sales')mm[x._id.m-1].Sales=x.v;if(x._id.g==='purchase')mm[x._id.m-1].Purchases=-x.v});
  const al=d.alerts||{};
  return(
    <>
      <div className="cards">
        <StatCard label="Total Sales" value={d.totalSales}/>
        <StatCard label="Total Purchases" value={d.totalPurchases}/>
        <StatCard label="Receivables" value={d.receivables}/>
        <StatCard label="Payables" value={d.payables}/>
        <StatCard label="Bank Balance" value={d.bank}/>
        <StatCard label="Cash Balance" value={d.cash}/>
      </div>
      <div className="cards">
        <StatCard label="Income" value={d.income}/>
        <StatCard label="Expenses & Purchases" value={d.expenses}/>
        <StatCard label="Net Profit" value={d.netProfit}/>
        <StatCard label="Overdue customer payments" value={al.overdueCustomers??0} warn/>
        <StatCard label="Payments due soon" value={al.dueSoon??0} warn/>
        <StatCard label="Pending supplier payments" value={al.pendingSuppliers??0} warn/>
      </div>
      <div className="card" style={{height:300,marginBottom:14}}>
        <div className="card-label">Monthly Sales vs Purchases</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={mm}><XAxis dataKey="m"/><YAxis/><Tooltip/><Legend/><Bar dataKey="Sales" fill="#4f46e5"/><Bar dataKey="Purchases" fill="#f97316"/></BarChart>
        </ResponsiveContainer>
      </div>
      <Charts/>
    </>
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
 gstin:'',pan:'',gstRegType:'unregistered',gstRegDate:'',gstState:'',taxpayerType:'',tdsApplicable:false,tdsSection:'',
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

function PartyRow({p,onEdit,onDelete}){
 const addr=p.address?.city?[p.address.city,p.address.state].filter(Boolean).join(', '):p.address?.full||'';
 return(
  <tr>
   <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:p.type==='customer'?'#dbeafe':'#fef3c7',color:p.type==='customer'?'#1d4ed8':'#92400e'}}>{p.type}</span></td>
   <td><div style={{fontWeight:600,fontSize:13}}>{p.name}</div>{p.businessType&&<div style={{fontSize:11,color:'#6b7280'}}>{p.businessType}</div>}</td>
   <td>{p.mobile||'—'}</td>
   <td>{p.gstin||'—'}</td>
   <td>{p.pan||'—'}</td>
   <td style={{fontSize:12}}>{addr||'—'}</td>
   <td><span style={{fontSize:11,padding:'2px 7px',borderRadius:10,background:p.status==='active'?'#dcfce7':'#fee2e2',color:p.status==='active'?'#166534':'#991b1b'}}>{p.status||'active'}</span></td>
   <td>
    <button onClick={onEdit} style={{marginRight:4}}>Edit</button>
    <button onClick={onDelete}>Delete</button>
   </td>
  </tr>
 );
}

function MParties(){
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
  // normalise nested objects that may come as strings from old records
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
    <button className="p" onClick={()=>setMode('add')}>+ Add New</button>
    <input style={{flex:1,minWidth:180,padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13}} placeholder="Search by name, mobile, GSTIN, PAN…" value={search} onChange={e=>setSearch(e.target.value)}/>
    <select style={{padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,background:'#fff'}} value={filter} onChange={e=>setFilter(e.target.value)}>
     <option value="">All types</option><option value="customer">Customers</option><option value="supplier">Suppliers</option>
    </select>
   </div>
   <div className="table-wrap">
    <table><thead><tr><th>Type</th><th>Name</th><th>Mobile</th><th>GSTIN</th><th>PAN</th><th>City/State</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>{all.map(p=><PartyRow key={p._id} p={p} onEdit={()=>startEdit(p)} onDelete={rm('/parties/'+p._id,R)}/>)}</tbody>
    </table>
   </div>
  </>
 );
}

function MAccounts(){
  const[n,setN]=useState(0),R=()=>setN(n+1),acc=useLoad('/accounts',n);
  return(
    <>
      <Form onSubmit={async v=>{await api('/accounts','POST',v);R()}} fields={[
        {name:'group',label:'Kind',options:['bank','expense']},{name:'name',label:'Name'},
        {name:'accountNo',label:'A/c no',req:false},{name:'ifsc',label:'IFSC',req:false},
        {name:'openingBalance',label:'Opening balance',type:'number',req:false}]}/>
      <Table rows={acc.filter?.(a=>['bank','cash','expense'].includes(a.group))} cols={['name','group','accountNo','ifsc']}
        actions={a=><button onClick={rm('/accounts/'+a._id,R)}>Delete</button>}/>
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

function ContactMaster(){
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
    <button className="p" onClick={startAdd}>+ Add Contact</button>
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
       <button onClick={()=>startEdit(c)} style={{marginRight:4}}>Edit</button>
       <button onClick={rm('/contacts/'+c._id,R)}>Delete</button>
      </td>
     </tr>
    ))}</tbody>
    </table>
   </div>
  </>
 );
}

function Masters(){
  const[sub,setSub]=useState('parties');
  const tabs=[['parties','Customer / Supplier'],['accounts','Bank / Expense Head'],['items','Product / Service'],['contacts','Contact Master']];
  return(
    <>
      <div className="sub-tabs">{tabs.map(([k,l])=><button key={k} className={sub===k?'on':''} onClick={()=>setSub(k)}>{l}</button>)}</div>
      {sub==='parties'&&<MParties/>}
      {sub==='accounts'&&<MAccounts/>}
      {sub==='items'&&<Items/>}
      {sub==='contacts'&&<ContactMaster/>}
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
  const parties=useLoad('/parties?type='+(sales?'customer':'supplier'),n),
        inv=useLoad('/invoices?kind='+kind,n),
        banks=[...useLoad('/accounts?group=bank',n),...useLoad('/accounts?group=cash',n)];
  const[compExp,setCompExp]=useState([]),[manualParty,setManualParty]=useState(false),[manualVal,setManualVal]=useState('');
  const[payInv,setPayInv]=useState(null);
  const pay=i=>setPayInv(i);
  const sign=async i=>{try{await api(`/invoices/${i._id}/sign`,'POST');R()}catch(e){alert(e.message)}};
  const del=async i=>{if(confirm('Delete invoice?'))try{await api('/invoices/'+i._id,'DELETE');R()}catch(e){alert(e.message)}};
  const refund=async i=>{const amount=prompt('Refund amount');if(!amount)return;try{await api(`/invoices/${i._id}/refund`,'POST',{amount,account:banks[0]._id,date:today()});R()}catch(e){alert(e.message)}};
  const statusBadge=s=>{const m={paid:'badge-paid',partial:'badge-partial',unpaid:'badge-unpaid',pending:'badge-pending'};return <span className={`badge ${m[s]||'badge-pending'}`}>{s}</span>};
  return(
    <>
      {payInv&&<PayModal inv={payInv} banks={banks} sales={sales} onClose={()=>setPayInv(null)} onDone={()=>{setPayInv(null);R();}}/>}
      {!sales&&<div style={{display:'flex',alignItems:'center',gap:10,marginBottom:10}}>
        <span style={{fontSize:13,color:'var(--muted)',fontWeight:500}}>Supplier:</span>
        <div style={{display:'flex',background:'#f1f5f9',borderRadius:8,padding:3,gap:2}}>
          <button type="button" onClick={()=>{setManualParty(false);setManualVal('');}} style={{padding:'5px 14px',borderRadius:6,fontSize:12.5,fontWeight:600,border:'none',background:!manualParty?'#fff':'transparent',color:!manualParty?'var(--primary)':'var(--muted)',boxShadow:!manualParty?'0 1px 4px rgba(0,0,0,.1)':'none',transition:'all .15s'}}>Select from list</button>
          <button type="button" onClick={()=>{setManualParty(true);setManualVal('');}} style={{padding:'5px 14px',borderRadius:6,fontSize:12.5,fontWeight:600,border:'none',background:manualParty?'#fff':'transparent',color:manualParty?'var(--primary)':'var(--muted)',boxShadow:manualParty?'0 1px 4px rgba(0,0,0,.1)':'none',transition:'all .15s'}}>Enter manually</button>
        </div>
        {manualParty&&<input style={{flex:1,minWidth:180}} placeholder="Type supplier name…" value={manualVal} onChange={e=>setManualVal(e.target.value)}/>}
      </div>}
      <Form label="Save invoice" onSubmit={async v=>{
        if(!sales&&manualParty){
          if(!manualVal.trim())throw new Error('Enter supplier name');
          let p=parties?.find(x=>x.name.toLowerCase()===manualVal.trim().toLowerCase());
          if(!p)p=await api('/parties','POST',{type:'supplier',name:manualVal.trim()});
          v.party=p._id;
        }
        if(v.qty&&v.rate){v.amount=v.qty*v.rate;if(!v.tax)v.tax=v.amount*(+v.gstRate||0)/100}
        if(!v.amount)throw new Error('Enter amount or qty & rate');
        const f=new FormData();Object.entries({...v,kind}).forEach(([k,x])=>f.append(k,x));
        f.append('companyExpenses',JSON.stringify(compExp));
        await api('/invoices','POST',f,true);setCompExp([]);setManualVal('');R()}}
        fields={[
          ...(!sales&&manualParty?[]:[{name:'party',label:sales?'Customer':'Supplier',options:parties.map?.(p=>({value:p._id,label:p.name}))||[]}]),
          ...(sales?[{name:'salesType',label:'Sales type',options:['product','service','reimbursement']}]:[]),
          {name:'number',label:'Invoice no'},{name:'date',label:'Date',type:'date'},
          {name:'dueDate',label:'Due date',type:'date',req:false},
          {name:'qty',label:'Qty',type:'number',req:false},{name:'rate',label:'Rate',type:'number',req:false},
          {name:'gstRate',label:'GST %',type:'number',req:false},{name:'amount',label:'Amount (or qty×rate)',type:'number',req:false},
          {name:'tax',label:'GST amount',type:'number',req:false},
          {name:'reminderDays',label:'Reminder days (15)',type:'number',req:false},
          {name:'description',label:'Description',req:false},{name:'file',label:'Invoice PDF/image',type:'file'}]}>
        <CompanyExpenses value={compExp} onChange={setCompExp}/>
      </Form>
      <div className="table-wrap">
        <table><thead><tr><th>No</th><th>Party</th><th>Date</th><th>Total</th><th>Paid</th><th>Status</th><th>File</th><th>Actions</th></tr></thead>
        <tbody>{inv.map?.(i=><tr key={i._id}>
          <td>{i.number}</td><td>{i.party?.name}</td><td>{i.date?.slice(0,10)}</td>
          <td>{inr(i.total)}</td><td>{inr(i.paid)}</td><td>{statusBadge(i.status)}</td>
          <td>{i.file&&<a href={i.file} target="_blank">view</a>}</td>
          <td>
            <button onClick={()=>pay(i)}>{sales?'Receive':'Pay'}</button>
            {sales&&i.paid>0&&<button onClick={()=>refund(i)}>Refund</button>}
            <button onClick={()=>sign(i)}>{i.signedBy?'Re-sign':'Sign'}</button>
            <button onClick={()=>printInvoice(i._id)}>Print</button>
            <button onClick={()=>del(i)}>Del</button>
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
const ROUTES=[
  {k:'Dashboard',icon:'📊',path:'/dashboard',el:<Dashboard/>},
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
  const[ok,setOk]=useState(!!localStorage.token),[sideOpen,setSideOpen]=useState(false),[taxOpen,setTaxOpen]=useState(false);
  const navigate=useNavigate();
  if(!ok)return <Login done={()=>{setOk(true);navigate('/dashboard')}}/>;
  const user=JSON.parse(localStorage.user||'{}');
  const allRoutes=ROUTES.filter(r=>!r.adminOnly||user.role==='admin');
  const initials=(user.name||user.email||'U').slice(0,2).toUpperCase();
  const closeSide=()=>setSideOpen(false);
  return(
    <div className="app-shell">
      <div className={`sidebar-overlay${sideOpen?' open':''}`} onClick={closeSide}/>
      <aside className={`sidebar${sideOpen?' open':''}`}>
        <div className="sidebar-logo"><span>📒</span>Accounting</div>
        <nav className="sidebar-nav">
          {allRoutes.slice(0,6).map(({k,icon,path})=>(
            <NavLink key={k} to={path} className={({isActive})=>isActive?'on':''} onClick={closeSide}>
              <span className="nav-icon">{icon}</span>{k}
            </NavLink>
          ))}
          <TaxGroup open={taxOpen} setOpen={setTaxOpen} closeSidebar={closeSide}/>
          {allRoutes.slice(6).map(({k,icon,path})=>(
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
