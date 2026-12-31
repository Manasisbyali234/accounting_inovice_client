import React,{useEffect,useRef} from 'react';
import './landing.css';

const CO_LIST=[
  {slug:'pampa',name:'Pampa Logistics & Services',cat:'LOGISTICS & SUPPLY CHAIN',
   desc:'Manage transportation operations, logistics expenses, customer billing, vendor payments and financial reporting through a centralized accounting workspace.',
   features:['Sales & Purchase Management','GST & TDS Accounting','Expense Tracking','Financial Reports'],
   grad:'linear-gradient(135deg,#292477 0%,#5146D8 100%)',catColor:'#a5b4fc',dotColor:'#7568EB',
   btnGrad:'linear-gradient(135deg,#5146D8,#7568EB)',btnColor:'#fff',
   email:'admin@demo.com'},
  {slug:'may',name:'MAY Logistics',cat:'FREIGHT & DISTRIBUTION',
   desc:'Streamline freight operations, distribution accounting, purchase management, billing and financial tracking through a dedicated business workspace.',
   features:['Freight & Billing Management','Vendor & Customer Accounts','Tax Management','Financial Analytics'],
   grad:'linear-gradient(135deg,#1e3a5f 0%,#2563eb 100%)',catColor:'#93c5fd',dotColor:'#3b82f6',
   btnGrad:'linear-gradient(135deg,#1d4ed8,#3b82f6)',btnColor:'#fff',
   email:'mayadmin@demo.com'},
  {slug:'mypharma',name:'MY Pharma',cat:'PHARMACEUTICAL DISTRIBUTION',
   desc:'Manage pharmaceutical distribution, sales transactions, purchase records, business expenses, taxation and financial performance in one place.',
   features:['Sales & Purchase Tracking','Customer & Supplier Management','GST & TDS Management','Financial Statements'],
   grad:'linear-gradient(135deg,#4a1d96 0%,#7c3aed 100%)',catColor:'#c4b5fd',dotColor:'#8b5cf6',
   btnGrad:'linear-gradient(135deg,#6d28d9,#8b5cf6)',btnColor:'#fff',
   email:'pharmaadmin@demo.com'},
];

const FEATURES=[
  {icon:'📒',title:'Accounting Management',desc:'Double-entry accounting engine with real-time ledger updates.',bg:'#ede9fe',ic:'#5146D8'},
  {icon:'🧾',title:'Sales & Invoicing',desc:'GST-ready invoices with digital signature and PDF generation.',bg:'#dbeafe',ic:'#2563eb'},
  {icon:'🛒',title:'Purchase Management',desc:'Track vendor bills, payments and purchase history.',bg:'#fef3c7',ic:'#d97706'},
  {icon:'🏷️',title:'GST & TDS Management',desc:'Automated GST collection, payable and TDS deduction tracking.',bg:'#dcfce7',ic:'#16a34a'},
  {icon:'🏦',title:'Banking & Cash',desc:'Bank reconciliation, transfers and cash book management.',bg:'#e0f2fe',ic:'#0891b2'},
  {icon:'💸',title:'Expense Tracking',desc:'Categorized expense heads with voucher posting.',bg:'#fce7f3',ic:'#db2777'},
  {icon:'🔄',title:'Reimbursement',desc:'Reimbursement bills with itemized GST and approval workflow.',bg:'#f0fdf4',ic:'#15803d'},
  {icon:'📈',title:'Financial Reports',desc:'P&L, Balance Sheet, Trial Balance, Cash Flow and more.',bg:'#fdf4ff',ic:'#9333ea'},
];

const BAR_DATA=[
  {h:45,c:'#7568EB'},{h:62,c:'#7568EB'},{h:38,c:'#7568EB'},{h:75,c:'#7568EB'},
  {h:55,c:'#7568EB'},{h:88,c:'#DCD9FF'},{h:70,c:'#7568EB'},{h:95,c:'#DCD9FF'},
  {h:60,c:'#7568EB'},{h:80,c:'#7568EB'},{h:50,c:'#7568EB'},{h:72,c:'#7568EB'},
];

