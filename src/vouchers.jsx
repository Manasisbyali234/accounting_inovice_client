import React,{useEffect,useState} from 'react';
import {api,inr} from './ui.jsx';

const today=()=>new Date().toISOString().slice(0,10);

function numWords(n){
  const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  if(n===0)return'Zero';
  const crore=Math.floor(n/10000000),lakh=Math.floor((n%10000000)/100000),thou=Math.floor((n%100000)/1000),hund=Math.floor((n%1000)/100),rest=n%100;
  const two=x=>x<20?a[x]:b[Math.floor(x/10)]+(x%10?' '+a[x%10]:'');
  let s='';
  if(crore)s+=two(crore)+' Crore ';
  if(lakh)s+=two(lakh)+' Lakh ';
  if(thou)s+=two(thou)+' Thousand ';
  if(hund)s+=a[hund]+' Hundred ';
  if(rest)s+=two(rest);
  return s.trim();
}

function toWords(amt){
  const n=Math.round(+amt||0);
  const rs=Math.floor(n/100),ps=n%100;
  let s='Rupees '+numWords(rs);
  if(ps)s+=' and '+numWords(ps)+' Paise';
  return s+' Only';
}

const ROW={display:'flex',gap:12,flexWrap:'wrap',marginBottom:12};
const FLD={display:'flex',flexDirection:'column',gap:4,flex:1,minWidth:180};
const LBL={fontSize:12,fontWeight:600,color:'#374151'};
const INP={padding:'8px 12px',border:'1px solid #d1d5db',borderRadius:6,fontSize:14,width:'100%',boxSizing:'border-box',background:'#fff'};
const SEC={background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:8,padding:'14px 16px',marginBottom:12};

function Field({label,children}){return <div style={FLD}><label style={LBL}>{label}</label>{children}</div>;}

function CashFields({v,set}){
  return <div style={SEC}>
    <div style={{fontWeight:600,marginBottom:10,color:'#1e40af'}}>Cash Payment Details</div>
    <div style={ROW}>
      <Field label="Cash Amount (₹)"><input style={INP} type="number" value={v.cashAmount||''} onChange={e=>set({...v,cashAmount:e.target.value})}/></Field>
      <Field label="Cash Payment Date"><input style={INP} type="date" value={v.cashDate||''} onChange={e=>set({...v,cashDate:e.target.value})}/></Field>
    </div>
    <div style={ROW}>
      <Field label="Received By"><input style={INP} value={v.receivedBy||''} onChange={e=>set({...v,receivedBy:e.target.value})}/></Field>
      <Field label="Paid By"><input style={INP} value={v.paidBy||''} onChange={e=>set({...v,paidBy:e.target.value})}/></Field>
    </div>
    <Field label="Cash Transaction Reference (optional)"><input style={INP} value={v.cashRef||''} onChange={e=>set({...v,cashRef:e.target.value})}/></Field>
  </div>;
}

function BankFields({v,set}){
  return <div style={SEC}>
    <div style={{fontWeight:600,marginBottom:10,color:'#1e40af'}}>Bank Transfer Details</div>
    <div style={ROW}>
      <Field label="Bank Name"><input style={INP} value={v.bankName||''} onChange={e=>set({...v,bankName:e.target.value})}/></Field>
      <Field label="Account Holder Name"><input style={INP} value={v.accountHolder||''} onChange={e=>set({...v,accountHolder:e.target.value})}/></Field>
    </div>
    <div style={ROW}>
      <Field label="Account Number"><input style={INP} value={v.accountNo||''} onChange={e=>set({...v,accountNo:e.target.value})}/></Field>
      <Field label="IFSC Code"><input style={INP} value={v.ifsc||''} onChange={e=>set({...v,ifsc:e.target.value})}/></Field>
    </div>
    <div style={ROW}>
      <Field label="UTR / Transaction Ref"><input style={INP} value={v.utrRef||''} onChange={e=>set({...v,utrRef:e.target.value})}/></Field>
      <Field label="Transfer Date"><input style={INP} type="date" value={v.transferDate||''} onChange={e=>set({...v,transferDate:e.target.value})}/></Field>
    </div>
    <div style={ROW}>
      <Field label="Amount Paid (₹)"><input style={INP} type="number" value={v.amountPaid||''} onChange={e=>set({...v,amountPaid:e.target.value})}/></Field>
      <Field label="Bank Remarks"><input style={INP} value={v.remarks||''} onChange={e=>set({...v,remarks:e.target.value})}/></Field>
    </div>
  </div>;
}

