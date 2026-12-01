import React,{useEffect,useState} from 'react';
import {Routes,Route,NavLink,useNavigate,Navigate} from 'react-router-dom';
import {BarChart,Bar,XAxis,YAxis,Tooltip,Legend,ResponsiveContainer} from 'recharts';
import {api,inr,today,useLoad,Form,Table} from './ui.jsx';
import {Charts,Vouchers,Admin,Reports,Items,printInvoice,SalesEntry} from './extra.jsx';
import {ReimbursementBill} from './reimbursement.jsx';

const COMPANIES=['Aarohi Pest Control','ATC Logistics','Automotive Manufacturers Pvt Ltd','Axis Elevator','Bharti Airtel Ltd','Bill Net Systems','Bliss Innovative Solutions','Blue Cross Laboratories Pvt Ltd','CII Karnataka State Office','Classic Fire Systems','Delhivery Limited','Duro Elevators and Escalators','Global Media','GRL Logistics','Infoland Technologies','Interglobe Aviation Limited Local','JKay Enterprises','Make My Trip (India) Pvt Ltd','MAY Logistics','Medigo Logistics','Microweb Computers','MY Pharma','MY Pharma (HL)','Nataraj Book Mfrs.','Navali Car Accessories','Navaneet Systems','NMD Housekeeping Services','Pampa Services','Premier Agro Electricals','Ratnatraya Marketing Company','Rent to Shri B.C. Athani','Rent to Shri Mohan M Mudkavi','Rent to Shri V S Yavagal HUF','Saanvi Industries','Sagar Pest Control Services','Sai Suchith Pest Control','Shree Lakshmi Security Agency','Shri Sai Roadlines','Siva Total Packaging Solutions','Sudarshan G H & Associates','Swastik Printers','The Professional Couriers','Vaibhav HR Solutions Hub','Vaibhav Solutions Hub','Varsha Autohause','Vega Transport India Pvt Ltd','VRL Logistics Limited','V S Yavagal (Firm)','Yashika Associates','Zenex Animal Health India Pvt Ltd','Zydus Healthcare Limited','Zydus Lifesciences Limited'];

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

