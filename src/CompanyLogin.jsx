import React,{useState,useEffect} from 'react';
import {api} from './ui.jsx';
import './style.css';
import LandingPage from './LandingPage.jsx';

const CO_CONFIGS=[
  {
    slug:'pampa',
    name:'Pampa Logistics & Services – Main (Super Admin)',
    title:'Pampa Logistics & Services – Main',
    hint:'admin@demo.com  /  Admin@123',
    isSuperAdmin:true,
  },
  {
    slug:'may',
    name:'MAY Logistics',
    title:'MAY Logistics',
    hint:'mayadmin@demo.com  /  May@123',
    isSuperAdmin:false,
  },
  {
    slug:'mypharma',
    name:'MY Pharma – Main (Super Admin)',
    title:'MY Pharma',
    hint:'pharmaadmin@demo.com  /  Pharma@123',
    isSuperAdmin:true,
  },
  {
    slug:'fdc',
    name:'FDC Limited',
    title:'FDC Limited',
    hint:'fdc@demo.com  /  Fdc@123',
    isSuperAdmin:false,
  },
  {
    slug:'mankind',
    name:'Mankind Pharma Ltd',
    title:'Mankind Pharma Ltd',
    hint:'mankind@demo.com  /  Mankind@123',
    isSuperAdmin:false,
  },
  {
    slug:'zydus',
    name:'Zydus Life Sciences Ltd & Zydus Healthcare Ltd',
    title:'Zydus Life Sciences Ltd & Zydus Healthcare Ltd',
    hint:'zydus@demo.com  /  Zydus@123',
    isSuperAdmin:false,
  },
  {
    slug:'zenex',
    name:'Zenex Animal Health India Pvt Ltd',
    title:'Zenex Animal Health India Pvt Ltd',
    hint:'zenex@demo.com  /  Zenex@123',
    isSuperAdmin:false,
  },
  {
    slug:'bluecross',
    name:'Bluecross Laboratories Pvt Ltd',
    title:'Bluecross Laboratories Pvt Ltd',
    hint:'bluecross@demo.com  /  Bluecross@123',
    isSuperAdmin:false,
  },
];

export default function CompanyLogin({done}){
  const[selectedCo,setSelectedCo]=useState(null);
  const[selIdx,setSelIdx]=useState(0);
  const[v,setV]=useState({email:'',password:''});
  const[err,setErr]=useState('');
  const[loading,setLoading]=useState(false);
  const[showPw,setShowPw]=useState(false);

  useEffect(()=>{
    if(selectedCo){
      window.history.pushState({page:'login'},'')
      const onPop=()=>setSelectedCo(null);
      window.addEventListener('popstate',onPop);
      return()=>window.removeEventListener('popstate',onPop);
    }
  },[selectedCo]);

  if(!selectedCo) return <LandingPage onSelect={co=>{
    const idx=CO_CONFIGS.findIndex(c=>c.slug===co.slug);
    setSelIdx(idx>=0?idx:0);
    setSelectedCo(co);
  }}/>;

  const co=CO_CONFIGS[selIdx];

  const handleCoChange=e=>{
    setSelIdx(+e.target.value);
    setV({email:'',password:''});
    setErr('');
  };

  const submit=async e=>{
    e.preventDefault();setErr('');setLoading(true);
    try{
      const d=await api('/login','POST',{email:v.email.trim().toLowerCase(),password:v.password});
      localStorage.token=d.token;
      localStorage.user=JSON.stringify({...d.user,selectedCompany:co.slug,isSuperAdmin:co.isSuperAdmin});
      done();
    }catch(e){setErr(e.message||'Invalid credentials');}
    finally{setLoading(false);}
  };

  return(
    <div className="login-wrap">
      <div className="login-panel">
        {/* Left brand panel */}
        <div className="login-brand">
          <div className="login-brand-icon">📒</div>
          <div className="login-brand-name">{co.title}</div>
          <p className="login-brand-tagline">Complete financial management platform for modern businesses.</p>
          <ul className="login-features">
            {['Double-entry accounting engine','GST-ready invoicing & purchases','Real-time P&L and balance sheet','Bank reconciliation & cash flow','Company-wise data isolation'].map(f=>(
              <li key={f}>
                <span style={{width:24,height:24,borderRadius:6,background:'rgba(255,255,255,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,flexShrink:0}}>✓</span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Right form panel */}
        <div className="login-form-side">
          <div className="login-box">
            <button type="button" onClick={()=>setSelectedCo(null)}
              style={{display:'flex',alignItems:'center',gap:6,background:'none',border:'none',color:'#94a3b8',fontSize:13,cursor:'pointer',marginBottom:16,padding:0}}>
              ← Back to Home
            </button>
            <div className="login-logo-sm">📒</div>
            <h2>Welcome to {co.title}</h2>
            <p className="login-sub">Sign in to access your dedicated accounting workspace.</p>

            {err&&(
              <div className="login-err">⚠️ {err}</div>
            )}

            <form onSubmit={submit}>
              {/* Company dropdown — only show when multiple companies available */}
              {CO_CONFIGS.length>1&&(selectedCo?.slug==='pampa'||selectedCo?.slug==='mypharma')&&(
              <div className="login-field">
                <label>Select Company / Login Type</label>
                <div style={{position:'relative'}}>
                  <select
                    value={selIdx}
                    onChange={handleCoChange}
                    className="co-dropdown"
                  >
                    {CO_CONFIGS.map((c,i)=>{
                      if(selectedCo?.slug==='pampa') return c.slug!=='may'&&c.slug!=='mypharma'&&c.slug!=='fdc'&&c.slug!=='mankind'?<option key={c.slug} value={i}>{c.name}</option>:null;
                      if(selectedCo?.slug==='mypharma') return c.slug==='mypharma'||c.slug==='fdc'||c.slug==='mankind'?<option key={c.slug} value={i}>{c.name}</option>:null;
                      return null;
                    })}
                  </select>
                  <span className="co-dropdown-arrow">▼</span>
                </div>
              </div>
              )}

              {/* Email */}
              <div className="login-field">
                <label>Email address</label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={v.email}
                  required
                  onChange={e=>setV({...v,email:e.target.value})}
                />
              </div>

              {/* Password */}
              <div className="login-field">
                <label>Password</label>
                <div style={{position:'relative'}}>
                  <input
                    type={showPw?'text':'password'}
                    placeholder="Enter your password"
                    value={v.password}
                    required
                    style={{paddingRight:44}}
                    onChange={e=>setV({...v,password:e.target.value})}
                  />
                  <button type="button" onClick={()=>setShowPw(p=>!p)}
                    style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:16,color:'#94a3b8',padding:'4px'}}>
                    {showPw?'🙈':'👁️'}
                  </button>
                </div>
              </div>

              <button type="submit" className="p" disabled={loading}>
                {loading?'Signing in…':'Sign In →'}
              </button>
            </form>

            <div className="login-hint" style={{marginTop:16,fontSize:12,color:'#94a3b8',textAlign:'center'}}>
              🔑 {co.hint}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