function UpiFields({v,set}){
  return <div style={SEC}>
    <div style={{fontWeight:600,marginBottom:10,color:'#1e40af'}}>UPI Payment Details</div>
    <div style={ROW}>
      <Field label="UPI ID"><input style={INP} value={v.upiId||''} onChange={e=>set({...v,upiId:e.target.value})}/></Field>
      <Field label="UPI Transaction ID"><input style={INP} value={v.upiTxnId||''} onChange={e=>set({...v,upiTxnId:e.target.value})}/></Field>
    </div>
    <div style={ROW}>
      <Field label="UPI App">
        <select style={INP} value={v.upiApp||''} onChange={e=>set({...v,upiApp:e.target.value})}>
          <option value="">Select App</option>
          {['Google Pay','PhonePe','Paytm','Other'].map(a=><option key={a}>{a}</option>)}
        </select>
      </Field>
      <Field label="Transaction Date"><input style={INP} type="date" value={v.txnDate||''} onChange={e=>set({...v,txnDate:e.target.value})}/></Field>
    </div>
    <div style={ROW}>
      <Field label="Transaction Month"><input style={INP} value={v.txnMonth||''} placeholder="e.g. January 2025" onChange={e=>set({...v,txnMonth:e.target.value})}/></Field>
      <Field label="Transaction Amount (₹)"><input style={INP} type="number" value={v.txnAmount||''} onChange={e=>set({...v,txnAmount:e.target.value})}/></Field>
    </div>
    <div style={ROW}>
      <Field label="Payer Name"><input style={INP} value={v.payerName||''} onChange={e=>set({...v,payerName:e.target.value})}/></Field>
      <Field label="UPI Reference"><input style={INP} value={v.upiRef||''} onChange={e=>set({...v,upiRef:e.target.value})}/></Field>
    </div>
    <Field label="Payment Screenshot (optional)"><input style={INP} type="file" accept="image/*" onChange={e=>set({...v,_screenshotFile:e.target.files[0]})}/></Field>
  </div>;
}

function OtherFields({v,set}){
  return <div style={SEC}>
    <div style={{fontWeight:600,marginBottom:10,color:'#1e40af'}}>Other Payment Details</div>
    <div style={ROW}>
      <Field label="Payment Method Name"><input style={INP} value={v.methodName||''} onChange={e=>set({...v,methodName:e.target.value})}/></Field>
      <Field label="Reference Number"><input style={INP} value={v.refNo||''} onChange={e=>set({...v,refNo:e.target.value})}/></Field>
    </div>
    <div style={ROW}>
      <Field label="Transaction Date"><input style={INP} type="date" value={v.txnDate||''} onChange={e=>set({...v,txnDate:e.target.value})}/></Field>
      <Field label="Amount (₹)"><input style={INP} type="number" value={v.amount||''} onChange={e=>set({...v,amount:e.target.value})}/></Field>
    </div>
    <Field label="Description"><textarea style={{...INP,height:60}} value={v.description||''} onChange={e=>set({...v,description:e.target.value})}/></Field>
  </div>;
}

const EMPTY={paidTo:'',debitAccount:'',towards:'',date:today(),amount:'',amountInWords:'',paymentType:'cash',notes:'',receiverPhone:''};

