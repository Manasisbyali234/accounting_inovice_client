import React,{useState} from 'react';
import {api} from './ui.jsx';
import './style.css';

const FEATURES=[
  {icon:'📒',text:'Double-entry accounting engine'},
  {icon:'🧾',text:'GST-ready invoicing & purchases'},
  {icon:'📈',text:'Real-time P&L and balance sheet'},
  {icon:'🏦',text:'Bank reconciliation & cash flow'},
  {icon:'🔒',text:'Company-wise data isolation'},
];

const CO_COLORS={
  pampa:{grad:'linear-gradient(145deg,#292477 0%,#3730a3 50%,#5146D8 100%)',accent:'#7568EB'},
  may:{grad:'linear-gradient(145deg,#1e3a5f 0%,#1d4ed8 60%,#3b82f6 100%)',accent:'#60a5fa'},
  mypharma:{grad:'linear-gradient(145deg,#4a1d96 0%,#6d28d9 60%,#8b5cf6 100%)',accent:'#c4b5fd'},
};

export default function CompanyLogin({company,onBack,done}){
  const[v,setV]=useState({email:company.email,password:''});
  const[err,setErr]=useState('');
  const[loading,setLoading]=useState(false);
  const[showPw,setShowPw]=useState(false);

  const colors=CO_COLORS[company.slug]||CO_COLORS.pampa;

  const submit=async e=>{
    e.preventDefault();setErr('');setLoading(true);
    try{
      const d=await api('/login','POST',v);
      localStorage.token=d.token;
      localStorage.user=JSON.stringify(d.user);
      done();
    }catch(e){setErr(e.message||'Invalid credentials');}
    finally{setLoading(false);}
  };

  return(
    <div style={{minHeight:'100vh',display:'flex',alignItems:'stretch',background:'#f0f2f8'}}>
      {/* Left panel */}
      <div style={{flex:'0 0 45%',background:colors.grad,display:'flex',flexDirection:'column',justifyContent:'center',padding:'60px 48px',color:'#fff',position:'relative',overflow:'hidden'}}>
        {/* Decorative circles */}
        <div style={{position:'absolute',top:-100,right:-100,width:400,height:400,borderRadius:'50%',background:'rgba(255,255,255,.04)',pointerEvents:'none'}}/>
        <div style={{position:'absolute',bottom:-80,left:-80,width:300,height:300,borderRadius:'50%',background:'rgba(255,255,255,.04)',pointerEvents:'none'}}/>
        <div style={{position:'absolute',top:'40%',left:-60,width:200,height:200,borderRadius:'50%',background:'rgba(255,255,255,.03)',pointerEvents:'none'}}/>

        <div style={{position:'relative',zIndex:1}}>
          {/* Brand */}
          <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:40}}>
            <div style={{width:44,height:44,borderRadius:12,background:'rgba(255,255,255,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,border:'1px solid rgba(255,255,255,.2)'}}>📒</div>
            <span style={{fontSize:22,fontWeight:800,letterSpacing:'-.3px'}}>AccountPro</span>
          </div>

          {/* Illustration */}
          <svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',maxWidth:320,marginBottom:36,opacity:.9}}>
            <rect x="20" y="30" width="280" height="160" rx="12" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.2)" strokeWidth="1"/>
            <rect x="32" y="42" width="256" height="12" rx="4" fill="rgba(255,255,255,.15)"/>
            <rect x="32" y="62" width="80" height="60" rx="8" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.15)" strokeWidth="1"/>
            <rect x="40" y="70" width="50" height="6" rx="3" fill="rgba(255,255,255,.4)"/>
            <rect x="40" y="82" width="60" height="10" rx="4" fill="rgba(255,255,255,.7)"/>
            <rect x="40" y="98" width="40" height="6" rx="3" fill="rgba(255,255,255,.3)"/>
            <rect x="124" y="62" width="80" height="60" rx="8" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.15)" strokeWidth="1"/>
            <rect x="132" y="70" width="50" height="6" rx="3" fill="rgba(255,255,255,.4)"/>
            <rect x="132" y="82" width="60" height="10" rx="4" fill="rgba(255,255,255,.7)"/>
            <rect x="132" y="98" width="40" height="6" rx="3" fill="rgba(255,255,255,.3)"/>
            <rect x="216" y="62" width="80" height="60" rx="8" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.15)" strokeWidth="1"/>
            <rect x="224" y="70" width="50" height="6" rx="3" fill="rgba(255,255,255,.4)"/>
            <rect x="224" y="82" width="60" height="10" rx="4" fill="rgba(255,255,255,.7)"/>
            <rect x="224" y="98" width="40" height="6" rx="3" fill="rgba(255,255,255,.3)"/>
            <rect x="32" y="136" width="256" height="8" rx="4" fill="rgba(255,255,255,.1)"/>
            <rect x="32" y="150" width="180" height="8" rx="4" fill="rgba(255,255,255,.08)"/>
          </svg>

          <h2 style={{fontSize:26,fontWeight:800,marginBottom:10,letterSpacing:'-.3px'}}>Complete Financial Management</h2>
          <p style={{fontSize:14,color:'rgba(255,255,255,.7)',lineHeight:1.7,marginBottom:32,maxWidth:340}}>Access your dedicated accounting workspace with full financial control and real-time insights.</p>

          <ul style={{listStyle:'none',display:'flex',flexDirection:'column',gap:12}}>
            {FEATURES.map(f=>(
              <li key={f.text} style={{display:'flex',alignItems:'center',gap:12,fontSize:14,color:'rgba(255,255,255,.85)'}}>
                <span style={{width:28,height:28,borderRadius:8,background:'rgba(255,255,255,.12)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,flexShrink:0}}>{f.icon}</span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right form panel */}
      <div className="co-login-form-side">
        <div className="co-login-inner">
          {/* Logo */}
          <div style={{width:48,height:48,borderRadius:14,background:'linear-gradient(135deg,#5146D8,#7568EB)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:24,marginBottom:28,boxShadow:'0 6px 20px rgba(81,70,216,.3)'}}>📒</div>

          {/* Company badge */}
          <div style={{display:'inline-flex',alignItems:'center',gap:8,background:'linear-gradient(135deg,#ede9fe,#dcd9ff)',color:'#3730a3',borderRadius:20,padding:'6px 16px',fontSize:13,fontWeight:600,marginBottom:20,border:'1px solid #c4b5fd'}}>
            <span style={{width:8,height:8,borderRadius:'50%',background:colors.accent,display:'inline-block'}}/>
            {company.name}
          </div>

          <h2 style={{fontSize:28,fontWeight:800,color:'#1e293b',letterSpacing:'-.5px',marginBottom:6}}>Welcome to {company.name}</h2>
          <p style={{fontSize:14,color:'#64748b',marginBottom:28,lineHeight:1.6}}>Sign in to access your dedicated accounting workspace.</p>

          {err&&(
            <div style={{display:'flex',alignItems:'center',gap:8,background:'#fef2f2',border:'1px solid #fecaca',color:'#b91c1c',borderRadius:10,padding:'11px 14px',fontSize:13,marginBottom:16}}>
              ⚠️ {err}
            </div>
          )}

          <form onSubmit={submit}>
            <div>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:6}}>Email address</label>
              <input type="email" placeholder="you@company.com" value={v.email} required
                style={{borderColor:'#e2e6f0'}}
                onChange={e=>setV({...v,email:e.target.value})}
                onFocus={e=>{e.target.style.borderColor='#5146D8';e.target.style.boxShadow='0 0 0 4px rgba(81,70,216,.1)'}}
                onBlur={e=>{e.target.style.borderColor='#e2e6f0';e.target.style.boxShadow='none'}}/>
            </div>
            <div>
              <label style={{display:'block',fontSize:13,fontWeight:600,color:'#1e293b',marginBottom:6}}>Password</label>
              <div style={{position:'relative'}}>
                <input type={showPw?'text':'password'} placeholder="Enter your password" value={v.password} required
                  style={{borderColor:'#e2e6f0'}}
                  onChange={e=>setV({...v,password:e.target.value})}
                  onFocus={e=>{e.target.style.borderColor='#5146D8';e.target.style.boxShadow='0 0 0 4px rgba(81,70,216,.1)'}}
                  onBlur={e=>{e.target.style.borderColor='#e2e6f0';e.target.style.boxShadow='none'}}/>
                <button type="button" onClick={()=>setShowPw(p=>!p)}
                  style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:16,color:'#94a3b8',padding:'4px'}}>
                  {showPw?'🙈':'👁️'}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              style={{fontSize:15,fontWeight:700,borderRadius:10,border:'none',background:'linear-gradient(135deg,#5146D8,#7568EB)',color:'#fff',cursor:loading?'not-allowed':'pointer',opacity:loading?.7:1,boxShadow:'0 4px 16px rgba(81,70,216,.3)',letterSpacing:'.2px'}}>
              {loading?'Signing in…':'Sign In →'}
            </button>
          </form>

          <button onClick={onBack} className="co-login-back"
            style={{background:'none',border:'1.5px solid #e2e6f0',color:'#64748b',borderRadius:10,fontSize:13,fontWeight:500,cursor:'pointer',textAlign:'center',transition:'all .15s'}}
            onMouseEnter={e=>{e.currentTarget.style.borderColor='#5146D8';e.currentTarget.style.color='#5146D8'}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor='#e2e6f0';e.currentTarget.style.color='#64748b'}}>
            ← Back to Company Selection
          </button>
        </div>
      </div>
    </div>
  );
}