function LogisticsIllus(){
  return(
    <svg viewBox="0 0 340 200" fill="none" xmlns="http://www.w3.org/2000/svg" style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:.18}}>
      <rect x="20" y="80" width="180" height="90" rx="8" fill="white"/>
      <rect x="200" y="100" width="80" height="70" rx="6" fill="white"/>
      <circle cx="60" cy="175" r="16" fill="white"/>
      <circle cx="160" cy="175" r="16" fill="white"/>
      <circle cx="250" cy="175" r="14" fill="white"/>
      <rect x="30" y="90" width="80" height="8" rx="4" fill="rgba(255,255,255,.5)"/>
      <rect x="30" y="106" width="60" height="6" rx="3" fill="rgba(255,255,255,.4)"/>
      <rect x="30" y="120" width="70" height="6" rx="3" fill="rgba(255,255,255,.4)"/>
      <path d="M200 130 L280 130" stroke="white" strokeWidth="3" strokeDasharray="8 4"/>
      <polygon points="290,130 280,124 280,136" fill="white"/>
    </svg>
  );
}

function WarehouseIllus(){
  return(
    <svg viewBox="0 0 340 200" fill="none" xmlns="http://www.w3.org/2000/svg" style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:.18}}>
      <polygon points="170,20 20,80 320,80" fill="white"/>
      <rect x="20" y="80" width="300" height="100" fill="white"/>
      <rect x="60" y="110" width="50" height="70" fill="rgba(0,0,0,.2)"/>
      <rect x="140" y="110" width="50" height="70" fill="rgba(0,0,0,.2)"/>
      <rect x="220" y="110" width="50" height="70" fill="rgba(0,0,0,.2)"/>
      <rect x="70" y="90" width="30" height="15" rx="2" fill="rgba(0,0,0,.15)"/>
      <rect x="150" y="90" width="30" height="15" rx="2" fill="rgba(0,0,0,.15)"/>
    </svg>
  );
}

function PharmaIllus(){
  return(
    <svg viewBox="0 0 340 200" fill="none" xmlns="http://www.w3.org/2000/svg" style={{position:'absolute',inset:0,width:'100%',height:'100%',opacity:.18}}>
      <ellipse cx="100" cy="100" rx="55" ry="30" fill="white" transform="rotate(-30 100 100)"/>
      <ellipse cx="100" cy="100" rx="55" ry="30" fill="rgba(0,0,0,.15)" transform="rotate(-30 100 100)" clipPath="url(#half)"/>
      <ellipse cx="220" cy="80" rx="40" ry="22" fill="white" transform="rotate(20 220 80)"/>
      <rect x="190" y="130" width="60" height="50" rx="8" fill="white"/>
      <rect x="200" y="140" width="40" height="6" rx="3" fill="rgba(0,0,0,.2)"/>
      <rect x="200" y="152" width="30" height="6" rx="3" fill="rgba(0,0,0,.2)"/>
      <rect x="200" y="164" width="35" height="6" rx="3" fill="rgba(0,0,0,.2)"/>
      <line x1="215" y1="130" x2="215" y2="180" stroke="rgba(0,0,0,.2)" strokeWidth="2"/>
    </svg>
  );
}