function SignaturePad({value,onChange}){
  const canvasRef=React.useRef();
  const drawing=React.useRef(false);
  const[hasContent,setHasContent]=React.useState(!!value);
  const dpr=window.devicePixelRatio||1;

  React.useEffect(()=>{
    const c=canvasRef.current;if(!c)return;
    const w=c.offsetWidth,h=c.offsetHeight;
    c.width=w*dpr;c.height=h*dpr;
    c.getContext('2d').scale(dpr,dpr);
    // restore saved signature on edit
    if(value){const img=new Image();img.onload=()=>c.getContext('2d').drawImage(img,0,0,c.offsetWidth,c.offsetHeight);img.src=value;}
  },[]);

  React.useEffect(()=>{
    if(value!=='')return;
    const c=canvasRef.current;if(!c)return;
    c.getContext('2d').clearRect(0,0,c.width,c.height);
    setHasContent(false);
  },[value]);

  const pt=e=>{
    const r=canvasRef.current.getBoundingClientRect();
    const s=e.touches?e.touches[0]:e;
    return{x:s.clientX-r.left,y:s.clientY-r.top};
  };

  const onDown=e=>{
    e.preventDefault();
    drawing.current=true;
    setHasContent(true);
    const{x,y}=pt(e);
    const ctx=canvasRef.current.getContext('2d');
    ctx.beginPath();ctx.moveTo(x,y);
  };

  const onMove=e=>{
    if(!drawing.current)return;
    e.preventDefault();
    const{x,y}=pt(e);
    const ctx=canvasRef.current.getContext('2d');
    ctx.lineWidth=1.8;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#111827';
    ctx.lineTo(x,y);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x,y);
  };

  const onUp=e=>{
    if(!drawing.current)return;
    drawing.current=false;
    onChange(canvasRef.current.toDataURL('image/png'));
  };

  const clear=()=>{
    const c=canvasRef.current;
    c.getContext('2d').clearRect(0,0,c.width,c.height);
    onChange('');setHasContent(false);
  };

  return(
    <div style={{maxWidth:460}}>
      <div style={{position:'relative',border:'1.5px solid #d1d5db',borderRadius:8,background:'#fff',overflow:'hidden'}}>
        <canvas ref={canvasRef}
          style={{display:'block',width:'100%',height:100,cursor:'crosshair',touchAction:'none'}}
          onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
          onTouchStart={onDown} onTouchMove={onMove} onTouchEnd={onUp}
        />
        {!hasContent&&<span style={{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',fontSize:12,color:'#d1d5db',pointerEvents:'none',userSelect:'none'}}>Sign here</span>}
      </div>
      <button type="button" onClick={clear}
        style={{marginTop:6,padding:'3px 12px',fontSize:12,border:'1px solid #d1d5db',borderRadius:5,cursor:'pointer',background:'#fff',color:'#6b7280'}}>
        ✕ Clear
      </button>
    </div>
  );
}

function VoucherForm({initial,onSave,onClose}){
  const[f,setF]=useState(initial||EMPTY);
  const[cash,setCash]=useState(initial?.cash||{});
  const[bank,setBank]=useState(initial?.bank||{});
  const[upi,setUpi]=useState(initial?.upi||{});
  const[other,setOther]=useState(initial?.other||{});
  const[sig,setSig]=useState(initial?.receiverSignature||'');
  const[err,setErr]=useState('');
  const[saving,setSaving]=useState(false);

  const upd=k=>e=>setF(p=>({...p,[k]:e.target.value}));
  const updAmt=e=>{const a=e.target.value;setF(p=>({...p,amount:a,amountInWords:a?toWords(a):''}));};

  const submit=async e=>{
    e.preventDefault();setErr('');setSaving(true);
    try{
      if(!f.paidTo||!f.towards||!f.amount)throw new Error('Paid To, Towards and Amount are required');
      const fd=new FormData();
      Object.entries(f).forEach(([k,v])=>fd.append(k,v));
      fd.append('cash',JSON.stringify(cash));
      fd.append('bank',JSON.stringify(bank));
      const{_screenshotFile,...upiData}=upi;
      fd.append('upi',JSON.stringify(upiData));
      if(_screenshotFile)fd.append('screenshot',_screenshotFile);
      fd.append('other',JSON.stringify(other));
      fd.append('receiverSignature',sig||'');
      if(initial?._id){await api('/payment-vouchers/'+initial._id,'PUT',fd,true);}
      else{await api('/payment-vouchers','POST',fd,true);}
      onSave();
    }catch(x){setErr(x.message);}
    finally{setSaving(false);}
  };

  return(
    <div style={{maxWidth:1100,margin:'0 auto'}}>
      {/* Page header */}
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24,paddingBottom:16,borderBottom:'2px solid #e5e7eb'}}>
        <button onClick={onClose} style={{display:'flex',alignItems:'center',gap:6,padding:'7px 14px',border:'1px solid #d1d5db',borderRadius:7,background:'#fff',cursor:'pointer',fontSize:13,color:'#374151',fontWeight:600}}>
          ← Back
        </button>
        <div>
          <h2 style={{margin:0,fontSize:20,fontWeight:700,color:'#111827'}}>{initial?._id?'Edit Payment Voucher':'New Payment Voucher'}</h2>
          <p style={{margin:0,fontSize:12,color:'#6b7280',marginTop:2}}>Fill in the details below and save</p>
        </div>
      </div>

      <form onSubmit={submit}>
        {/* Section: Basic Info */}
        <div style={{background:'#fff',border:'1px solid #e5e7eb',borderRadius:10,padding:'20px 24px',marginBottom:16}}>
          <div style={{fontSize:13,fontWeight:700,color:'#4f46e5',marginBottom:14,textTransform:'uppercase',letterSpacing:.5}}>Basic Information</div>
          <div style={ROW}>
            <Field label="Voucher Date *"><input style={INP} type="date" value={f.date} onChange={upd('date')} required/></Field>
            <Field label="Debit To / Account Name *"><input style={INP} value={f.debitAccount} onChange={upd('debitAccount')} placeholder="e.g. Office Expenses A/c" required/></Field>
          </div>
          <div style={ROW}>
            <Field label="Paid To (Person / Party) *"><input style={INP} value={f.paidTo} onChange={upd('paidTo')} placeholder="Name of payee" required/></Field>
            <Field label="Towards (Purpose) *"><input style={INP} value={f.towards} onChange={upd('towards')} placeholder="Purpose of payment" required/></Field>
          </div>
          <div style={ROW}>
            <Field label="Amount (₹) *"><input style={INP} type="number" value={f.amount} onChange={updAmt} required/></Field>
            <Field label="Amount in Words"><input style={INP} value={f.amountInWords} onChange={upd('amountInWords')} placeholder="Auto-filled" readOnly/></Field>
          </div>
        </div>

        {/* Section: Payment Type */}
        <div style={{background:'#fff',border:'1px solid #e5e7eb',borderRadius:10,padding:'20px 24px',marginBottom:16}}>
          <div style={{fontSize:13,fontWeight:700,color:'#4f46e5',marginBottom:14,textTransform:'uppercase',letterSpacing:.5}}>Payment Mode</div>
          <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
            {[['cash','💵','#16a34a','#dcfce7'],['bank','🏦','#1d4ed8','#dbeafe'],['upi','📱','#6d28d9','#ede9fe'],['other','💳','#b45309','#fef3c7']].map(([t,icon,tc,bg])=>(
              <label key={t} style={{display:'flex',alignItems:'center',gap:8,cursor:'pointer',padding:'10px 20px',borderRadius:8,border:'2px solid '+(f.paymentType===t?tc:'#e5e7eb'),background:f.paymentType===t?bg:'#fafafa',fontWeight:f.paymentType===t?700:500,fontSize:14,color:f.paymentType===t?tc:'#374151',transition:'all .15s'}}>
                <input type="radio" name="paymentType" value={t} checked={f.paymentType===t} onChange={upd('paymentType')} style={{display:'none'}}/>
                {icon} {t.toUpperCase()}
              </label>
            ))}
          </div>
        </div>

        {/* Section: Payment Details */}
        <div style={{background:'#fff',border:'1px solid #e5e7eb',borderRadius:10,padding:'20px 24px',marginBottom:16}}>
          <div style={{fontSize:13,fontWeight:700,color:'#4f46e5',marginBottom:14,textTransform:'uppercase',letterSpacing:.5}}>Payment Details</div>
          {f.paymentType==='cash'&&<CashFields v={cash} set={setCash}/>}
          {f.paymentType==='bank'&&<BankFields v={bank} set={setBank}/>}
          {f.paymentType==='upi'&&<UpiFields v={upi} set={setUpi}/>}
          {f.paymentType==='other'&&<OtherFields v={other} set={setOther}/>}
        </div>

        {/* Section: Receiver */}
        <div style={{background:'#fff',border:'1px solid #e5e7eb',borderRadius:10,padding:'20px 24px',marginBottom:16}}>
          <div style={{fontSize:13,fontWeight:700,color:'#4f46e5',marginBottom:14,textTransform:'uppercase',letterSpacing:.5}}>Receiver Details</div>
          <div style={ROW}>
            <Field label="Receiver Phone Number">
              <input style={INP} type="tel" value={f.receiverPhone||''} onChange={upd('receiverPhone')} placeholder="e.g. 9876543210"/>
            </Field>
            <div style={{flex:1,minWidth:180}}/>
          </div>
          <div style={{...FLD,marginTop:4}}>
            <label style={LBL}>Receiver Signature <span style={{fontWeight:400,color:'#9ca3af'}}>(draw below)</span></label>
            <SignaturePad value={sig} onChange={setSig}/>
          </div>
        </div>

        {/* Section: Notes */}
        <div style={{background:'#fff',border:'1px solid #e5e7eb',borderRadius:10,padding:'20px 24px',marginBottom:20}}>
          <div style={{fontSize:13,fontWeight:700,color:'#4f46e5',marginBottom:14,textTransform:'uppercase',letterSpacing:.5}}>Notes</div>
          <textarea style={{...INP,height:72,resize:'vertical'}} value={f.notes} onChange={upd('notes')} placeholder="Optional remarks or description"/>
        </div>

        {err&&<p style={{color:'#dc2626',margin:'0 0 12px',fontSize:13,padding:'10px 14px',background:'#fef2f2',borderRadius:6,border:'1px solid #fecaca'}}>{err}</p>}

        <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
          <button type="button" onClick={onClose} style={{padding:'10px 24px',borderRadius:7,border:'1px solid #d1d5db',background:'#fff',cursor:'pointer',fontSize:14,fontWeight:600}}>Cancel</button>
          <button type="submit" className="p" disabled={saving} style={{padding:'10px 28px',borderRadius:7,fontSize:14,fontWeight:700,background:'#4f46e5',color:'#fff',border:'none',cursor:'pointer',opacity:saving?.6:1}}>
            {saving?'Saving…':'💾 Save Voucher'}
          </button>
        </div>
      </form>
    </div>
  );
}

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function printPaymentVoucher(v){
  const d=v.date?new Date(v.date).toLocaleDateString('en-IN',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
  const pt=v.paymentType||'cash';
  let extraRows='';
  if(pt==='bank'&&v.bank){
    const b=v.bank;
    extraRows=`<tr><td colspan="2" style="padding:4px 0;font-size:12px;color:#374151">
      Bank: <b>${esc(b.bankName)}</b> &nbsp;|&nbsp; A/c: <b>${esc(b.accountNo)}</b> &nbsp;|&nbsp; IFSC: <b>${esc(b.ifsc)}</b><br>
      UTR/Ref: <b>${esc(b.utrRef)}</b> &nbsp;|&nbsp; Date: <b>${b.transferDate?new Date(b.transferDate).toLocaleDateString('en-IN'):''}</b>
    </td></tr>`;
  }else if(pt==='upi'&&v.upi){
    const u=v.upi;
    extraRows=`<tr><td colspan="2" style="padding:4px 0;font-size:12px;color:#374151">
      UPI ID: <b>${esc(u.upiId)}</b> &nbsp;|&nbsp; App: <b>${esc(u.upiApp)}</b><br>
      Txn ID: <b>${esc(u.upiTxnId)}</b> &nbsp;|&nbsp; Ref: <b>${esc(u.upiRef)}</b>
    </td></tr>`;
  }else if(pt==='other'&&v.other){
    const o=v.other;
    extraRows=`<tr><td colspan="2" style="padding:4px 0;font-size:12px;color:#374151">
      Method: <b>${esc(o.methodName)}</b> &nbsp;|&nbsp; Ref: <b>${esc(o.refNo)}</b>
    </td></tr>`;
  }

  const html=`<!DOCTYPE html><html><head><meta charset="utf-8">
<title>Payment Voucher ${esc(v.voucherNo)}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Times New Roman',Times,serif;background:#fff;color:#000}
@page{size:A4;margin:15mm 15mm 15mm 15mm}
@media print{body{margin:0}.no-print{display:none}}
.page{width:100%;max-width:180mm;margin:0 auto;padding:0}
.header{text-align:center;border-bottom:2.5px solid #000;padding-bottom:8px;margin-bottom:0}
.co-name{font-size:22px;font-weight:bold;letter-spacing:1px;text-transform:uppercase}
.co-sub{font-size:11px;margin-top:2px;color:#222}
.co-addr{font-size:10px;margin-top:3px;color:#333}
.voucher-title{text-align:center;font-size:15px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;border:2px solid #000;padding:5px 0;margin:10px 0 0}
.meta-row{display:flex;justify-content:space-between;border:1px solid #000;border-top:none;padding:5px 10px;font-size:12px}
.body-table{width:100%;border-collapse:collapse;margin-top:0}
.body-table td{border:1px solid #000;padding:7px 10px;font-size:13px;vertical-align:top}
.body-table .lbl{width:38%;font-weight:normal;background:#fafafa}
.body-table .val{font-weight:bold}
.amount-box{border:2px solid #000;padding:6px 10px;font-size:15px;font-weight:bold;text-align:right;margin-top:-1px}
.words-row{border:1px solid #000;border-top:none;padding:6px 10px;font-size:12px;font-style:italic}
.sig-row{display:flex;justify-content:space-between;margin-top:28px;padding-top:10px}
.sig-box{text-align:center;width:30%}
.sig-line{border-top:1px solid #000;padding-top:4px;font-size:11px;margin-top:32px}
.footer-note{font-size:10px;color:#555;text-align:center;margin-top:14px;border-top:1px dashed #aaa;padding-top:6px}
.branch-row{display:flex;justify-content:space-between;font-size:10px;color:#444;margin-top:3px}
</style></head><body>
<div class="page">
  <div class="header">
    <div class="co-name">YASHIKA ASSOCIATES</div>
    <div class="co-sub">GST No.: 29AADFY6275H1ZS &nbsp;&nbsp;&nbsp; PAN No.: AADFY6275H</div>
    <div class="branch-row">
      <span>Head Office: #12, 2nd Cross, Sadashivanagar, Bengaluru – 560080</span>
      <span>Branch: #45, MG Road, Bengaluru – 560001</span>
    </div>
  </div>
  <div class="voucher-title">PAYMENT VOUCHER</div>
  <div class="meta-row">
    <span>Voucher No.: <b>${esc(v.voucherNo)}</b></span>
    <span>Date: <b>${d}</b></span>
  </div>
  <table class="body-table">
    <tr><td class="lbl">Debit To</td><td class="val">${esc(v.debitAccount)} A/c</td></tr>
    <tr><td class="lbl">Paid To</td><td class="val">${esc(v.paidTo)}</td></tr>
    <tr><td class="lbl">Towards</td><td class="val">${esc(v.towards)}</td></tr>
    <tr><td class="lbl">Payment Mode</td><td class="val">${esc((v.paymentType||'').toUpperCase())}${v.cash?.paidBy?' &nbsp;|&nbsp; Paid By: '+esc(v.cash.paidBy):''}</td></tr>
    ${extraRows}
    ${v.notes?`<tr><td class="lbl">Notes</td><td>${esc(v.notes)}</td></tr>`:''}
  </table>
  <div class="amount-box">Rs. ${inr(v.amount)}</div>
  <div class="words-row">In Words: <b>${esc(v.amountInWords||toWords(v.amount))}</b></div>
  <div class="sig-row">
    <div class="sig-box">
      ${v.receiverSignature?`<img src="${v.receiverSignature}" style="height:48px;max-width:140px;display:block;margin:0 auto 4px"/>`:'<div style="height:48px"></div>'}
      <div class="sig-line">Payee's Signature${v.receiverPhone?`<br><span style="font-size:10px;color:#555">Ph: ${esc(v.receiverPhone)}</span>`:''}</div>
    </div>
    <div class="sig-box"><div class="sig-line">Passed By</div></div>
    <div class="sig-box">
      <div style="font-size:11px;font-weight:bold;margin-bottom:2px">For: YASHIKA ASSOCIATES</div>
      <div class="sig-line">Paid By / Authorised</div>
    </div>
  </div>
  <div class="footer-note">This is a computer generated payment voucher.</div>
</div>
<script>window.onload=()=>setTimeout(()=>window.print(),300)</script>
</body></html>`;

  const w=window.open('','_blank');
  w.document.open();w.document.write(html);w.document.close();
}

export function PaymentVouchers(){
  const[rows,setRows]=useState([]);
  const[modal,setModal]=useState(null); // null | 'add' | voucher-object
  const[search,setSearch]=useState('');
  const[filterType,setFilterType]=useState('');
  const[filterFrom,setFilterFrom]=useState('');
  const[filterTo,setFilterTo]=useState('');
  const[n,setN]=useState(0);

  const load=()=>{
    let q='/payment-vouchers?';
    if(filterType)q+='paymentType='+filterType+'&';
    if(filterFrom)q+='from='+filterFrom+'&';
    if(filterTo)q+='to='+filterTo+'&';
    api(q).then(setRows).catch(()=>setRows([]));
  };
  useEffect(load,[n,filterType,filterFrom,filterTo]);

  const del=async v=>{
    if(!confirm('Delete voucher '+v.voucherNo+'?'))return;
    try{await api('/payment-vouchers/'+v._id,'DELETE');setN(x=>x+1);}catch(e){alert(e.message);}
  };

  const filtered=Array.isArray(rows)?rows.filter(r=>{
    if(!search)return true;
    const s=search.toLowerCase();
    return (r.paidTo||'').toLowerCase().includes(s)||(r.voucherNo||'').toLowerCase().includes(s);
  }):[];

  const totals={cash:0,bank:0,upi:0,other:0};
  filtered.forEach(r=>{if(totals[r.paymentType]!==undefined)totals[r.paymentType]+=r.amount||0;});
  const grand=Object.values(totals).reduce((a,b)=>a+b,0);

  const csv=()=>{
    const cols=['voucherNo','date','paidTo','towards','paymentType','amount'];
    const t=[cols,...filtered.map(r=>cols.map(c=>c==='date'?r.date?.slice(0,10):r[c]))].map(r=>r.join(',')).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download='payment-vouchers.csv';a.click();
  };

  const xl=()=>{
    import('xlsx').then(XLSX=>{
      const ws=XLSX.utils.json_to_sheet(filtered.map(r=>({VoucherNo:r.voucherNo,Date:r.date?.slice(0,10),PaidTo:r.paidTo,Towards:r.towards,Type:r.paymentType,Amount:r.amount})));
      const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Vouchers');XLSX.writeFile(wb,'payment-vouchers.xlsx');
    });
  };

  if(modal) return(
    <VoucherForm
      initial={modal==='add'?null:modal}
      onSave={()=>{setModal(null);setN(x=>x+1);}}
      onClose={()=>setModal(null)}
    />
  );

  return(
    <div>
      {/* Top bar */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14,flexWrap:'wrap',gap:8}}>
        <h3 style={{margin:0,fontSize:17,fontWeight:700}}>Payment Vouchers</h3>
        <button className="p" onClick={()=>setModal('add')} style={{background:'#4f46e5',color:'#fff',border:'none',borderRadius:7,padding:'9px 20px',fontWeight:700,fontSize:14,cursor:'pointer',display:'flex',alignItems:'center',gap:6}}>
          + Add Voucher
        </button>
      </div>

      {/* Filters */}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12,alignItems:'center'}}>
        <input placeholder="Search name / voucher no…" value={search} onChange={e=>setSearch(e.target.value)} style={{padding:'6px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,minWidth:200}}/>
        <select value={filterType} onChange={e=>setFilterType(e.target.value)} style={{padding:'6px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13}}>
          <option value="">All Types</option>
          {['cash','bank','upi','other'].map(t=><option key={t} value={t}>{t.toUpperCase()}</option>)}
        </select>
        <input type="date" value={filterFrom} onChange={e=>setFilterFrom(e.target.value)} style={{padding:'6px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13}}/>
        <input type="date" value={filterTo} onChange={e=>setFilterTo(e.target.value)} style={{padding:'6px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13}}/>
        <button onClick={()=>{setFilterType('');setFilterFrom('');setFilterTo('');setSearch('');}} style={{padding:'6px 12px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13,cursor:'pointer'}}>Clear</button>
      </div>

      {/* Summary cards */}
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:14}}>
        {[['Cash',totals.cash,'#16a34a'],['Bank',totals.bank,'#2563eb'],['UPI',totals.upi,'#7c3aed'],['Other',totals.other,'#d97706'],['Total',grand,'#111']].map(([l,v,c])=>(
          <div key={l} style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:8,padding:'8px 16px',minWidth:120}}>
            <div style={{fontSize:11,color:'#6b7280',fontWeight:600}}>{l}</div>
            <div style={{fontSize:16,fontWeight:700,color:c}}>{inr(v)}</div>
          </div>
        ))}
      </div>

      {/* Table toolbar */}
      <div style={{display:'flex',gap:8,marginBottom:8}}>
        <button onClick={xl} style={{padding:'5px 12px',border:'1px solid #d1d5db',borderRadius:5,fontSize:12,cursor:'pointer'}}>⬇ Excel</button>
        <button onClick={csv} style={{padding:'5px 12px',border:'1px solid #d1d5db',borderRadius:5,fontSize:12,cursor:'pointer'}}>⬇ CSV</button>
        <button onClick={()=>window.print()} style={{padding:'5px 12px',border:'1px solid #d1d5db',borderRadius:5,fontSize:12,cursor:'pointer'}}>🖨 Print</button>
      </div>

      {/* Table */}
      <div style={{overflowX:'auto',border:'1px solid #e5e7eb',borderRadius:8}}>
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
          <thead>
            <tr style={{background:'#f1f5f9'}}>
              {['Sl.No','Voucher No','Date','Paid To','Towards','Type','Amount','Actions'].map(h=>(
                <th key={h} style={{padding:'9px 10px',textAlign:'left',fontWeight:700,borderBottom:'2px solid #e5e7eb',whiteSpace:'nowrap'}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length===0&&<tr><td colSpan={8} style={{padding:24,textAlign:'center',color:'#9ca3af'}}>No payment vouchers found.</td></tr>}
            {filtered.map((v,i)=>(
              <tr key={v._id} style={{borderBottom:'1px solid #f1f5f9',background:i%2?'#fafafa':'#fff'}}>
                <td style={{padding:'8px 10px'}}>{i+1}</td>
                <td style={{padding:'8px 10px',fontWeight:600,color:'#4f46e5'}}>{v.voucherNo}</td>
                <td style={{padding:'8px 10px',whiteSpace:'nowrap'}}>{v.date?.slice(0,10)}</td>
                <td style={{padding:'8px 10px'}}>{v.paidTo}</td>
                <td style={{padding:'8px 10px',maxWidth:160,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{v.towards}</td>
                <td style={{padding:'8px 10px'}}>
                  <span style={{padding:'2px 10px',borderRadius:12,fontSize:11,fontWeight:700,background:{'cash':'#dcfce7','bank':'#dbeafe','upi':'#ede9fe','other':'#fef3c7'}[v.paymentType]||'#f3f4f6',color:{'cash':'#15803d','bank':'#1d4ed8','upi':'#6d28d9','other':'#b45309'}[v.paymentType]||'#374151'}}>
                    {(v.paymentType||'').toUpperCase()}
                  </span>
                </td>
                <td style={{padding:'8px 10px',fontWeight:600}}>{inr(v.amount)}</td>
                <td style={{padding:'8px 6px',whiteSpace:'nowrap'}}>
                  <button onClick={()=>setModal(v)} style={{marginRight:4,padding:'3px 10px',fontSize:12,borderRadius:4,border:'1px solid #d1d5db',cursor:'pointer'}}>Edit</button>
                  <button onClick={()=>printPaymentVoucher(v)} style={{marginRight:4,padding:'3px 10px',fontSize:12,borderRadius:4,border:'1px solid #d1d5db',cursor:'pointer',background:'#f0fdf4'}}>Print</button>
                  <button onClick={()=>del(v)} style={{padding:'3px 10px',fontSize:12,borderRadius:4,border:'1px solid #fca5a5',color:'#dc2626',cursor:'pointer',background:'#fff5f5'}}>Del</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