function MParties(){
  const[n,setN]=useState(0),R=()=>setN(n+1),cust=useLoad('/parties',n);
  return(
    <>
      <Form onSubmit={async v=>{await api('/parties','POST',v);R()}} fields={[
        {name:'type',label:'Type',options:['customer','supplier']},{name:'name',label:'Name',options:['',...COMPANIES]},
        {name:'mobile',label:'Mobile',req:false},{name:'email',label:'Email',req:false},
        {name:'gstin',label:'GSTIN',req:false},{name:'address',label:'Address',req:false},
        {name:'openingBalance',label:'Opening balance',type:'number',req:false}]}/>
      <Table rows={cust} cols={['type','name','mobile','gstin','openingBalance']}
        actions={p=><>
          <button onClick={async()=>{const name=prompt('Name',p.name),mobile=prompt('Mobile',p.mobile||'');if(name){await api('/parties/'+p._id,'PUT',{name,mobile});R()}}}>Edit</button>
          <button onClick={rm('/parties/'+p._id,R)}>Delete</button>
        </>}/>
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

function Masters(){
  const[sub,setSub]=useState('parties');
  const tabs=[['parties','Customer / Supplier'],['accounts','Bank / Expense Head'],['items','Product / Service']];
  return(
    <>
      <div className="sub-tabs">{tabs.map(([k,l])=><button key={k} className={sub===k?'on':''} onClick={()=>setSub(k)}>{l}</button>)}</div>
      {sub==='parties'&&<MParties/>}
      {sub==='accounts'&&<MAccounts/>}
      {sub==='items'&&<Items/>}
    </>
  );
}

function Invoices({kind}){
  const[n,setN]=useState(0),R=()=>setN(n+1);const sales=kind==='sales';
  const parties=useLoad('/parties?type='+(sales?'customer':'supplier'),n),
        inv=useLoad('/invoices?kind='+kind,n),
        banks=[...useLoad('/accounts?group=bank',n),...useLoad('/accounts?group=cash',n)];
  const[compExp,setCompExp]=useState([]);
  const pay=async i=>{
    const account=prompt('Account:\n'+banks.map((b,k)=>k+' '+b.name).join('\n'));if(account==null)return;
    const amount=prompt('Amount (balance '+(i.total-i.paid)+')');
    const deduction=sales?prompt('Deduction / TDS (0)','0'):0;
    try{await api(`/invoices/${i._id}/payment`,'POST',{account:banks[+account]._id,amount,deduction,date:today()});R()}catch(e){alert(e.message)}
  };
  const sign=async i=>{try{await api(`/invoices/${i._id}/sign`,'POST');R()}catch(e){alert(e.message)}};
  const del=async i=>{if(confirm('Delete invoice?'))try{await api('/invoices/'+i._id,'DELETE');R()}catch(e){alert(e.message)}};
  const refund=async i=>{const amount=prompt('Refund amount');if(!amount)return;try{await api(`/invoices/${i._id}/refund`,'POST',{amount,account:banks[0]._id,date:today()});R()}catch(e){alert(e.message)}};
  const statusBadge=s=>{const m={paid:'badge-paid',partial:'badge-partial',unpaid:'badge-unpaid',pending:'badge-pending'};return <span className={`badge ${m[s]||'badge-pending'}`}>{s}</span>};
  return(
    <>
      <Form label="Save invoice" onSubmit={async v=>{
        if(v.qty&&v.rate){v.amount=v.qty*v.rate;if(!v.tax)v.tax=v.amount*(+v.gstRate||0)/100}
        if(!v.amount)throw new Error('Enter amount or qty & rate');
        const f=new FormData();Object.entries({...v,kind}).forEach(([k,x])=>f.append(k,x));
        f.append('companyExpenses',JSON.stringify(compExp));
        await api('/invoices','POST',f,true);setCompExp([]);R()}}
        fields={[
          {name:'party',label:sales?'Customer':'Supplier',options:parties.map?.(p=>({value:p._id,label:p.name}))||[]},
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

const ROUTES=[
  {k:'Dashboard',icon:'📊',path:'/dashboard',el:<Dashboard/>},
  {k:'Masters',icon:'🗂️',path:'/masters',el:<Masters/>},
  {k:'Sales Entry',icon:'🖨️',path:'/sales-entry',el:<SalesEntry/>},
  {k:'Sales',icon:'🧾',path:'/sales',el:<Invoices kind="sales" key="s"/>},
  {k:'Purchase',icon:'🛒',path:'/purchase',el:<Invoices kind="purchase" key="p"/>},
  {k:'Expenses',icon:'💸',path:'/expenses',el:<Expenses/>},
  {k:'Bank & Cash',icon:'🏦',path:'/bank-cash',el:<Bank/>},
  {k:'Reports',icon:'📈',path:'/reports',el:<Reports/>},
  {k:'Vouchers',icon:'📋',path:'/vouchers',el:<Vouchers/>},
  {k:'Reimbursement',icon:'🧾',path:'/reimbursement',el:<ReimbursementBill/>},
  {k:'Admin',icon:'⚙️',path:'/admin',el:<Admin/>,adminOnly:true},
];

export default function App(){
  const[ok,setOk]=useState(!!localStorage.token),[sideOpen,setSideOpen]=useState(false);
  const navigate=useNavigate();
  if(!ok)return <Login done={()=>{setOk(true);navigate('/dashboard')}}/>;
  const user=JSON.parse(localStorage.user||'{}');
  const allRoutes=ROUTES.filter(r=>!r.adminOnly||user.role==='admin');
  const initials=(user.name||user.email||'U').slice(0,2).toUpperCase();
  return(
    <div className="app-shell">
      <div className={`sidebar-overlay${sideOpen?' open':''}`} onClick={()=>setSideOpen(false)}/>
      <aside className={`sidebar${sideOpen?' open':''}`}>
        <div className="sidebar-logo"><span>📒</span>Accounting</div>
        <nav className="sidebar-nav">
          {allRoutes.map(({k,icon,path})=>(
            <NavLink key={k} to={path} className={({isActive})=>isActive?'on':''} onClick={()=>setSideOpen(false)}>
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
          </Routes>
        </main>
      </div>
    </div>
  );
}
