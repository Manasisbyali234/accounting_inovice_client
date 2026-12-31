import React,{useEffect,useState,useCallback} from 'react';
import {api,inr,today} from './ui.jsx';
import * as XLSX from 'xlsx';

/* ── helpers ── */
const fmt=d=>d?new Date(d).toISOString().slice(0,10):'';
const n=v=>+(v||0);

const TDS_SECTIONS=[
  {value:'194A',label:'194A – Interest',rate:10},
  {value:'194C',label:'194C – Contractor',rate:1},
  {value:'194D',label:'194D – Insurance',rate:5},
  {value:'194H',label:'194H – Commission/Brokerage',rate:5},
  {value:'194I',label:'194I – Rent',rate:10},
  {value:'194J',label:'194J – Professional/Technical',rate:10},
  {value:'194Q',label:'194Q – Purchase of Goods',rate:0.1},
  {value:'194R',label:'194R – Perquisites',rate:10},
  {value:'Other',label:'Other',rate:0},
];

function badge(v,yes){
  const ok=v===yes;
  const partial=v==='partially_deducted';
  return <span className="badge" style={{background:ok?'#dcfce7':partial?'#dbeafe':'#fef9c3',color:ok?'#15803d':partial?'#1d4ed8':'#a16207'}}>{v}</span>;
}

function exportXlsx(rows,name){
  const ws=XLSX.utils.json_to_sheet(rows);
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,ws,name);
  XLSX.writeFile(wb,name+'.xlsx');
}
function exportCsv(rows,name){
  if(!rows.length)return;
  const keys=Object.keys(rows[0]);
  const csv=[keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv]));a.download=name+'.csv';a.click();
}