function HeroIllus(){
  return(
    <svg viewBox="0 0 520 420" fill="none" xmlns="http://www.w3.org/2000/svg" className="lp-hero-illus">
      {/* Laptop */}
      <rect x="80" y="120" width="300" height="200" rx="12" fill="rgba(255,255,255,.12)" stroke="rgba(220,217,255,.4)" strokeWidth="1.5"/>
      <rect x="92" y="132" width="276" height="176" rx="6" fill="rgba(41,36,119,.6)"/>
      {/* Screen content */}
      <rect x="104" y="144" width="120" height="14" rx="4" fill="rgba(255,255,255,.15)"/>
      <rect x="104" y="164" width="252" height="8" rx="4" fill="rgba(117,104,235,.5)"/>
      <rect x="104" y="178" width="200" height="8" rx="4" fill="rgba(117,104,235,.35)"/>
      <rect x="104" y="192" width="220" height="8" rx="4" fill="rgba(117,104,235,.35)"/>
      {/* Mini chart bars */}
      <rect x="104" y="230" width="18" height="40" rx="3" fill="#7568EB"/>
      <rect x="128" y="218" width="18" height="52" rx="3" fill="#5146D8"/>
      <rect x="152" y="240" width="18" height="30" rx="3" fill="#7568EB"/>
      <rect x="176" y="210" width="18" height="60" rx="3" fill="#DCD9FF"/>
      <rect x="200" y="225" width="18" height="45" rx="3" fill="#7568EB"/>
      <rect x="224" y="215" width="18" height="55" rx="3" fill="#5146D8"/>
      {/* Laptop base */}
      <rect x="60" y="320" width="340" height="14" rx="7" fill="rgba(255,255,255,.1)" stroke="rgba(220,217,255,.3)" strokeWidth="1"/>
      {/* Floating card 1 */}
      <rect x="340" y="100" width="130" height="80" rx="12" fill="rgba(255,255,255,.1)" stroke="rgba(220,217,255,.3)" strokeWidth="1" style={{animation:'float 4s ease-in-out infinite'}}/>
      <rect x="354" y="116" width="60" height="8" rx="4" fill="rgba(220,217,255,.6)"/>
      <rect x="354" y="130" width="90" height="14" rx="4" fill="rgba(255,255,255,.8)"/>
      <rect x="354" y="150" width="50" height="8" rx="4" fill="rgba(117,104,235,.6)"/>
      {/* Floating card 2 */}
      <rect x="20" y="180" width="110" height="70" rx="12" fill="rgba(255,255,255,.1)" stroke="rgba(220,217,255,.3)" strokeWidth="1"/>
      <rect x="34" y="196" width="50" height="7" rx="3" fill="rgba(220,217,255,.6)"/>
      <rect x="34" y="209" width="76" height="12" rx="4" fill="rgba(255,255,255,.8)"/>
      <rect x="34" y="227" width="40" height="7" rx="3" fill="rgba(117,104,235,.6)"/>
      {/* Floating invoice */}
      <rect x="360" y="220" width="100" height="120" rx="10" fill="rgba(255,255,255,.08)" stroke="rgba(220,217,255,.25)" strokeWidth="1"/>
      <rect x="372" y="234" width="76" height="6" rx="3" fill="rgba(220,217,255,.5)"/>
      <rect x="372" y="246" width="60" height="5" rx="2" fill="rgba(220,217,255,.35)"/>
      <rect x="372" y="258" width="68" height="5" rx="2" fill="rgba(220,217,255,.35)"/>
      <rect x="372" y="270" width="50" height="5" rx="2" fill="rgba(220,217,255,.35)"/>
      <rect x="372" y="290" width="76" height="10" rx="4" fill="rgba(117,104,235,.5)"/>
      {/* Growth arrow */}
      <polyline points="30,360 80,320 130,340 180,290 230,300 280,260" stroke="#DCD9FF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      <circle cx="280" cy="260" r="5" fill="#DCD9FF"/>
    </svg>
  );
}

function useReveal(){
  const ref=useRef(null);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting){el.classList.add('visible');obs.disconnect();}},{threshold:.15});
    obs.observe(el);return()=>obs.disconnect();
  },[]);
  return ref;
}

