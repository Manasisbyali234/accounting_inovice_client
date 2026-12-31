import React,{useEffect,useState,useRef} from 'react';
import {api,inr} from './ui.jsx';

const CATS=['Advertisement Expenses','Association Fees','Bank Charges','Bonus Account','Commission','Computer Services Charges','Computer Stationery','Consultation Fees','Conveyance Expenses','Courier & Postage Charges','Depreciation','Diesel for Generator','Donation','Electricity Charges','ESIC Account','Freight Charges','General & Office Expenses','Generator Maintenance','Housekeeping Charges','Insurance','Interest Paid to Bank','Labour Charges/Fees','License & Renewal Fees','Man Power Supply By Contract','Office Expenses','Packing Boxes','Pest Control Charges','Printing & Stationery','Professional Tax','Remuneration to Partners','Rent Account','Repairs & Maintenance','Salary Account','Sales Promotion','Service Charges','Shortage of Goods','Staff Welfare Expenses','Sticker Gumming Charges','Telephone Charges','Travelling Expenses','Vehicle Maintainance','Watch and Ward'];

const COMPANIES=['Aarohi Pest Control','ATC Logistics','Automotive Manufacturers Pvt Ltd','Axis Elevator','Bharti Airtel Ltd','Bill Net Systems','Bliss Innovative Solutions','Blue Cross Laboratories Pvt Ltd','CII Karnataka State Office','Classic Fire Systems','Delhivery Limited','Duro Elevators and Escalators','Global Media','GRL Logistics','Infoland Technologies','Interglobe Aviation Limited Local','JKay Enterprises','Make My Trip (India) Pvt Ltd','MAY Logistics','Medigo Logistics','Microweb Computers','MY Pharma','MY Pharma (HL)','Nataraj Book Mfrs.','Navali Car Accessories','Navaneet Systems','NMD Housekeeping Services','Pampa Services','Premier Agro Electricals','Ratnatraya Marketing Company','Rent to Shri B.C. Athani','Rent to Shri Mohan M Mudkavi','Rent to Shri V S Yavagal HUF','Saanvi Industries','Sagar Pest Control Services','Sai Suchith Pest Control','Shree Lakshmi Security Agency','Shri Sai Roadlines','Siva Total Packaging Solutions','Sudarshan G H & Associates','Swastik Printers','The Professional Couriers','Vaibhav HR Solutions Hub','Vaibhav Solutions Hub','Varsha Autohause','Vega Transport India Pvt Ltd','VRL Logistics Limited','V S Yavagal (Firm)','Yashika Associates','Zenex Animal Health India Pvt Ltd','Zydus Healthcare Limited','Zydus Lifesciences Limited'];

const numWords=n=>{if(!n)return'Zero';const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],b=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];const t=x=>x<20?a[x]:b[Math.floor(x/10)]+(x%10?' '+a[x%10]:'');const c=x=>x>=1e7?t(Math.floor(x/1e7))+' Crore '+(x%1e7?c(x%1e7):''):x>=1e5?t(Math.floor(x/1e5))+' Lakh '+(x%1e5?c(x%1e5):''):x>=1e3?t(Math.floor(x/1e3))+' Thousand '+(x%1e3?c(x%1e3):''):x>=100?a[Math.floor(x/100)]+' Hundred '+(x%100?c(x%100):''):t(x);const i=Math.floor(n),d=Math.round((n-i)*100);return(c(i)||'Zero')+' Rupees'+(d?' and '+t(d)+' Paise':'')+' Only';};

const blankRow=cat=>({category:cat,particulars:'',qty:1,rate:0,amount:0,gstPct:0,cgst:0,sgst:0,igst:0,total:0,remarks:''});

function calcRow(r){
  const amt=+(r.qty||1)*(+r.rate||0)||+r.amount||0;
  const g=+r.gstPct||0;
  const cgst=parseFloat((amt*g/200).toFixed(2));
  const sgst=parseFloat((amt*g/200).toFixed(2));
  const igst=0;
  return {...r,amount:parseFloat(amt.toFixed(2)),cgst,sgst,igst,total:parseFloat((amt+cgst+sgst).toFixed(2))};
}

