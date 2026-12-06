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

const MODAL_STYLE={position:'fixed',inset:0,background:'rgba(0,0,0,.45)',zIndex:1000,display:'flex',alignItems:'flex-start',justifyContent:'center',overflowY:'auto',padding:'24px 12px'};
const BOX={background:'#fff',borderRadius:10,padding:28,width:'100%',maxWidth:680,boxShadow:'0 8px 32px rgba(0,0,0,.18)'};
const ROW={display:'flex',gap:12,flexWrap:'wrap',marginBottom:12};
const FLD={display:'flex',flexDirection:'column',gap:4,flex:1,minWidth:180};
const LBL={fontSize:12,fontWeight:600,color:'#374151'};
const INP={padding:'7px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:14,width:'100%',boxSizing:'border-box'};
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

const EMPTY={paidTo:'',debitAccount:'',towards:'',date:today(),amount:'',amountInWords:'',paymentType:'cash',notes:''};

function VoucherModal({initial,onSave,onClose}){
  const[f,setF]=useState(initial||EMPTY);
  const[cash,setCash]=useState(initial?.cash||{});
  const[bank,setBank]=useState(initial?.bank||{});
  const[upi,setUpi]=useState(initial?.upi||{});
  const[other,setOther]=useState(initial?.other||{});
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
      if(initial?._id){await api('/payment-vouchers/'+initial._id,'PUT',fd,true);}
      else{await api('/payment-vouchers','POST',fd,true);}
      onSave();
    }catch(x){setErr(x.message);}
    finally{setSaving(false);}
  };

  return(
    <div style={MODAL_STYLE} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div style={BOX}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
          <h3 style={{margin:0,fontSize:18}}>{initial?._id?'Edit Voucher':'Add Payment Voucher'}</h3>
          <button onClick={onClose} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#6b7280'}}>×</button>
        </div>
        <form onSubmit={submit}>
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
            <Field label="Amount in Words"><input style={INP} value={f.amountInWords} onChange={upd('amountInWords')} placeholder="Auto-filled"/></Field>
          </div>
          <div style={{...FLD,marginBottom:12}}>
            <label style={LBL}>Payment Type *</label>
            <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:4}}>
              {['cash','bank','upi','other'].map(t=>(
                <label key={t} style={{display:'flex',alignItems:'center',gap:6,cursor:'pointer',padding:'6px 14px',borderRadius:20,border:'2px solid '+(f.paymentType===t?'#4f46e5':'#d1d5db'),background:f.paymentType===t?'#eef2ff':'#fff',fontWeight:f.paymentType===t?700:400,fontSize:14}}>
                  <input type="radio" name="paymentType" value={t} checked={f.paymentType===t} onChange={upd('paymentType')} style={{display:'none'}}/>{t.toUpperCase()}
                </label>
              ))}
            </div>
          </div>
          {f.paymentType==='cash'&&<CashFields v={cash} set={setCash}/>}
          {f.paymentType==='bank'&&<BankFields v={bank} set={setBank}/>}
          {f.paymentType==='upi'&&<UpiFields v={upi} set={setUpi}/>}
          {f.paymentType==='other'&&<OtherFields v={other} set={setOther}/>}
          <Field label="Notes / Description">
            <textarea style={{...INP,height:56}} value={f.notes} onChange={upd('notes')}/>
          </Field>
          {err&&<p style={{color:'#dc2626',margin:'8px 0',fontSize:13}}>{err}</p>}
          <div style={{display:'flex',gap:10,marginTop:16,justifyContent:'flex-end'}}>
            <button type="button" onClick={onClose} style={{padding:'8px 20px',borderRadius:6,border:'1px solid #d1d5db',background:'#fff',cursor:'pointer'}}>Cancel</button>
            <button type="submit" className="p" disabled={saving} style={{padding:'8px 24px'}}>{saving?'Saving…':'Save Voucher'}</button>
          </div>
        </form>
      </div>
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
    <div class="sig-box"><div class="sig-line">Payee's Signature</div></div>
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

      {/* Modal */}
      {modal&&(
        <VoucherModal
          initial={modal==='add'?null:modal}
          onSave={()=>{setModal(null);setN(x=>x+1);}}
          onClose={()=>setModal(null)}
        />
      )}
    </div>
  );
}