export default function LandingPage({onSelect}){
  const r1=useReveal(),r2=useReveal(),r3=useReveal(),r4=useReveal(),r5=useReveal();

  const scrollTo=id=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'});

  return(
    <div className="lp-root">
      {/* NAV */}
      <nav className="lp-nav">
        <div className="lp-nav-brand">
          <div className="lp-nav-brand-icon">📒</div>
          AccountPro
        </div>
        <div className="lp-nav-links">
          <a href="#features" onClick={e=>{e.preventDefault();scrollTo('features')}}>Features</a>
          <a href="#companies" onClick={e=>{e.preventDefault();scrollTo('companies')}}>Companies</a>
          <a href="#dashboard" onClick={e=>{e.preventDefault();scrollTo('dashboard')}}>Dashboard</a>
          <a href="#security" onClick={e=>{e.preventDefault();scrollTo('security')}}>Security</a>
        </div>
        <button className="lp-nav-cta" onClick={()=>scrollTo('companies')}>Select Company →</button>
      </nav>

      {/* HERO */}
      <section className="lp-hero">
        <div className="lp-hero-inner">
          <div className="lp-hero-left">
            <div className="lp-hero-badges">
              <span className="lp-hero-badge">🔒 Secure Business Access</span>
              <span className="lp-hero-badge">📊 Smart Financial Management</span>
              <span className="lp-hero-badge">🏢 Independent Company Accounts</span>
            </div>
            <h1 className="lp-hero-h1">One Platform.<br/><span>Multiple Businesses.</span><br/>Complete Financial Control.</h1>
            <p className="lp-hero-sub">Manage your business finances, accounting, invoicing, taxation and financial operations through one intelligent platform. Select your organization and access your dedicated financial workspace.</p>
            <div className="lp-hero-btns">
              <button className="lp-btn-primary" onClick={()=>scrollTo('companies')}>Select Your Company →</button>
              <button className="lp-btn-outline" onClick={()=>scrollTo('features')}>Explore Features</button>
            </div>
          </div>
          <div className="lp-hero-right">
            <HeroIllus/>
          </div>
        </div>
      </section>

      {/* COMPANY CARDS */}
      <section className="lp-section lp-companies" id="companies">
        <div className="lp-section-inner">
          <div ref={r1} className="lp-reveal" style={{textAlign:'center',marginBottom:48}}>
            <span className="lp-section-tag">Business Workspaces</span>
            <h2 className="lp-section-h2">Choose Your Business Workspace</h2>
            <p className="lp-section-sub" style={{margin:'0 auto'}}>Select your organization to continue to your dedicated accounting environment.</p>
          </div>
          <div className="lp-co-grid">
            {CO_LIST.map((co,i)=>(
              <div key={co.slug} className="lp-co-card" style={{animationDelay:`${i*0.1}s`}}>
                <div className="lp-co-card-header" style={{background:co.grad}}>
                  {co.slug==='pampa'&&<LogisticsIllus/>}
                  {co.slug==='may'&&<WarehouseIllus/>}
                  {co.slug==='mypharma'&&<PharmaIllus/>}
                  <span className="lp-co-card-cat" style={{color:co.catColor,position:'relative',zIndex:1}}>{co.cat}</span>
                  <div className="lp-co-card-name">{co.name}</div>
                </div>
                <div className="lp-co-card-body">
                  <p className="lp-co-card-desc">{co.desc}</p>
                  <div className="lp-co-card-features">
                    {co.features.map(f=>(
                      <div key={f} className="lp-co-card-feat">
                        <div className="lp-co-card-feat-dot" style={{background:co.dotColor}}/>
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lp-co-card-footer">
                  <button className="lp-co-card-btn" style={{background:co.btnGrad,color:co.btnColor,boxShadow:`0 6px 20px rgba(81,70,216,.3)`}}
                    onClick={()=>onSelect(co)}>
                    Enter {co.slug==='pampa'?'Pampa':co.slug==='may'?'MAY':'Pharma'} Workspace →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="lp-section" id="features" style={{background:'#fff'}}>
        <div className="lp-section-inner">
          <div ref={r2} className="lp-reveal" style={{textAlign:'center',marginBottom:48}}>
            <span className="lp-section-tag">Platform Capabilities</span>
            <h2 className="lp-section-h2">Everything Your Business Needs</h2>
            <p className="lp-section-sub" style={{margin:'0 auto'}}>A complete suite of accounting and financial management tools built for modern businesses.</p>
          </div>
          <div className="lp-features-grid">
            {FEATURES.map(f=>(
              <div key={f.title} className="lp-feat-card">
                <div className="lp-feat-icon" style={{background:f.bg,color:f.ic}}>{f.icon}</div>
                <div className="lp-feat-title">{f.title}</div>
                <div className="lp-feat-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DASHBOARD MOCKUP */}
      <section className="lp-section lp-dashboard" id="dashboard">
        <div className="lp-section-inner">
          <div className="lp-dashboard-inner">
            <div ref={r3} className="lp-reveal">
              <span className="lp-section-tag" style={{background:'rgba(255,255,255,.15)',color:'#DCD9FF'}}>Smart Analytics</span>
              <h2 className="lp-section-h2">Your Business Finances.<br/>All in One Place.</h2>
              <p className="lp-section-sub">Real-time financial visibility across all your business operations with intelligent dashboards and automated reporting.</p>
              <div className="lp-dash-points">
                {[
                  {icon:'📊',title:'Real-time Dashboard',desc:'Live KPIs for sales, purchases, receivables, payables, bank and cash balances.'},
                  {icon:'📈',title:'Monthly Analytics',desc:'Visual charts comparing monthly sales vs purchases with trend analysis.'},
                  {icon:'🔔',title:'Smart Alerts',desc:'Overdue invoices, upcoming due dates and pending supplier payments.'},
                  {icon:'⚡',title:'Quick Actions',desc:'One-click access to create invoices, record expenses and manage payments.'},
                ].map(p=>(
                  <div key={p.title} className="lp-dash-point">
                    <div className="lp-dash-point-icon">{p.icon}</div>
                    <div>
                      <div className="lp-dash-point-title">{p.title}</div>
                      <div className="lp-dash-point-desc">{p.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div ref={r4} className="lp-reveal lp-dash-mockup">
              <div className="lp-dash-kpis">
                {[
                  {label:'Total Sales',val:'₹24,85,000'},
                  {label:'Total Purchases',val:'₹18,32,000'},
                  {label:'Receivables',val:'₹6,42,000'},
                  {label:'Net Profit',val:'₹6,53,000'},
                ].map(k=>(
                  <div key={k.label} className="lp-dash-kpi">
                    <div className="lp-dash-kpi-label">{k.label}</div>
                    <div className="lp-dash-kpi-val">{k.val}</div>
                  </div>
                ))}
              </div>
              <div className="lp-dash-chart">
                <div className="lp-dash-chart-title">Monthly Revenue — Illustrative Demo</div>
                <div className="lp-dash-bars">
                  {BAR_DATA.map((b,i)=>(
                    <div key={i} className="lp-dash-bar" style={{height:`${b.h}%`,background:b.c,borderRadius:'4px 4px 0 0'}}/>
                  ))}
                </div>
                <div style={{display:'flex',justifyContent:'space-between',marginTop:6}}>
                  {['J','F','M','A','M','J','J','A','S','O','N','D'].map((m,i)=>(
                    <span key={i} style={{fontSize:10,color:'rgba(220,217,255,.5)',flex:1,textAlign:'center'}}>{m}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECURITY */}
      <section className="lp-section lp-security" id="security">
        <div className="lp-section-inner">
          <div className="lp-sec-grid">
            <div ref={r5} className="lp-reveal">
              <span className="lp-section-tag">Data Protection</span>
              <h2 className="lp-section-h2">Your Business Data.<br/>Your Private Workspace.</h2>
              <p className="lp-section-sub">Each company operates in a completely isolated environment. Your financial data is protected with company-wise data separation enforced at every API level.</p>
              <div className="lp-sec-cards">
                {[
                  {icon:'🔐',title:'Secure Authentication',desc:'JWT-based authentication with bcrypt password hashing and session management.'},
                  {icon:'🏢',title:'Company-wise Isolation',desc:'Every record is tagged with a company ID. Cross-company data access is blocked at the API level.'},
                  {icon:'🛡️',title:'Protected Records',desc:'Financial records, invoices, ledgers and reports are strictly scoped to your company.'},
                  {icon:'🔑',title:'Role-based Access',desc:'Admin, Accountant and Staff roles with granular permission controls per company.'},
                ].map(s=>(
                  <div key={s.title} className="lp-sec-card">
                    <div className="lp-sec-card-icon">{s.icon}</div>
                    <div className="lp-sec-card-title">{s.title}</div>
                    <div className="lp-sec-card-desc">{s.desc}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{display:'flex',alignItems:'center',justifyContent:'center'}}>
              <svg viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',maxWidth:320}}>
                <circle cx="160" cy="160" r="140" fill="url(#secGrad)" opacity=".12"/>
                <circle cx="160" cy="160" r="100" fill="url(#secGrad)" opacity=".15"/>
                <circle cx="160" cy="160" r="60" fill="url(#secGrad)" opacity=".2"/>
                <path d="M160 80 L200 100 L200 150 Q200 190 160 210 Q120 190 120 150 L120 100 Z" fill="url(#secGrad)" opacity=".8"/>
                <path d="M148 155 L158 165 L175 145" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                <defs>
                  <linearGradient id="secGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#5146D8"/>
                    <stop offset="100%" stopColor="#7568EB"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="lp-footer">
        <div className="lp-footer-inner">
          <div className="lp-footer-top">
            <div>
              <div className="lp-footer-brand">
                <div className="lp-footer-brand-icon">📒</div>
                AccountPro
              </div>
              <p className="lp-footer-tagline">Complete Financial Management Platform for modern businesses. Manage multiple companies from one intelligent workspace.</p>
            </div>
            <div className="lp-footer-links">
              <div className="lp-footer-col">
                <h4>Platform</h4>
                <a href="#features" onClick={e=>{e.preventDefault();scrollTo('features')}}>Features</a>
                <a href="#dashboard" onClick={e=>{e.preventDefault();scrollTo('dashboard')}}>Dashboard</a>
                <a href="#security" onClick={e=>{e.preventDefault();scrollTo('security')}}>Security</a>
              </div>
              <div className="lp-footer-col">
                <h4>Companies</h4>
                {CO_LIST.map(co=><a key={co.slug} href="#companies" onClick={e=>{e.preventDefault();onSelect(co)}}>{co.name}</a>)}
              </div>
              <div className="lp-footer-col">
                <h4>Modules</h4>
                <a href="#features">Sales & Invoicing</a>
                <a href="#features">GST & TDS</a>
                <a href="#features">Financial Reports</a>
                <a href="#features">Bank & Cash</a>
              </div>
            </div>
          </div>
          <div className="lp-footer-bottom">
            <span className="lp-footer-copy">© 2026 AccountPro. Company Workspace Portal. All rights reserved.</span>
            <div className="lp-footer-badges">
              <span className="lp-footer-badge">Secure Business Access</span>
              <span className="lp-footer-badge">Multi-Company</span>
              <span className="lp-footer-badge">GST Ready</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