function CategoryDropdown({selected,onChange}){
  const[open,setOpen]=useState(false);
  const[q,setQ]=useState('');
  const ref=useRef();
  useEffect(()=>{const h=e=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false)};document.addEventListener('mousedown',h);return()=>document.removeEventListener('mousedown',h)},[]);
  const filtered=CATS.filter(c=>c.toLowerCase().includes(q.toLowerCase()));
  const toggle=c=>{const n=selected.includes(c)?selected.filter(x=>x!==c):[...selected,c];onChange(n);};
  return(
    <div ref={ref} style={{position:'relative',marginBottom:12}}>
      <div onClick={()=>setOpen(o=>!o)} style={{border:'1px solid #d1d5db',borderRadius:6,padding:'6px 10px',cursor:'pointer',minHeight:38,display:'flex',flexWrap:'wrap',gap:4,alignItems:'center',background:'#fff'}}>
        {selected.length===0&&<span style={{color:'#9ca3af',fontSize:13}}>Select expense categories…</span>}
        {selected.map(c=>(
          <span key={c} style={{background:'#e0e7ff',color:'#3730a3',borderRadius:4,padding:'2px 6px',fontSize:12,display:'flex',alignItems:'center',gap:4}}>
            {c}<span onClick={e=>{e.stopPropagation();toggle(c)}} style={{cursor:'pointer',fontWeight:700}}>×</span>
          </span>
        ))}
        <span style={{marginLeft:'auto',fontSize:11,color:'#6b7280'}}>{open?'▲':'▼'}</span>
      </div>
      {open&&(
        <div style={{position:'absolute',zIndex:999,top:'100%',left:0,right:0,background:'#fff',border:'1px solid #d1d5db',borderRadius:6,boxShadow:'0 4px 16px rgba(0,0,0,.12)',maxHeight:280,overflowY:'auto'}}>
          <div style={{padding:'6px 8px',borderBottom:'1px solid #f3f4f6',display:'flex',gap:6}}>
            <input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Search categories…" style={{flex:1,border:'1px solid #d1d5db',borderRadius:4,padding:'4px 8px',fontSize:13}}/>
            <button onClick={()=>onChange(CATS)} style={{fontSize:11,padding:'2px 8px'}}>All</button>
            <button onClick={()=>onChange([])} style={{fontSize:11,padding:'2px 8px'}}>Clear</button>
          </div>
          {filtered.map(c=>(
            <label key={c} style={{display:'flex',alignItems:'center',gap:8,padding:'6px 12px',cursor:'pointer',fontSize:13,background:selected.includes(c)?'#f0f4ff':'#fff'}}>
              <input type="checkbox" checked={selected.includes(c)} onChange={()=>toggle(c)}/>
              {c}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

function ExpenseRows({rows,onChange}){
  const upd=(i,k,v)=>{
    const r=[...rows];
    r[i]={...r[i],[k]:v};
    if(['qty','rate','amount','gstPct'].includes(k))r[i]=calcRow(r[i]);
    onChange(r);
  };
  const add=cat=>onChange([...rows,blankRow(cat)]);
  const rem=i=>onChange(rows.filter((_,j)=>j!==i));
  const inp=(i,k,type='text',w=90)=>(
    <input type={type} value={rows[i][k]??''} onChange={e=>upd(i,k,type==='number'?+e.target.value:e.target.value)}
      style={{width:w,padding:'3px 5px',border:'1px solid #d1d5db',borderRadius:4,fontSize:12}}/>
  );
  const cats=[...new Set(rows.map(r=>r.category))];
  return(
    <div style={{overflowX:'auto',marginBottom:12}}>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:12}}>
        <thead>
          <tr style={{background:'#1e3a5f',color:'#fff'}}>
            {['#','Category','Particulars','Qty','Rate','Amount','GST%','CGST','SGST','IGST','Total','Remarks',''].map(h=>(
              <th key={h} style={{padding:'6px 8px',border:'1px solid #2d5a8e',whiteSpace:'nowrap'}}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r,i)=>(
            <tr key={i} style={{background:i%2?'#f8faff':'#fff'}}>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb',textAlign:'center'}}>{i+1}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb',whiteSpace:'nowrap',fontSize:11,color:'#374151'}}>{r.category}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb'}}>{inp(i,'particulars','text',140)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb'}}>{inp(i,'qty','number',55)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb'}}>{inp(i,'rate','number',70)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb'}}>{inp(i,'amount','number',80)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb'}}>{inp(i,'gstPct','number',50)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb',color:'#6b7280'}}>{r.cgst.toFixed(2)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb',color:'#6b7280'}}>{r.sgst.toFixed(2)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb',color:'#6b7280'}}>{r.igst.toFixed(2)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb',fontWeight:600}}>{r.total.toFixed(2)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb'}}>{inp(i,'remarks','text',100)}</td>
              <td style={{padding:'4px 6px',border:'1px solid #e5e7eb',textAlign:'center'}}>
                <button onClick={()=>add(r.category)} style={{marginRight:4,fontSize:11,padding:'1px 6px'}}>+</button>
                <button onClick={()=>rem(i)} style={{fontSize:11,padding:'1px 6px',color:'#dc2626'}}>×</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Totals({rows,otherCharges,setOtherCharges}){
  const sub=rows.reduce((t,r)=>t+r.amount,0);
  const cgst=rows.reduce((t,r)=>t+r.cgst,0);
  const sgst=rows.reduce((t,r)=>t+r.sgst,0);
  const igst=rows.reduce((t,r)=>t+r.igst,0);
  const grand=sub+cgst+sgst+igst+(+otherCharges||0);
  return(
    <div style={{display:'flex',justifyContent:'flex-end',marginBottom:12}}>
      <table style={{borderCollapse:'collapse',fontSize:13,minWidth:280}}>
        <tbody>
          {[['Subtotal',sub],['CGST',cgst],['SGST',sgst],['IGST',igst]].map(([l,v])=>(
            <tr key={l}><td style={{padding:'4px 12px',border:'1px solid #e5e7eb'}}>{l}</td><td style={{padding:'4px 12px',border:'1px solid #e5e7eb',textAlign:'right'}}>{inr(v)}</td></tr>
          ))}
          <tr>
            <td style={{padding:'4px 12px',border:'1px solid #e5e7eb'}}>Other Charges</td>
            <td style={{padding:'4px 12px',border:'1px solid #e5e7eb'}}>
              <input type="number" value={otherCharges} onChange={e=>setOtherCharges(+e.target.value)} style={{width:90,padding:'2px 4px',border:'1px solid #d1d5db',borderRadius:4,fontSize:12}}/>
            </td>
          </tr>
          <tr style={{background:'#1e3a5f',color:'#fff',fontWeight:700}}>
            <td style={{padding:'6px 12px',border:'1px solid #2d5a8e'}}>Grand Total</td>
            <td style={{padding:'6px 12px',border:'1px solid #2d5a8e',textAlign:'right'}}>{inr(grand)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function buildBillHTML(bill,settings){
  const sub=bill.items.reduce((t,r)=>t+r.amount,0);
  const cgst=bill.items.reduce((t,r)=>t+r.cgst,0);
  const sgst=bill.items.reduce((t,r)=>t+r.sgst,0);
  const igst=bill.items.reduce((t,r)=>t+r.igst,0);
  const grand=sub+cgst+sgst+igst+(+bill.otherCharges||0);
  const billDate=bill.billDate?.slice?.(0,10)||new Date().toISOString().slice(0,10);
  const coName=esc(settings.company||bill.companyName||'');
  const coAddr=esc(settings.address||'');
  const coGstin=esc(settings.gstin||'');
  const sigName=esc(bill.signedBy||'Authorised Signatory');
  const sigDate=esc(bill.updatedAt?new Date(bill.updatedAt).toLocaleDateString('en-IN'):'');
  const itemRows=bill.items.map((r,i)=>`
    <tr>
      <td class="c">${i+1}</td>
      <td>${esc(r.category)}</td>
      <td>${esc(r.particulars)}</td>
      <td class="c">${r.qty}</td>
      <td class="r">${(+r.rate).toFixed(2)}</td>
      <td class="r">${(+r.amount).toFixed(2)}</td>
      <td class="c">${r.gstPct}%</td>
      <td class="r">${(+r.cgst).toFixed(2)}</td>
      <td class="r">${(+r.sgst).toFixed(2)}</td>
      <td class="r">${(+r.igst).toFixed(2)}</td>
      <td class="r b">${(+r.total).toFixed(2)}</td>
    </tr>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Reimbursement Bill ${esc(bill.billNumber)}</title>
<style>
@page{size:A4 portrait;margin:15mm 12mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Arial,sans-serif;font-size:11px;color:#111}
.invoice{border:1.5px solid #222;padding:0}
/* Header */
.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px solid #222;padding:10px 14px}
.co-name{font-size:16px;font-weight:700;letter-spacing:.3px}
.co-sub{font-size:10px;color:#333;margin-top:2px}
.bill-title{font-size:14px;font-weight:700;border:2px solid #222;padding:5px 16px;text-align:center;letter-spacing:1px}
/* Info grid */
.info-grid{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #222}
.info-col{padding:8px 12px}
.info-col+.info-col{border-left:1px solid #222}
.info-row{display:flex;gap:4px;margin-bottom:3px;font-size:11px}
.lbl{font-weight:700;min-width:108px;color:#222}
/* Table */
table{width:100%;border-collapse:collapse}
th,td{border:1px solid #888;padding:4px 6px;font-size:10px}
thead th{background:#1e3a5f;color:#fff;font-size:10px;white-space:nowrap}
.c{text-align:center}.r{text-align:right}.b{font-weight:700}
/* Totals */
.totals-wrap{display:flex;justify-content:flex-end;border-top:1px solid #222}
.totals{border-collapse:collapse;min-width:240px}
.totals td{border:1px solid #aaa;padding:4px 10px;font-size:11px}
.totals .grand{background:#1e3a5f;color:#fff;font-weight:700}
/* Words */
.words{border-top:1px solid #222;padding:6px 12px;font-size:11px}
/* Footer */
.footer{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #222;padding:8px 14px;margin-top:4px}
.sig-box{text-align:center;min-width:180px}
.sig-line{border-top:1px solid #555;margin-top:28px;padding-top:4px;font-size:10px;color:#333}
@media print{@page{size:A4 portrait;margin:15mm 12mm}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<div class="invoice">

<div class="hdr">
  <div>
    <div class="co-name">${coName}</div>
    ${coAddr?`<div class="co-sub">${coAddr}</div>`:''}
    ${coGstin?`<div class="co-sub">GSTIN: ${coGstin}</div>`:''}
  </div>
  <div class="bill-title">REIMBURSEMENT BILL</div>
</div>

<div class="info-grid">
  <div class="info-col">
    <div class="info-row"><span class="lbl">Bill Number:</span><span>${esc(bill.billNumber)}</span></div>
    <div class="info-row"><span class="lbl">Bill Date:</span><span>${billDate}</span></div>
    <div class="info-row"><span class="lbl">Vendor Name:</span><span>${esc(bill.vendorName)}</span></div>
    <div class="info-row"><span class="lbl">Vendor Address:</span><span>${esc(bill.vendorAddress)}</span></div>
    <div class="info-row"><span class="lbl">GSTIN:</span><span>${esc(bill.gstin)}</span></div>
    <div class="info-row"><span class="lbl">Contact:</span><span>${esc(bill.contactNumber)}</span></div>
  </div>
  <div class="info-col">
    <div class="info-row"><span class="lbl">Reference No:</span><span>${esc(bill.referenceNumber)}</span></div>
    <div class="info-row"><span class="lbl">Billing Period:</span><span>${esc(bill.billingPeriod)}</span></div>
    <div class="info-row"><span class="lbl">Department:</span><span>${esc(bill.department)}</span></div>
    <div class="info-row"><span class="lbl">Description:</span><span>${esc(bill.description)}</span></div>
  </div>
</div>

<table>
  <thead><tr>
    <th style="width:28px">#</th>
    <th style="width:18%">Expense Category</th>
    <th>Particulars</th>
    <th style="width:32px">Qty</th>
    <th style="width:52px">Rate</th>
    <th style="width:58px">Amount</th>
    <th style="width:38px">GST%</th>
    <th style="width:52px">CGST</th>
    <th style="width:52px">SGST</th>
    <th style="width:52px">IGST</th>
    <th style="width:62px">Total</th>
  </tr></thead>
  <tbody>${itemRows}</tbody>
</table>

<div class="totals-wrap">
  <table class="totals">
    <tr><td>Subtotal</td><td class="r">&#8377;${sub.toFixed(2)}</td></tr>
    <tr><td>CGST</td><td class="r">&#8377;${cgst.toFixed(2)}</td></tr>
    <tr><td>SGST</td><td class="r">&#8377;${sgst.toFixed(2)}</td></tr>
    <tr><td>IGST</td><td class="r">&#8377;${igst.toFixed(2)}</td></tr>
    ${bill.otherCharges?`<tr><td>Other Charges</td><td class="r">&#8377;${(+bill.otherCharges).toFixed(2)}</td></tr>`:''}
    <tr class="grand"><td>Grand Total</td><td class="r">&#8377;${grand.toFixed(2)}</td></tr>
  </table>
</div>

<div class="words"><b>Amount in Words:</b> ${esc(numWords(grand))}</div>

<div class="footer">
  <div style="font-size:10px;color:#555">Generated by Accounting System</div>
  <div class="sig-box">
    ${sigDate?`<div style="font-size:10px;color:#444;margin-bottom:2px">${sigDate}</div>`:''}
    <div class="sig-line">${sigName}<br/>Authorised Signatory</div>
  </div>
</div>

</div>
</body></html>`;
}

const emptyForm={companyName:'',vendorName:'',vendorAddress:'',gstin:'',contactNumber:'',referenceNumber:'',billingPeriod:'',description:'',department:''};

function RmbFld({label,fieldKey,type,opts,value,onChange}){
  return(
    <div style={{display:'flex',flexDirection:'column',gap:2,flex:1,minWidth:180}}>
      <label style={{fontSize:11,fontWeight:600,color:'#374151'}}>{label}</label>
      {opts
        ?<select value={value} onChange={e=>onChange(e.target.value)} style={{padding:'5px 8px',border:'1px solid #d1d5db',borderRadius:4,fontSize:13}}>
            <option value="">Select…</option>{opts.map(o=><option key={o}>{o}</option>)}
          </select>
        :<input type={type} value={value} onChange={e=>onChange(e.target.value)} style={{padding:'5px 8px',border:'1px solid #d1d5db',borderRadius:4,fontSize:13}}/>
      }
    </div>
  );
}

export function ReimbursementBill(){
  const[view,setView]=useState('list');
  const[bills,setBills]=useState([]);
  const[form,setForm]=useState(emptyForm);
  const[cats,setCats]=useState([]);
  const[rows,setRows]=useState([]);
  const[otherCharges,setOtherCharges]=useState(0);
  const[editId,setEditId]=useState(null);
  const[settings,setSettings]=useState({});
  const[err,setErr]=useState('');

  useEffect(()=>{
    api('/reimbursement-bills').then(setBills).catch(()=>{});
    api('/settings').then(setSettings).catch(()=>{});
  },[view]);

  const onCatChange=sel=>{
    setCats(sel);
    setRows(prev=>{
      const keep=prev.filter(r=>sel.includes(r.category));
      const add=sel.filter(c=>!prev.some(r=>r.category===c)).map(blankRow);
      return [...keep,...add];
    });
  };

  const fld=(k,label,type='text',opts=null)=>(
    <RmbFld label={label} fieldKey={k} type={type} opts={opts} value={form[k]||''} onChange={v=>setForm(f=>({...f,[k]:v}))}/>
  );

  const sub=rows.reduce((t,r)=>t+r.amount,0);
  const cgst=rows.reduce((t,r)=>t+r.cgst,0);
  const sgst=rows.reduce((t,r)=>t+r.sgst,0);
  const igst=rows.reduce((t,r)=>t+r.igst,0);
  const grand=sub+cgst+sgst+igst+(+otherCharges||0);

  const payload=()=>({...form,items:rows,otherCharges,subtotal:sub,totalCgst:cgst,totalSgst:sgst,totalIgst:igst,grandTotal:grand});

  const saveDraft=async()=>{
    try{
      if(editId){await api('/reimbursement-bills/'+editId,'PUT',payload());}
      else{const b=await api('/reimbursement-bills','POST',payload());setEditId(b._id);}
      alert('Saved as draft');setView('list');
    }catch(e){setErr(e.message);}
  };

  const generate=async()=>{
    try{
      let id=editId;
      if(!id){const b=await api('/reimbursement-bills','POST',payload());id=b._id;setEditId(id);}
      else{await api('/reimbursement-bills/'+id,'PUT',payload());}
      const signed=await api('/reimbursement-bills/'+id+'/sign','POST');
      const bill={...payload(),...signed,billNumber:signed.billNumber||editId};
      const html=buildBillHTML(bill,settings);
      const w=window.open('');w.document.open();w.document.write(html);w.document.close();
      setTimeout(()=>w.print(),400);
      setView('list');
    }catch(e){setErr(e.message);}
  };

  const previewBill=async(b)=>{
    const full=await api('/reimbursement-bills/'+b._id);
    const html=buildBillHTML(full,settings);
    const w=window.open('');w.document.open();w.document.write(html);w.document.close();
  };

  const editBill=async(b)=>{
    const full=await api('/reimbursement-bills/'+b._id);
    setForm({companyName:full.companyName||'',vendorName:full.vendorName||'',vendorAddress:full.vendorAddress||'',gstin:full.gstin||'',contactNumber:full.contactNumber||'',referenceNumber:full.referenceNumber||'',billingPeriod:full.billingPeriod||'',description:full.description||'',department:full.department||''});
    const r=full.items||[];setRows(r);setCats([...new Set(r.map(x=>x.category))]);
    setOtherCharges(full.otherCharges||0);setEditId(full._id);setView('form');
  };

  const delBill=async id=>{if(!confirm('Delete?'))return;try{await api('/reimbursement-bills/'+id,'DELETE');setBills(b=>b.filter(x=>x._id!==id));}catch(e){alert(e.message);}};

  const newBill=()=>{setForm(emptyForm);setCats([]);setRows([]);setOtherCharges(0);setEditId(null);setErr('');setView('form');};

  if(view==='list') return(
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
        <h3 style={{margin:0}}>Reimbursement Bills</h3>
        <button className="p" onClick={newBill}>+ New Bill</button>
      </div>
      {bills.length===0?<p>No bills yet.</p>:(
        <div className="table-wrap">
          <table><thead><tr><th>Bill No</th><th>Date</th><th>Company</th><th>Vendor</th><th>Grand Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{bills.map(b=>(
            <tr key={b._id}>
              <td>{b.billNumber}</td>
              <td>{b.billDate?.slice(0,10)}</td>
              <td>{b.companyName}</td>
              <td>{b.vendorName}</td>
              <td>{inr(b.grandTotal)}</td>
              <td><span style={{background:b.status==='generated'?'#d1fae5':'#fef3c7',color:b.status==='generated'?'#065f46':'#92400e',borderRadius:4,padding:'2px 8px',fontSize:11}}>{b.status}</span></td>
              <td style={{display:'flex',gap:4,flexWrap:'wrap'}}>
                <button onClick={()=>previewBill(b)}>Preview</button>
                <button onClick={()=>editBill(b)}>Edit</button>
                <button onClick={()=>delBill(b._id)} style={{color:'#dc2626'}}>Delete</button>
              </td>
            </tr>
          ))}</tbody></table>
        </div>
      )}
    </div>
  );

  return(
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
        <h3 style={{margin:0}}>{editId?'Edit':'New'} Reimbursement Bill</h3>
        <button onClick={()=>setView('list')}>← Back to list</button>
      </div>
      {err&&<p style={{color:'#dc2626',marginBottom:8}}>{err}</p>}

      <div className="card" style={{marginBottom:12}}>
        <div className="card-label">Company / Vendor Details</div>
        <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:8}}>
          {fld('companyName','Company Name','text',COMPANIES)}
          {fld('vendorName','Vendor Name')}
          {fld('vendorAddress','Vendor Address')}
          {fld('gstin','GSTIN')}
          {fld('contactNumber','Contact Number')}
        </div>
      </div>

      <div className="card" style={{marginBottom:12}}>
        <div className="card-label">Bill Details</div>
        <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:8}}>
          {fld('referenceNumber','Reference Number')}
          {fld('billingPeriod','Billing Period')}
          {fld('description','Description / Purpose')}
          {fld('department','Department / Branch')}
        </div>
      </div>

      <div className="card" style={{marginBottom:12}}>
        <div className="card-label">Expense Categories</div>
        <div style={{marginTop:8}}>
          <CategoryDropdown selected={cats} onChange={onCatChange}/>
        </div>
      </div>

      {rows.length>0&&(
        <div className="card" style={{marginBottom:12}}>
          <div className="card-label">Expense Entry Details</div>
          <div style={{marginTop:8}}>
            <ExpenseRows rows={rows} onChange={setRows}/>
            <Totals rows={rows} otherCharges={otherCharges} setOtherCharges={setOtherCharges}/>
            <div style={{background:'#f0f9ff',border:'1px solid #bae6fd',borderRadius:4,padding:'6px 12px',fontSize:13}}>
              <b>Amount in Words:</b> {numWords(grand)}
            </div>
          </div>
        </div>
      )}

      <div style={{display:'flex',gap:10,marginTop:14,flexWrap:'wrap'}}>
        <button className="p" onClick={saveDraft}>💾 Save as Draft</button>
        <button className="p" onClick={generate} style={{background:'#065f46'}}>🖨 Generate &amp; Print Bill</button>
        <button onClick={()=>setView('list')}>Cancel</button>
      </div>
    </div>
  );
}