/* ── Modal ── */
function Modal({title,onClose,children,wide}){
  return(
    <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.5)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
      <div style={{background:'#fff',borderRadius:12,padding:24,width:'100%',maxWidth:wide?860:680,maxHeight:'92vh',overflowY:'auto',boxShadow:'0 8px 40px rgba(0,0,0,.2)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
          <h3 style={{margin:0,fontSize:16,fontWeight:700}}>{title}</h3>
          <button onClick={onClose} style={{background:'none',border:'none',fontSize:22,cursor:'pointer',color:'#64748b',lineHeight:1}}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ── Field row helper ── */
function Field({label,children}){
  return(
    <div>
      <label style={{fontSize:12,fontWeight:600,color:'#64748b',display:'block',marginBottom:3}}>{label}</label>
      {children}
    </div>
  );
}

/* ── Summary cards ── */
function Cards({items}){
  return(
    <div className="cards" style={{marginBottom:16}}>
      {items.map(({label,value,warn})=>(
        <div key={label} className={`card${warn?' warn':''}`}>
          <div className="card-label">{label}</div>
          <b>{typeof value==='number'?inr(value):value}</b>
        </div>
      ))}
    </div>
  );
}

/* ── Filters bar ── */
function Filters({value,onChange,statusLabel,statusOpts}){
  const s=k=>e=>onChange({...value,[k]:e.target.value});
  return(
    <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:14,background:'#fff',padding:'12px 14px',borderRadius:10,border:'1px solid #e2e6f0'}}>
      <input type="date" value={value.from||''} onChange={s('from')} style={{minWidth:130}} title="From date"/>
      <input type="date" value={value.to||''} onChange={s('to')} style={{minWidth:130}} title="To date"/>
      <input placeholder="Search invoice / party / GSTIN / PAN…" value={value.search||''} onChange={s('search')} style={{minWidth:200,flex:1}}/>
      {statusOpts&&(
        <select value={value.status||''} onChange={s('status')} style={{minWidth:140}}>
          <option value="">{statusLabel||'All Status'}</option>
          {statusOpts.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
      <button onClick={()=>onChange({})}>Clear</button>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   COMPANY TAX CONFIG
   ════════════════════════════════════════════════════════════ */
export function CompanyTaxConfig(){
  const[configs,setConfigs]=useState([]);
  const[modal,setModal]=useState(null); // null | 'add' | row
  const[form,setForm]=useState({companyName:'',gstin:'',pan:'',gstRate:18,cgstRate:9,sgstRate:9,igstRate:0,tdsApplicable:false,notes:''});
  const[tdsRows,setTdsRows]=useState([]);
  const[err,setErr]=useState('');

  const load=useCallback(()=>api('/tax/company-configs').then(setConfigs).catch(()=>{}),[]);
  useEffect(()=>{load();},[load]);

  const openAdd=()=>{
    setForm({companyName:'',gstin:'',pan:'',gstRate:18,cgstRate:9,sgstRate:9,igstRate:0,tdsApplicable:false,notes:''});
    setTdsRows([]);setErr('');setModal('add');
  };
  const openEdit=cfg=>{
    setForm({...cfg,tdsApplicable:!!cfg.tdsApplicable});
    setTdsRows(cfg.tdsEntries||[]);setErr('');setModal(cfg);
  };

  const addTdsRow=()=>setTdsRows(r=>[...r,{section:'194J',rate:10,description:'',threshold:0}]);
  const updTds=(i,k,v)=>setTdsRows(r=>r.map((x,j)=>j===i?{...x,[k]:v}:x));
  const delTds=i=>setTdsRows(r=>r.filter((_,j)=>j!==i));

  const save=async()=>{
    setErr('');
    try{
      const body={...form,tdsEntries:JSON.stringify(tdsRows)};
      if(modal==='add') await api('/tax/company-configs','POST',body);
      else await api('/tax/company-configs/'+modal._id,'PUT',body);
      await load();setModal(null);
    }catch(e){setErr(e.message);}
  };

  const del=async id=>{
    if(!confirm('Delete this company config?'))return;
    try{await api('/tax/company-configs/'+id,'DELETE');await load();}catch(e){alert(e.message);}
  };

  const sf=k=>e=>setForm(f=>({...f,[k]:e.target.type==='checkbox'?e.target.checked:e.target.value}));

  return(
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
        <h3 style={{margin:0,fontSize:17,fontWeight:700}}>Company Tax Configuration</h3>
        <button className="p" onClick={openAdd}>+ Add Company</button>
      </div>
      <p style={{marginBottom:14,color:'#64748b',fontSize:13}}>
        Configure GST rates and TDS sections per company. These settings auto-fill when you add GST/TDS entries — you can still override any value manually.
      </p>

      <div className="table-wrap">
        <table>
          <thead><tr><th>Company</th><th>GSTIN</th><th>PAN</th><th>GST%</th><th>CGST%</th><th>SGST%</th><th>IGST%</th><th>TDS?</th><th>TDS Sections</th><th>Actions</th></tr></thead>
          <tbody>
            {configs.length===0&&<tr><td colSpan={10} style={{textAlign:'center',color:'#94a3b8',padding:24}}>No companies configured yet</td></tr>}
            {configs.map(c=>(
              <tr key={c._id}>
                <td style={{fontWeight:600}}>{c.companyName}</td>
                <td>{c.gstin||'—'}</td>
                <td>{c.pan||'—'}</td>
                <td>{c.gstRate}%</td>
                <td>{c.cgstRate}%</td>
                <td>{c.sgstRate}%</td>
                <td>{c.igstRate}%</td>
                <td>{c.tdsApplicable?<span style={{color:'#15803d',fontWeight:600}}>Yes</span>:'No'}</td>
                <td style={{fontSize:12}}>{(c.tdsEntries||[]).map(t=>`${t.section}@${t.rate}%`).join(', ')||'—'}</td>
                <td>
                  <button onClick={()=>openEdit(c)}>Edit</button>
                  <button onClick={()=>del(c._id)}>Del</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal&&(
        <Modal title={modal==='add'?'Add Company Tax Config':'Edit — '+modal.companyName} onClose={()=>setModal(null)} wide>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:10,marginBottom:16}}>
            <Field label="Company Name"><input value={form.companyName} onChange={sf('companyName')} style={{width:'100%'}} placeholder="Company name"/></Field>
            <Field label="GSTIN"><input value={form.gstin} onChange={sf('gstin')} style={{width:'100%'}} placeholder="22AAAAA0000A1Z5"/></Field>
            <Field label="PAN"><input value={form.pan} onChange={sf('pan')} style={{width:'100%'}} placeholder="AAAAA0000A"/></Field>
            <Field label="GST Rate %"><input type="number" value={form.gstRate} onChange={sf('gstRate')} style={{width:'100%'}}/></Field>
            <Field label="CGST Rate %"><input type="number" value={form.cgstRate} onChange={sf('cgstRate')} style={{width:'100%'}}/></Field>
            <Field label="SGST Rate %"><input type="number" value={form.sgstRate} onChange={sf('sgstRate')} style={{width:'100%'}}/></Field>
            <Field label="IGST Rate %"><input type="number" value={form.igstRate} onChange={sf('igstRate')} style={{width:'100%'}}/></Field>
            <Field label="TDS Applicable">
              <label style={{display:'flex',alignItems:'center',gap:8,marginTop:6,cursor:'pointer'}}>
                <input type="checkbox" checked={!!form.tdsApplicable} onChange={sf('tdsApplicable')} style={{width:16,height:16}}/>
                <span style={{fontSize:13}}>Yes, TDS applies</span>
              </label>
            </Field>
            <Field label="Notes" ><input value={form.notes} onChange={sf('notes')} style={{width:'100%'}} placeholder="Optional notes"/></Field>
          </div>

          {form.tdsApplicable&&(
            <div style={{marginBottom:16}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                <span style={{fontWeight:600,fontSize:13}}>TDS Sections for this company</span>
                <button onClick={addTdsRow}>+ Add Section</button>
              </div>
              {tdsRows.length===0&&<p style={{fontSize:12,color:'#94a3b8'}}>No TDS sections added. Click "+ Add Section".</p>}
              {tdsRows.map((t,i)=>(
                <div key={i} style={{display:'grid',gridTemplateColumns:'1fr 80px 1fr 100px 36px',gap:8,marginBottom:8,alignItems:'end'}}>
                  <Field label={i===0?'Section':''}>
                    <select value={t.section} onChange={e=>updTds(i,'section',e.target.value)} style={{width:'100%'}}>
                      {TDS_SECTIONS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </Field>
                  <Field label={i===0?'Rate %':''}>
                    <input type="number" value={t.rate} onChange={e=>updTds(i,'rate',e.target.value)} style={{width:'100%'}}/>
                  </Field>
                  <Field label={i===0?'Description':''}>
                    <input value={t.description} onChange={e=>updTds(i,'description',e.target.value)} style={{width:'100%'}} placeholder="e.g. Professional fees"/>
                  </Field>
                  <Field label={i===0?'Threshold ₹':''}>
                    <input type="number" value={t.threshold} onChange={e=>updTds(i,'threshold',e.target.value)} style={{width:'100%'}}/>
                  </Field>
                  <div style={{paddingBottom:2}}>
                    <button onClick={()=>delTds(i)} style={{color:'#dc2626',padding:'7px 10px'}}>×</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {err&&<p className="err" style={{marginBottom:8}}>{err}</p>}
          <div style={{display:'flex',gap:8}}>
            <button className="p" onClick={save}>Save</button>
            <button onClick={()=>setModal(null)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   GST MANUAL ENTRY FORM  (used by GstReceived + GstPayable)
   ════════════════════════════════════════════════════════════ */
function GstEntryForm({mode,configs,onSave,onClose,initial}){
  // mode: 'received' | 'payable'
  const isRec=mode==='received';
  const[v,setV]=useState({
    invoiceNumber:'',invoiceDate:today(),
    customerName:'',supplierName:'',gstin:'',supplierGstin:'',
    taxableAmount:'',cgst:'',sgst:'',igst:'',totalGst:'',invoiceTotal:'',
    paymentStatus:isRec?'pending':'pending',
    file:null,
    ...initial
  });
  const[err,setErr]=useState('');
  const[selCompany,setSelCompany]=useState('');
  const[fillMode,setFillMode]=useState('auto'); // 'auto' | 'manual'
  const[manualCompanyName,setManualCompanyName]=useState('');
  const[parties,setParties]=useState([]);
  useEffect(()=>{api('/parties').then(setParties).catch(()=>{})},[]);

  // when company selected, auto-fill rates
  const applyCompany=cfg=>{
    if(!cfg)return;
    setSelCompany(cfg._id);
    const taxable=n(v.taxableAmount);
    const cgst=+(cfg.cgstRate||0);
    const sgst=+(cfg.sgstRate||0);
    const igst=+(cfg.igstRate||0);
    const cAmt=taxable?+(taxable*cgst/100).toFixed(2):cgst;
    const sAmt=taxable?+(taxable*sgst/100).toFixed(2):sgst;
    const iAmt=taxable?+(taxable*igst/100).toFixed(2):igst;
    const totalGst=+(cAmt+sAmt+iAmt).toFixed(2);
    setV(prev=>({
      ...prev,
      gstin:isRec?(cfg.gstin||prev.gstin):prev.gstin,
      supplierGstin:!isRec?(cfg.gstin||prev.supplierGstin):prev.supplierGstin,
      cgst:cAmt||cgst,sgst:sAmt||sgst,igst:iAmt||igst,
      totalGst,
      invoiceTotal:taxable?+(taxable+totalGst).toFixed(2):prev.invoiceTotal
    }));
  };

  const set=k=>e=>{
    const val=e.target.type==='file'?e.target.files[0]:e.target.value;
    setV(prev=>{
    const next={...prev,[k]:val};
    // auto-recalc when taxable changes
    if(k==='taxableAmount'){
      const t=n(val);
      const cg=n(next.cgst);const sg=n(next.sgst);const ig=n(next.igst);
      // if rates look like percentages (<=100), recalc amounts
      const cfg=configs.find(c=>c._id===selCompany);
      if(cfg){
        const ca=+(t*n(cfg.cgstRate)/100).toFixed(2);
        const sa=+(t*n(cfg.sgstRate)/100).toFixed(2);
        const ia=+(t*n(cfg.igstRate)/100).toFixed(2);
        const tg=+(ca+sa+ia).toFixed(2);
        return {...next,cgst:ca,sgst:sa,igst:ia,totalGst:tg,invoiceTotal:+(t+tg).toFixed(2)};
      }
    }
    if(['cgst','sgst','igst'].includes(k)){
      const tg=+(n(next.cgst)+n(next.sgst)+n(next.igst)).toFixed(2);
      return {...next,totalGst:tg,invoiceTotal:+(n(next.taxableAmount)+tg).toFixed(2)};
    }
    return next;
  });
  };

  const save=async()=>{
    setErr('');
    try{
      const fd=new FormData();
      Object.entries(v).forEach(([k,val])=>{if(val!==null&&val!==undefined&&val!=='')fd.append(k,val);});
      await onSave(fd);
      onClose();
    }catch(e){setErr(e.message);}
  };

  return(
    <div>
      {/* Company selector / manual toggle */}
      <div style={{background:'#f8fafc',border:'1px solid #e2e6f0',borderRadius:8,padding:'10px 14px',marginBottom:16}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:fillMode==='auto'?10:0,flexWrap:'wrap'}}>
          <span style={{fontSize:12,fontWeight:600,color:'#64748b'}}>Fill method:</span>
          <div style={{display:'flex',background:'#e2e8f0',borderRadius:8,padding:3,gap:2}}>
            <button type="button" onClick={()=>setFillMode('auto')} style={{padding:'4px 14px',borderRadius:6,fontSize:12,fontWeight:600,border:'none',background:fillMode==='auto'?'#fff':'transparent',color:fillMode==='auto'?'#4f46e5':'#64748b',boxShadow:fillMode==='auto'?'0 1px 4px rgba(0,0,0,.1)':'none',cursor:'pointer',transition:'all .15s'}}>Auto-fill from Company Config</button>
            <button type="button" onClick={()=>{setFillMode('manual');setSelCompany('');}} style={{padding:'4px 14px',borderRadius:6,fontSize:12,fontWeight:600,border:'none',background:fillMode==='manual'?'#fff':'transparent',color:fillMode==='manual'?'#4f46e5':'#64748b',boxShadow:fillMode==='manual'?'0 1px 4px rgba(0,0,0,.1)':'none',cursor:'pointer',transition:'all .15s'}}>Fill Manually</button>
          </div>
        </div>
        {fillMode==='auto'&&(
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
              <select value={selCompany} onChange={e=>{const val=e.target.value;setSelCompany(val);if(val==='__other__'){setManualCompanyName('');}else{setManualCompanyName('');applyCompany(configs.find(c=>c._id===val));}}} style={{minWidth:260}}>
                <option value="">— Select company to auto-fill rates —</option>
                {configs.map(c=><option key={c._id} value={c._id}>{c.companyName}{c.gstin?' ('+c.gstin+')':''}</option>)}
                <option value="__other__">Others (type manually)</option>
              </select>
              {selCompany&&selCompany!=='__other__'&&<span style={{fontSize:12,color:'#4f46e5'}}>✓ Rates applied — edit any field below</span>}
            </div>
            {selCompany==='__other__'&&(
              <input value={manualCompanyName} onChange={e=>setManualCompanyName(e.target.value)} placeholder="Type company name…" style={{minWidth:260,padding:'6px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13}} autoFocus/>
            )}
          </div>
        )}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:10,marginBottom:14}}>
        <Field label="Invoice Number"><input value={v.invoiceNumber} onChange={set('invoiceNumber')} style={{width:'100%'}} placeholder="INV-001"/></Field>
        <Field label="Invoice Date"><input type="date" value={v.invoiceDate} onChange={set('invoiceDate')} style={{width:'100%'}}/></Field>
        {isRec
          ?<Field label="Customer Name">
            <select value={v.customerName} onChange={e=>{const p=parties.find(x=>x.name===e.target.value);setV(prev=>({...prev,customerName:e.target.value,gstin:p?.gstin||prev.gstin}));}} style={{width:'100%'}}>
              <option value="">Select or type below</option>
              {parties.map(p=><option key={p._id} value={p.name}>{p.name}</option>)}
            </select>
           </Field>
          :<Field label="Supplier Name">
            <select value={v.supplierName} onChange={e=>{const p=parties.find(x=>x.name===e.target.value);setV(prev=>({...prev,supplierName:e.target.value,supplierGstin:p?.gstin||prev.supplierGstin}));}} style={{width:'100%'}}>
              <option value="">Select or type below</option>
              {parties.map(p=><option key={p._id} value={p.name}>{p.name}</option>)}
            </select>
           </Field>
        }
        {isRec
          ?<Field label="Customer GSTIN"><input value={v.gstin} onChange={set('gstin')} style={{width:'100%'}} placeholder="22AAAAA0000A1Z5"/></Field>
          :<Field label="Supplier GSTIN"><input value={v.supplierGstin} onChange={set('supplierGstin')} style={{width:'100%'}} placeholder="22AAAAA0000A1Z5"/></Field>
        }
        <Field label="Taxable Amount" req><input type="number" value={v.taxableAmount} onChange={set('taxableAmount')} style={{width:'100%'}} placeholder="0"/></Field>
        <Field label="CGST ₹"><input type="number" value={v.cgst} onChange={set('cgst')} style={{width:'100%'}} placeholder="0"/></Field>
        <Field label="SGST ₹"><input type="number" value={v.sgst} onChange={set('sgst')} style={{width:'100%'}} placeholder="0"/></Field>
        <Field label="IGST ₹"><input type="number" value={v.igst} onChange={set('igst')} style={{width:'100%'}} placeholder="0"/></Field>
        <Field label="Total GST ₹"><input type="number" value={v.totalGst} onChange={set('totalGst')} style={{width:'100%'}} placeholder="auto-calculated"/></Field>
        <Field label="Invoice Total ₹"><input type="number" value={v.invoiceTotal} onChange={set('invoiceTotal')} style={{width:'100%'}} placeholder="auto-calculated"/></Field>
        <Field label={isRec?'Payment Status':'Payment Status'}>
          <select value={v.paymentStatus} onChange={set('paymentStatus')} style={{width:'100%'}}>
            <option value="pending">Pending</option>
            <option value={isRec?'received':'paid'}>{isRec?'Received':'Paid'}</option>
          </select>
        </Field>
        <Field label="Attach Invoice (PDF/Image)">
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls" onChange={set('file')} style={{width:'100%'}}/>
        </Field>
      </div>

      {err&&<p className="err" style={{marginBottom:8}}>{err}</p>}
      <div style={{display:'flex',gap:8}}>
        <button className="p" onClick={save}>Save Entry</button>
        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   TDS MANUAL ENTRY FORM  (used by TdsCollection + TdsDeduction)
   ════════════════════════════════════════════════════════════ */
function TdsEntryForm({mode,configs,onSave,onClose,initial}){
  // mode: 'collection' | 'deduction'
  const isColl=mode==='collection';
  const[v,setV]=useState({
    invoiceNumber:'',invoiceDate:today(),
    customerName:'',supplierName:'',pan:'',
    tdsSection:'194J',tdsRate:10,
    taxableAmount:'',tdsAmount:'',
    netReceivable:'',netPayable:'',
    tdsStatus:'pending',
    file:null,
    ...initial
  });
  const[err,setErr]=useState('');
  const[selCompany,setSelCompany]=useState('');
  const[companyTdsSections,setCompanyTdsSections]=useState([]);
  const[fillMode,setFillMode]=useState('auto'); // 'auto' | 'manual'
  const[manualCompanyName,setManualCompanyName]=useState('');
  const[parties,setParties]=useState([]);
  useEffect(()=>{api('/parties').then(setParties).catch(()=>{})},[]);

  const applyCompany=cfg=>{
    if(!cfg)return;
    setSelCompany(cfg._id);
    const sections=cfg.tdsEntries||[];
    setCompanyTdsSections(sections);
    if(sections.length>0){
      const first=sections[0];
      const taxable=n(v.taxableAmount);
      const tdsAmt=taxable?+(taxable*n(first.rate)/100).toFixed(2):0;
      setV(prev=>({
        ...prev,
        pan:cfg.pan||prev.pan,
        tdsSection:first.section,
        tdsRate:first.rate,
        tdsAmount:tdsAmt,
        netReceivable:isColl?+(taxable-tdsAmt).toFixed(2):prev.netReceivable,
        netPayable:!isColl?+(taxable-tdsAmt).toFixed(2):prev.netPayable,
      }));
    }
  };

  const set=k=>e=>{
    const val=e.target.type==='file'?e.target.files[0]:e.target.value;
    setV(prev=>{
    const next={...prev,[k]:val};
    if(k==='tdsSection'){
      // find rate from company sections or default list
      const found=companyTdsSections.find(s=>s.section===val)||TDS_SECTIONS.find(s=>s.value===val);
      if(found){
        const rate=found.rate||0;
        const tdsAmt=+(n(next.taxableAmount)*rate/100).toFixed(2);
        return {...next,tdsRate:rate,tdsAmount:tdsAmt,
          netReceivable:isColl?+(n(next.taxableAmount)-tdsAmt).toFixed(2):next.netReceivable,
          netPayable:!isColl?+(n(next.taxableAmount)-tdsAmt).toFixed(2):next.netPayable};
      }
    }
    if(['taxableAmount','tdsRate'].includes(k)){
      const t=n(next.taxableAmount),r=n(next.tdsRate);
      const tdsAmt=+(t*r/100).toFixed(2);
      return {...next,tdsAmount:tdsAmt,
        netReceivable:isColl?+(t-tdsAmt).toFixed(2):next.netReceivable,
        netPayable:!isColl?+(t-tdsAmt).toFixed(2):next.netPayable};
    }
    if(k==='tdsAmount'){
      const t=n(next.taxableAmount),tdsAmt=n(val);
      return {...next,
        netReceivable:isColl?+(t-tdsAmt).toFixed(2):next.netReceivable,
        netPayable:!isColl?+(t-tdsAmt).toFixed(2):next.netPayable};
    }
    return next;
  });
  };

  const save=async()=>{
    setErr('');
    try{
      const fd=new FormData();
      Object.entries(v).forEach(([k,val])=>{if(val!==null&&val!==undefined&&val!=='')fd.append(k,val);});
      await onSave(fd);
      onClose();
    }catch(e){setErr(e.message);}
  };

  // merged section list: company-specific first, then standard
  const sectionOpts=[
    ...companyTdsSections.map(s=>({value:s.section,label:`${s.section} – ${s.description||''} (${s.rate}%)`})),
    ...TDS_SECTIONS.filter(s=>!companyTdsSections.find(c=>c.section===s.value))
  ];

  return(
    <div>
      {/* Company selector / manual toggle */}
      <div style={{background:'#f8fafc',border:'1px solid #e2e6f0',borderRadius:8,padding:'10px 14px',marginBottom:16}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:fillMode==='auto'?10:0,flexWrap:'wrap'}}>
          <span style={{fontSize:12,fontWeight:600,color:'#64748b'}}>Fill method:</span>
          <div style={{display:'flex',background:'#e2e8f0',borderRadius:8,padding:3,gap:2}}>
            <button type="button" onClick={()=>setFillMode('auto')} style={{padding:'4px 14px',borderRadius:6,fontSize:12,fontWeight:600,border:'none',background:fillMode==='auto'?'#fff':'transparent',color:fillMode==='auto'?'#4f46e5':'#64748b',boxShadow:fillMode==='auto'?'0 1px 4px rgba(0,0,0,.1)':'none',cursor:'pointer',transition:'all .15s'}}>Auto-fill from Company Config</button>
            <button type="button" onClick={()=>{setFillMode('manual');setSelCompany('');setCompanyTdsSections([]);}} style={{padding:'4px 14px',borderRadius:6,fontSize:12,fontWeight:600,border:'none',background:fillMode==='manual'?'#fff':'transparent',color:fillMode==='manual'?'#4f46e5':'#64748b',boxShadow:fillMode==='manual'?'0 1px 4px rgba(0,0,0,.1)':'none',cursor:'pointer',transition:'all .15s'}}>Fill Manually</button>
          </div>
        </div>
        {fillMode==='auto'&&(
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
              <select value={selCompany} onChange={e=>{const val=e.target.value;setSelCompany(val);if(val==='__other__'){setManualCompanyName('');setCompanyTdsSections([]);}else{setManualCompanyName('');applyCompany(configs.find(c=>c._id===val));}}} style={{minWidth:260}}>
                <option value="">— Select company to auto-fill TDS rates —</option>
                {configs.filter(c=>c.tdsApplicable).map(c=><option key={c._id} value={c._id}>{c.companyName}{c.pan?' (PAN: '+c.pan+')':''}</option>)}
                <option value="__other__">Others (type manually)</option>
              </select>
              {selCompany&&selCompany!=='__other__'&&<span style={{fontSize:12,color:'#4f46e5'}}>✓ Rates applied — edit any field below</span>}
            </div>
            {selCompany==='__other__'&&(
              <input value={manualCompanyName} onChange={e=>setManualCompanyName(e.target.value)} placeholder="Type company name…" style={{minWidth:260,padding:'6px 10px',border:'1px solid #d1d5db',borderRadius:6,fontSize:13}} autoFocus/>
            )}
          </div>
        )}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:10,marginBottom:14}}>
        <Field label="Invoice Number"><input value={v.invoiceNumber} onChange={set('invoiceNumber')} style={{width:'100%'}} placeholder="INV-001"/></Field>
        <Field label="Invoice Date"><input type="date" value={v.invoiceDate} onChange={set('invoiceDate')} style={{width:'100%'}}/></Field>
        {isColl
          ?<Field label="Customer Name">
            <select value={v.customerName} onChange={e=>{const p=parties.find(x=>x.name===e.target.value);setV(prev=>({...prev,customerName:e.target.value,pan:p?.pan||prev.pan}));}} style={{width:'100%'}}>
              <option value="">Select customer</option>
              {parties.map(p=><option key={p._id} value={p.name}>{p.name}</option>)}
            </select>
           </Field>
          :<Field label="Supplier Name">
            <select value={v.supplierName} onChange={e=>{const p=parties.find(x=>x.name===e.target.value);setV(prev=>({...prev,supplierName:e.target.value,pan:p?.pan||prev.pan}));}} style={{width:'100%'}}>
              <option value="">Select supplier</option>
              {parties.map(p=><option key={p._id} value={p.name}>{p.name}</option>)}
            </select>
           </Field>
        }
        <Field label="PAN Number"><input value={v.pan} onChange={set('pan')} style={{width:'100%'}} placeholder="AAAAA0000A"/></Field>
        <Field label="TDS Section">
          <select value={v.tdsSection} onChange={set('tdsSection')} style={{width:'100%'}}>
            {sectionOpts.map(s=><option key={s.value} value={s.value}>{s.label||s.value}</option>)}
          </select>
        </Field>
        <Field label="TDS Rate %"><input type="number" value={v.tdsRate} onChange={set('tdsRate')} style={{width:'100%'}}/></Field>
        <Field label="Taxable Amount ₹"><input type="number" value={v.taxableAmount} onChange={set('taxableAmount')} style={{width:'100%'}} placeholder="0"/></Field>
        <Field label="TDS Amount ₹"><input type="number" value={v.tdsAmount} onChange={set('tdsAmount')} style={{width:'100%'}} placeholder="auto-calculated"/></Field>
        {isColl
          ?<Field label="Net Receivable ₹"><input type="number" value={v.netReceivable} onChange={set('netReceivable')} style={{width:'100%'}} placeholder="auto-calculated"/></Field>
          :<Field label="Net Payable ₹"><input type="number" value={v.netPayable} onChange={set('netPayable')} style={{width:'100%'}} placeholder="auto-calculated"/></Field>
        }
        <Field label="TDS Status">
          <select value={v.tdsStatus} onChange={set('tdsStatus')} style={{width:'100%'}}>
            <option value="pending">Pending</option>
            <option value={isColl?'collected':'deducted'}>{isColl?'Collected':'Deducted'}</option>
          </select>
        </Field>
        <Field label="Attach Invoice (PDF/Image)">
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls" onChange={set('file')} style={{width:'100%'}}/>
        </Field>
      </div>

      {err&&<p className="err" style={{marginBottom:8}}>{err}</p>}
      <div style={{display:'flex',gap:8}}>
        <button className="p" onClick={save}>Save Entry</button>
        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   GENERIC TAX TABLE  (shared by all 4 modules)
   ════════════════════════════════════════════════════════════ */
function TaxTable({prefix,title,cols,statusField,statusYes,statusOpts,summaryFn,EntryForm,entryProps}){
  const[rows,setRows]=useState([]);
  const[summary,setSummary]=useState({});
  const[filters,setFilters]=useState({});
  const[modal,setModal]=useState(null);
  const[editRow,setEditRow]=useState(null);
  const[configs,setConfigs]=useState([]);

  const load=useCallback(async()=>{
    const q=new URLSearchParams();
    if(filters.from)q.set('from',filters.from);
    if(filters.to)q.set('to',filters.to);
    if(filters.search)q.set('search',filters.search);
    if(filters.status)q.set(statusField,filters.status);
    const[r,s,cfg]=await Promise.all([
      api('/tax/'+prefix+'?'+q),
      api('/tax/'+prefix+'/summary'),
      api('/tax/company-configs')
    ]);
    setRows(r);setSummary(s);setConfigs(cfg);
  },[prefix,filters,statusField]);

  useEffect(()=>{load().catch(()=>{})},[load]);

  const save=async fd=>{await api('/tax/'+prefix,'POST',fd,true);await load();};
  const saveEdit=async fd=>{await api('/tax/'+prefix+'/'+editRow._id,'PUT',fd,true);setEditRow(null);await load();};
  const del=async id=>{if(!confirm('Delete?'))return;try{await api('/tax/'+prefix+'/'+id,'DELETE');await load();}catch(e){alert(e.message);}};

  const exportRows=rows.map(r=>{const o={};cols.forEach(c=>{o[c.label]=r[c.key]??'';});return o;});

  return(
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,flexWrap:'wrap',gap:8}}>
        <h3 style={{margin:0,fontSize:17,fontWeight:700}}>{title}</h3>
        <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          <button onClick={()=>exportXlsx(exportRows,prefix)}>⬇ Excel</button>
          <button onClick={()=>exportCsv(exportRows,prefix)}>⬇ CSV</button>
          <button onClick={()=>window.print()}>🖨 Print</button>
          <button className="p" onClick={()=>setModal('add')}>+ Add Entry</button>
        </div>
      </div>

      <Cards items={summaryFn(summary)}/>
      <Filters value={filters} onChange={setFilters} statusLabel="All Status" statusOpts={statusOpts}/>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {cols.map(c=><th key={c.key}>{c.label}</th>)}
              <th>File</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length===0&&<tr><td colSpan={cols.length+2} style={{textAlign:'center',color:'#94a3b8',padding:24}}>No records found</td></tr>}
            {rows.map(row=>(
              <tr key={row._id}>
                {cols.map(c=>(
                  <td key={c.key}>
                    {c.key===statusField?badge(row[c.key],statusYes):
                     c.key==='invoiceDate'?fmt(row.invoiceDate):
                     c.money?inr(row[c.key]):
                     String(row[c.key]??'')}
                  </td>
                ))}
                <td>{row.file&&<a href={row.file} target="_blank" rel="noreferrer">view</a>}</td>
                <td>
                  <button onClick={()=>setEditRow(row)}>Edit</button>
                  <button onClick={()=>del(row._id)}>Del</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal==='add'&&(
        <Modal title={'Add '+title+' Entry'} onClose={()=>setModal(null)} wide>
          <EntryForm configs={configs} onSave={save} onClose={()=>setModal(null)} {...entryProps}/>
        </Modal>
      )}
      {editRow&&(
        <Modal title={'Edit — '+editRow.invoiceNumber} onClose={()=>setEditRow(null)} wide>
          <EntryForm configs={configs} onSave={saveEdit} onClose={()=>setEditRow(null)} initial={{...editRow,invoiceDate:fmt(editRow.invoiceDate)}} {...entryProps}/>
        </Modal>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   4 MODULE EXPORTS
   ════════════════════════════════════════════════════════════ */
export function GstReceived(){
  const cols=[
    {key:'invoiceNumber',label:'Invoice No'},
    {key:'invoiceDate',label:'Date'},
    {key:'customerName',label:'Customer'},
    {key:'gstin',label:'GSTIN'},
    {key:'taxableAmount',label:'Taxable',money:true},
    {key:'cgst',label:'CGST',money:true},
    {key:'sgst',label:'SGST',money:true},
    {key:'igst',label:'IGST',money:true},
    {key:'totalGst',label:'Total GST',money:true},
    {key:'invoiceTotal',label:'Invoice Total',money:true},
    {key:'paymentStatus',label:'Status'},
  ];
  return(
    <TaxTable
      prefix="gst-received" title="GST Received"
      cols={cols} statusField="paymentStatus" statusYes="received"
      statusOpts={[{value:'received',label:'Received'},{value:'pending',label:'Pending'}]}
      summaryFn={s=>[
        {label:'GST Received',value:s.receivedGst||0},
        {label:'Pending GST',value:s.pendingGst||0,warn:true},
        {label:'Total Taxable',value:s.totalTaxable||0},
        {label:'Invoice Value',value:s.totalInvoice||0},
        {label:'Records',value:s.total||0},
      ]}
      EntryForm={GstEntryForm} entryProps={{mode:'received'}}
    />
  );
}

export function GstPayable(){
  const cols=[
    {key:'invoiceNumber',label:'Invoice No'},
    {key:'invoiceDate',label:'Date'},
    {key:'supplierName',label:'Supplier'},
    {key:'supplierGstin',label:'GSTIN'},
    {key:'taxableAmount',label:'Taxable',money:true},
    {key:'cgst',label:'CGST',money:true},
    {key:'sgst',label:'SGST',money:true},
    {key:'igst',label:'IGST',money:true},
    {key:'totalGst',label:'Total GST',money:true},
    {key:'invoiceTotal',label:'Invoice Total',money:true},
    {key:'paymentStatus',label:'Status'},
  ];
  return(
    <TaxTable
      prefix="gst-payable" title="GST Payable"
      cols={cols} statusField="paymentStatus" statusYes="paid"
      statusOpts={[{value:'paid',label:'Paid'},{value:'pending',label:'Pending'}]}
      summaryFn={s=>[
        {label:'GST Paid',value:s.receivedGst||0},
        {label:'Pending Payable',value:s.pendingGst||0,warn:true},
        {label:'Total Taxable',value:s.totalTaxable||0},
        {label:'Invoice Value',value:s.totalInvoice||0},
        {label:'Records',value:s.total||0},
      ]}
      EntryForm={GstEntryForm} entryProps={{mode:'payable'}}
    />
  );
}

export function TdsCollection(){
  const cols=[
    {key:'invoiceNumber',label:'Invoice No'},
    {key:'invoiceDate',label:'Date'},
    {key:'customerName',label:'Customer'},
    {key:'pan',label:'PAN'},
    {key:'tdsSection',label:'Section'},
    {key:'tdsRate',label:'Rate%'},
    {key:'taxableAmount',label:'Taxable',money:true},
    {key:'tdsAmount',label:'TDS Amt',money:true},
    {key:'deductedAmount',label:'Deducted',money:true},
    {key:'netReceivable',label:'Net Receivable',money:true},
    {key:'tdsStatus',label:'Status'},
  ];
  return(
    <TaxTable
      prefix="tds-collection" title="TDS Collection"
      cols={cols} statusField="tdsStatus" statusYes="collected"
      statusOpts={[{value:'collected',label:'Collected'},{value:'partially_deducted',label:'Partially Deducted'},{value:'pending',label:'Pending'}]}
      summaryFn={s=>[
        {label:'TDS Collected',value:s.collectedTds||0},
        {label:'Pending TDS',value:s.pendingTds||0,warn:true},
        {label:'Total Taxable',value:s.totalTaxable||0},
        {label:'Records',value:s.total||0},
      ]}
      EntryForm={TdsEntryForm} entryProps={{mode:'collection'}}
    />
  );
}

export function TdsDeduction(){
  const cols=[
    {key:'invoiceNumber',label:'Invoice No'},
    {key:'invoiceDate',label:'Date'},
    {key:'supplierName',label:'Supplier'},
    {key:'pan',label:'PAN'},
    {key:'tdsSection',label:'Section'},
    {key:'tdsRate',label:'Rate%'},
    {key:'taxableAmount',label:'Taxable',money:true},
    {key:'tdsAmount',label:'TDS Amt',money:true},
    {key:'deductedAmount',label:'Deducted',money:true},
    {key:'netPayable',label:'Net Payable',money:true},
    {key:'tdsStatus',label:'Status'},
  ];
  return(
    <TaxTable
      prefix="tds-deduction" title="TDS Deduction"
      cols={cols} statusField="tdsStatus" statusYes="deducted"
      statusOpts={[{value:'deducted',label:'Deducted'},{value:'partially_deducted',label:'Partially Deducted'},{value:'pending',label:'Pending'}]}
      summaryFn={s=>[
        {label:'TDS Deducted',value:s.collectedTds||0},
        {label:'Pending Deduction',value:s.pendingTds||0,warn:true},
        {label:'Total Taxable',value:s.totalTaxable||0},
        {label:'Records',value:s.total||0},
      ]}
      EntryForm={TdsEntryForm} entryProps={{mode:'deduction'}}
    />
  );
}
