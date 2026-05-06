import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════════════════
//  THEME
// ═══════════════════════════════════════════════════════════════════════════════
const T = {
  gold:"#C8960C", goldLight:"#F0B429", goldPale:"#FEF3C7",
  soil:"#2D1B00", soilMid:"#4A2E00", soilLight:"#7C4D1E",
  cream:"#F5ECD7", creamDark:"#E8D5B0", creamLight:"#FAF4E8",
  forest:"#1A3A2A", forestMid:"#2D5A3D", forestLight:"#4A8C60",
  red:"#C0392B", redLight:"#E74C3C", redPale:"#FFF1F0",
  sky:"#1A5276", skyLight:"#2980B9", skyPale:"#EBF5FB",
  white:"#FDFAF5", muted:"#8B7355", mutedLight:"#B8A882", border:"#D4B896",
  status:{
    held:     {fg:"#92580A",bg:"#FEF3C7",border:"#F0B429"},
    partial:  {fg:"#6B21A8",bg:"#F3E8FF",border:"#A855F7"},
    released: {fg:"#166534",bg:"#DCFCE7",border:"#4ADE80"},
    expired:  {fg:"#991B1B",bg:"#FEE2E2",border:"#EF4444"},
    cancelled:{fg:"#6B5B45",bg:"#F5ECD7",border:"#B8A882"},
    disputed: {fg:"#C0392B",bg:"#FFF1F0",border:"#C0392B"},
    resolved: {fg:"#166534",bg:"#DCFCE7",border:"#4ADE80"},
  },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=IBM+Plex+Mono:wght@400;600&family=Source+Serif+4:wght@400;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  html,body{width:100%;height:100%;scroll-behavior:smooth;}
  body,#root{font-family:'Source Serif 4',Georgia,serif;background:${T.cream};color:${T.soil};width:100%;height:100%;min-height:100%;}
  #root{display:flex;flex-direction:column;}
  iframe{width:100%!important;height:100%!important;}

  .kente{background-image:repeating-linear-gradient(90deg,${T.gold} 0,${T.gold} 4px,${T.red} 4px,${T.red} 8px,${T.forestLight} 8px,${T.forestLight} 12px,${T.gold} 12px,${T.gold} 16px,${T.cream} 16px,${T.cream} 20px);height:6px;width:100%;flex-shrink:0;}

  .card{background:${T.white};border:1px solid ${T.border};border-radius:3px;box-shadow:3px 3px 0 ${T.creamDark};transition:box-shadow .15s,transform .15s;}
  .card-hover:hover{box-shadow:5px 5px 0 ${T.creamDark};transform:translate(-1px,-1px);cursor:pointer;}

  .btn{display:inline-flex;align-items:center;gap:5px;font-family:'IBM Plex Mono',monospace;font-weight:600;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;border-radius:2px;cursor:pointer;transition:all .15s;white-space:nowrap;}
  .btn-primary{background:${T.soil};color:${T.gold};border:2px solid ${T.gold};padding:9px 20px;}
  .btn-primary:hover{background:${T.gold};color:${T.soil};}
  .btn-primary:disabled{background:${T.creamDark};color:${T.mutedLight};border-color:${T.mutedLight};cursor:not-allowed;}
  .btn-sm{padding:5px 12px;font-size:10px;}
  .btn-ghost{background:transparent;color:${T.soilMid};border:1.5px solid ${T.border};padding:7px 14px;}
  .btn-ghost:hover{border-color:${T.gold};color:${T.soilMid};}
  .btn-danger{background:transparent;color:${T.red};border:1.5px solid ${T.red};padding:7px 14px;}
  .btn-danger:hover{background:${T.red};color:#fff;}
  .btn-danger:disabled{opacity:.4;cursor:not-allowed;}
  .btn-forest{background:${T.forest};color:${T.goldLight};border:1.5px solid ${T.forestLight};padding:7px 14px;}
  .btn-forest:hover{background:${T.forestMid};}
  .btn-sky{background:${T.sky};color:#fff;border:1.5px solid ${T.skyLight};padding:7px 14px;}
  .btn-sky:hover{background:${T.skyLight};}
  .btn-resolve{background:${T.forestMid};color:${T.goldLight};border:1.5px solid ${T.forestLight};padding:7px 14px;}
  .btn-resolve:hover{background:${T.forest};}

  .inp{padding:8px 11px;border:1.5px solid ${T.border};border-radius:2px;background:${T.white};font-family:'Source Serif 4',Georgia,serif;font-size:13px;color:${T.soil};width:100%;outline:none;transition:border-color .15s;}
  .inp:focus{border-color:${T.gold};}
  .inp-sm{padding:6px 9px;font-size:12px;}
  textarea.inp{resize:vertical;min-height:72px;}
  select.inp{cursor:pointer;}
  .lbl{display:block;font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:${T.muted};margin-bottom:4px;}
  .mono{font-family:'IBM Plex Mono',monospace;}

  .stat-card{background:${T.white};border:1px solid ${T.border};border-top:3px solid ${T.gold};padding:14px 18px;border-radius:2px;}

  .ai-pulse{animation:pulse 1.8s ease-in-out infinite;}
  .fade-in{animation:fadeIn .4s ease;}
  .verdict-reveal{animation:verdictReveal .6s cubic-bezier(0.22,1,0.36,1);}
  @keyframes pulse{0%,100%{opacity:1;}50%{opacity:.4;}}
  @keyframes fadeIn{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:none;}}
  @keyframes verdictReveal{from{opacity:0;transform:scale(0.92);}to{opacity:1;transform:scale(1);}}

  .checklist-item{display:flex;align-items:center;gap:10px;padding:8px 12px;border:1px solid ${T.border};border-radius:2px;background:${T.cream};margin-bottom:6px;font-size:13px;}
  .checklist-item.done{background:#DCFCE7;border-color:#4ADE80;}
  .checklist-item.missing{background:${T.redPale};border-color:${T.red}44;}

  ::-webkit-scrollbar{width:6px;}
  ::-webkit-scrollbar-track{background:${T.cream};}
  ::-webkit-scrollbar-thumb{background:${T.border};border-radius:3px;}

  @media(max-width:640px){
    .grid-2{grid-template-columns:1fr!important;}
    .grid-3{grid-template-columns:1fr!important;}
    .grid-4{grid-template-columns:1fr 1fr!important;}
    .hide-mobile{display:none!important;}
    .stack-mobile{flex-direction:column!important;}
  }
`;

// ═══════════════════════════════════════════════════════════════════════════════
//  DATA
// ═══════════════════════════════════════════════════════════════════════════════
const REGIONS = {
  "West Africa":      {flag:"🌍",currencies:["XRP","GHS","NGN","XOF"]},
  "East Africa":      {flag:"🌍",currencies:["XRP","KES","TZS","UGX"]},
  "Southern Africa":  {flag:"🌍",currencies:["XRP","ZAR","ZMW","BWP"]},
  "Caribbean":        {flag:"🌊",currencies:["XRP","JMD","TTD","BBD"]},
  "Afro-Latin":       {flag:"🌎",currencies:["XRP","BRL","COP","PEN"]},
  "North America":    {flag:"🌎",currencies:["XRP","USD","CAD"]},
  "UK & Europe":      {flag:"🌐",currencies:["XRP","GBP","EUR"]},
};

const ALL_CURRENCIES = ["XRP","USD","GBP","EUR","NGN","GHS","KES","ZAR","JMD","BRL","TTD","XOF","CAD"];

const INITIAL_USERS = [
  {name:"Amara Diallo",     role:"sender",   org:"Pan-African Development Fund",       region:"West Africa",   wallet:"rPADF...3xK9"},
  {name:"Kwame Asante",     role:"sender",   org:"Caribbean Diaspora Capital",         region:"Caribbean",     wallet:"rCDC2...8mF1"},
  {name:"Kofi Mensah",      role:"receiver", org:"Accra Community Housing Trust",      region:"West Africa",   wallet:"rACHT...5qR2"},
  {name:"Nia Williams",     role:"receiver", org:"Kingston Youth Enterprise Hub",      region:"Caribbean",     wallet:"rKYEH...7bW3"},
  {name:"Zola Dlamini",     role:"receiver", org:"Johannesburg Women's Cooperative",   region:"Southern Africa",wallet:"rJWC4...2nL8"},
  {name:"Marcus Thompson",  role:"receiver", org:"Atlanta Reparations Trust",          region:"North America", wallet:"rART5...9cD4"},
  {name:"Fatima Osei",      role:"receiver", org:"Nairobi Skills Academy",             region:"East Africa",   wallet:"rNSA6...4hM5"},
  {name:"Sipho Ndlovu",     role:"auditor",  org:"TrancheGuard AI Oversight",            region:"Southern Africa",wallet:"rTCAI...1pX7"},
];

const TEMPLATES = [
  {id:"housing",      icon:"🏠", label:"Community Housing",    description:"Phase 1 — Foundation & structural work",          amount:50000, currency:"XRP", type:"installment", installments:3, installmentDelay:30, expirySeconds:120, requiredDocs:["Site inspection report","Contractor invoices","Before/after photos","Local authority approval"]},
  {id:"water",        icon:"💧", label:"Water & Sanitation",   description:"Community borehole — drilling & pump installation", amount:12000, currency:"XRP", type:"conditional", condition:"Drilling complete, water tested potable, pump installed", delaySeconds:30, expirySeconds:90, requiredDocs:["Water quality test certificate","Installation completion report","GPS site coordinates photo","Community acceptance letter"]},
  {id:"scholarship",  icon:"🎓", label:"Education Scholarship",description:"University scholarship disbursement — Year 1",      amount:8000,  currency:"USD", type:"installment", installments:2, installmentDelay:20, expirySeconds:60,  requiredDocs:["Enrollment confirmation","Academic transcript","Student ID photo","Semester fee receipt"]},
  {id:"enterprise",   icon:"🏪", label:"Youth Enterprise",     description:"Startup seed funding — business launch support",   amount:5000,  currency:"XRP", type:"time",        delaySeconds:45, expirySeconds:90,  requiredDocs:["Business registration certificate","Bank account proof","Business plan summary","Founder photo ID"]},
  {id:"agriculture",  icon:"🌾", label:"Agricultural Project", description:"Cooperative farming — equipment & seed purchase",   amount:20000, currency:"KES", type:"installment", installments:4, installmentDelay:25, expirySeconds:90,  requiredDocs:["Land ownership / lease document","Equipment purchase receipts","Cooperative membership list","Pre-harvest progress photos"]},
  {id:"reparations",  icon:"⚖️", label:"Reparations Fund",     description:"Community reparations disbursement — Quarter 1",  amount:100000,currency:"USD", type:"installment", installments:4, installmentDelay:20, expirySeconds:120, requiredDocs:["Beneficiary verification list","Distribution ledger","Community elder sign-off","Independent witness report"]},
];

const ESCROW_TYPES = {
  time:        {label:"Time-based",  icon:"⏱",desc:"Funds release automatically after a set countdown"},
  conditional: {label:"Milestone",   icon:"🎯",desc:"Funds release when milestone evidence is verified"},
  installment: {label:"Phased",      icon:"📊",desc:"Staged disbursement across project phases"},
};

const ROLE_META = {
  sender:  {label:"Donor / Disburser",      color:T.goldLight,  bg:T.soilMid,   icon:"💰"},
  receiver:{label:"Project Implementer",    color:T.goldLight,  bg:T.forestMid, icon:"🏗"},
  auditor: {label:"AI Oversight Agent",     color:"#fff",       bg:T.sky,       icon:"🔍"},
};

// Timestamp + counter for stable unique IDs (avoids hot-reload collisions)
let _idCounter = 0;
const genId = () => parseInt(`${Date.now().toString(36).slice(-4)}${(++_idCounter).toString(36)}`, 36) % 99999 + 10000;

// ═══════════════════════════════════════════════════════════════════════════════
//  AI VERDICTS
// ═══════════════════════════════════════════════════════════════════════════════
const AI_RESULTS = [
  {verdict:"APPROVED",confidence:94,color:T.forestLight,summary:"All submitted documents are consistent with the stated milestone. Metadata confirms on-site activity within expected date range. Budget breakdown aligns within 1.2% of disbursement request.",flags:[],recommendation:"Funds may be released. No anomalies detected."},
  {verdict:"APPROVED",confidence:87,color:T.forestLight,summary:"Evidence package is substantially complete. Photo timestamps match the project schedule. Receipts total within 3% of milestone budget.",flags:["Low priority: one receipt image is low resolution — recommend re-upload for audit trail"],recommendation:"Funds may be released. Minor documentation improvement recommended."},
  {verdict:"REVIEW",  confidence:58,color:T.gold,       summary:"Partial evidence received. Two of four required documents are missing. Submitted photos lack embedded metadata. Cannot confirm milestone completion with sufficient confidence.",flags:["Missing: completion certificate","Missing: third-party inspection report","Photo metadata absent — cannot verify timestamps"],recommendation:"Hold disbursement. Request outstanding documents from implementer before proceeding."},
  {verdict:"FLAGGED", confidence:21,color:T.red,        summary:"Significant anomalies detected. GPS coordinates embedded in photos do not match the declared project site. Receipt dates predate the project start. Beneficiary signature inconsistency detected.",flags:["GPS mismatch: submitted coordinates are 47km from registered project site","Receipt dates precede contract start by 14 days","Beneficiary signature inconsistent with registration documents","Contractor registration number not found in national database"],recommendation:"BLOCK disbursement. Escalate to human oversight immediately. Potential fraud indicators present."},
];

function simulateAI(escrow) {
  const n = (escrow.evidence||[]).length;
  const req = (escrow.requiredDocs||[]).length;
  let idx;
  if (n === 0) idx = 2;
  else if (req > 0 && n >= req) idx = escrow.id % 2 === 0 ? 0 : 1;
  else if (n >= 2) idx = 1;
  else idx = 2;
  // Occasionally flag for demo
  // NOTE: Every 7th escrow (by ID) is deliberately flagged as fraudulent for demo/presentation purposes.
  // In production this would be replaced by real anomaly detection. Remove before going live.
  // DEMO ONLY: every ~7th escrow gets flagged to showcase the fraud detection UI.
  // In production this would be replaced by real ML analysis of document metadata.
  if (typeof escrow.id === "number" ? escrow.id % 7 === 0 : escrow.id.charCodeAt(0) % 7 === 0) idx = 3;
  return {...AI_RESULTS[idx], analyzedAt: Date.now()/1000, escrowId: escrow.id};
}

// ═══════════════════════════════════════════════════════════════════════════════
//  UTILS
// ═══════════════════════════════════════════════════════════════════════════════
const timeAgo = ts => {
  const d = Math.floor(Date.now()/1000 - ts);
  if (d<60) return `${d}s ago`;
  if (d<3600) return `${Math.floor(d/60)}m ago`;
  if (d<86400) return `${Math.floor(d/3600)}h ago`;
  return `${Math.floor(d/86400)}d ago`;
};
const fmtAmt = (n, cur) => {
  if (!n && n !== 0) return "—";
  return `${Number(n).toLocaleString()} ${cur||"XRP"}`;
};
const fmtBytes = b => b<1024?`${b}B`:b<1048576?`${(b/1024).toFixed(1)}KB`:`${(b/1048576).toFixed(1)}MB`;
const fileIcon = t => !t?"📎":t.startsWith("image/")?"🖼":t.includes("pdf")?"📄":t.includes("word")?"📝":"📎";
const avatarColor = name => {
  const p=[T.soilMid,T.forestMid,T.sky,"#7B3FA0",T.soilLight,"#8B6914","#1A5276",T.red];
  return p[name.charCodeAt(0)%p.length];
};
const shortWallet = w => w||"rXXXX...XXXX";

// ═══════════════════════════════════════════════════════════════════════════════
//  MICRO COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════
function Avatar({name,size=28}){
  const initials=name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  return <span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:size,height:size,borderRadius:"50%",background:avatarColor(name),color:T.goldPale,fontFamily:"'IBM Plex Mono',monospace",fontWeight:700,fontSize:Math.floor(size*.38),flexShrink:0,border:`2px solid ${T.gold}33`}}>{initials}</span>;
}

function Badge({status}){
  const m=T.status[status]||T.status.held;
  return <span style={{background:m.bg,color:m.fg,border:`1px solid ${m.border}`,borderRadius:2,padding:"2px 8px",fontSize:10,fontFamily:"'IBM Plex Mono',monospace",fontWeight:600,letterSpacing:1.2,textTransform:"uppercase",whiteSpace:"nowrap"}}>{status}</span>;
}

function Countdown({seconds}){
  if(seconds<=0) return <span style={{color:T.forestLight,fontWeight:700,fontFamily:"'IBM Plex Mono',monospace",fontSize:12}}>✓ ELAPSED</span>;
  const h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60),s=seconds%60;
  const parts=[];if(h>0)parts.push(`${h}h`);if(m>0)parts.push(`${m}m`);parts.push(`${s}s`);
  return <span style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:12,fontWeight:600,color:seconds<=15?T.red:T.soil}}>{parts.join(" ")}</span>;
}

function KenteLine(){return <div className="kente" style={{margin:"18px 0"}}/>;}

function WalletTag({wallet}){
  return <span style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:10,background:T.soilMid,color:T.goldLight,padding:"2px 7px",borderRadius:2,letterSpacing:0.5}}>{shortWallet(wallet)}</span>;
}

function Pill({children,color=T.gold,bg=T.goldPale}){
  return <span style={{background:bg,color,border:`1px solid ${color}44`,borderRadius:12,padding:"2px 9px",fontSize:10,fontFamily:"'IBM Plex Mono',monospace",fontWeight:600,letterSpacing:0.8,textTransform:"uppercase",whiteSpace:"nowrap"}}>{children}</span>;
}

// ═══════════════════════════════════════════════════════════════════════════════
//  MODAL
// ═══════════════════════════════════════════════════════════════════════════════
function Modal({title,onClose,children,wide,subtitle}){
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,10,0,0.75)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16,overflowY:"auto"}} onClick={onClose}>
      <div className="card fade-in" style={{width:"100%",maxWidth:wide?720:520,boxShadow:`6px 6px 0 ${T.creamDark},0 24px 60px rgba(0,0,0,.45)`,maxHeight:"92vh",overflowY:"auto",display:"flex",flexDirection:"column"}} onClick={e=>e.stopPropagation()}>
        <div className="kente" style={{margin:0}}/>
        <div style={{padding:"20px 24px 24px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
            <div>
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.soil,lineHeight:1.3}}>{title}</h3>
              {subtitle&&<div style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:10,color:T.muted,marginTop:4,letterSpacing:1}}>{subtitle}</div>}
            </div>
            <button onClick={onClose} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:T.muted,padding:"0 0 0 16px",flexShrink:0}}>✕</button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ADD USER MODAL
// ═══════════════════════════════════════════════════════════════════════════════
function AddUserModal({users,onAdd,onClose}){
  const [f,setF]=useState({name:"",org:"",role:"receiver",region:"West Africa"});
  const [err,setErr]=useState("");
  const upd=(k,v)=>setF(p=>({...p,[k]:v}));
  function submit(){
    const t=f.name.trim();
    if(!t||t.length<2){setErr("Full name required (min 2 chars).");return;}
    if(users.map(u=>u.name.toLowerCase()).includes(t.toLowerCase())){setErr("Name already registered.");return;}
    onAdd({...f,name:t,org:f.org.trim()||"Independent",wallet:`r${t.replace(/\s/,"").slice(0,4)}...${Math.random().toString(36).slice(2,6).toUpperCase()}`});
    onClose();
  }
  return (
    <Modal title="Register Participant" subtitle="NEW DIASPORA NETWORK MEMBER" onClose={onClose}>
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div className="grid-2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div><label className="lbl">Full Name</label><input className="inp" autoFocus placeholder="e.g. Aisha Kamara" value={f.name} onChange={e=>{upd("name",e.target.value);setErr("");}}/></div>
          <div><label className="lbl">Organisation</label><input className="inp" placeholder="e.g. Lagos Women's Trust" value={f.org} onChange={e=>upd("org",e.target.value)}/></div>
        </div>
        <div className="grid-2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div><label className="lbl">Role</label>
            <select className="inp" value={f.role} onChange={e=>upd("role",e.target.value)}>
              <option value="sender">Donor / Disburser</option>
              <option value="receiver">Project Implementer</option>
              <option value="auditor">Auditor / Oversight</option>
            </select>
          </div>
          <div><label className="lbl">Diaspora Region</label>
            <select className="inp" value={f.region} onChange={e=>upd("region",e.target.value)}>
              {Object.keys(REGIONS).map(r=><option key={r}>{r}</option>)}
            </select>
          </div>
        </div>
        {err&&<div style={{color:T.red,fontSize:12,fontFamily:"'IBM Plex Mono',monospace"}}>⚠ {err}</div>}
        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit}>Register →</button>
        </div>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  DISPUTE MODAL
// ═══════════════════════════════════════════════════════════════════════════════
function DisputeModal({escrow,currentUser,onDispute,onClose}){
  const [reason,setReason]=useState("");
  return (
    <Modal title="Raise Formal Dispute" subtitle="FREEZE ESCROW · ESCALATE FOR REVIEW" onClose={onClose}>
      <div style={{background:T.goldPale,border:`1px solid ${T.gold}`,borderRadius:2,padding:"10px 14px",marginBottom:16,fontSize:13}}>
        <span className="mono" style={{fontSize:11}}>#{escrow.id}</span> — <strong>{escrow.description}</strong><br/>
        <span style={{fontSize:12,color:T.muted}}>This will freeze disbursement and flag for AI + human review.</span>
      </div>
      <label className="lbl">Grounds for Dispute</label>
      <textarea className="inp" placeholder="Describe the specific concern — e.g. milestones not met, funds misallocated, documentation falsified…" value={reason} onChange={e=>setReason(e.target.value)} style={{marginBottom:14}}/>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-danger" disabled={!reason.trim()} onClick={()=>{if(reason.trim()){onDispute(escrow.id,reason.trim(),currentUser);onClose();}}}>File Dispute</button>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  RESOLVE DISPUTE MODAL (Auditor only)
// ═══════════════════════════════════════════════════════════════════════════════
function ResolveModal({escrow,currentUser,onResolve,onClose}){
  const [ruling,setRuling]=useState("release");
  const [notes,setNotes]=useState("");
  return (
    <Modal title="Dispute Resolution" subtitle="AUDITOR RULING — BINDING DECISION" onClose={onClose}>
      <div style={{background:T.skyPale,border:`1px solid ${T.skyLight}`,borderRadius:2,padding:"10px 14px",marginBottom:16,fontSize:13}}>
        <div style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:10,color:T.sky,marginBottom:4}}>DISPUTE FILED</div>
        <strong>{escrow.disputeReason}</strong><br/>
        <span style={{fontSize:11,color:T.muted}}>Raised by {escrow.disputedBy}</span>
      </div>
      <label className="lbl">Ruling</label>
      <div style={{display:"flex",gap:10,marginBottom:14}}>
        {[["release","✓ Release Funds",T.forestMid],["return","↩ Return to Sender",T.red]].map(([v,l,c])=>(
          <div key={v} onClick={()=>setRuling(v)} style={{flex:1,padding:"12px",border:`2px solid ${ruling===v?c:T.border}`,borderRadius:2,cursor:"pointer",background:ruling===v?`${c}11`:T.cream,textAlign:"center"}}>
            <div style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:12,fontWeight:700,color:ruling===v?c:T.muted}}>{l}</div>
          </div>
        ))}
      </div>
      <label className="lbl">Resolution Notes (required)</label>
      <textarea className="inp" placeholder="Summarise the evidence reviewed and grounds for this ruling…" value={notes} onChange={e=>setNotes(e.target.value)} style={{marginBottom:14}}/>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-resolve" disabled={!notes.trim()} onClick={()=>{if(notes.trim()){onResolve(escrow.id,ruling,notes.trim(),currentUser);onClose();}}}>Issue Ruling →</button>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  EXPORT / AUDIT TRAIL MODAL
// ═══════════════════════════════════════════════════════════════════════════════
function ExportModal({escrow:e,analyses,onClose}){
  const analysis=analyses[e.id];
  const content=`
TrancheGuard AUDIT REPORT
═══════════════════════════════════════════════════════════════════
Exported: ${new Date().toISOString()}
Protocol: Tranche Guard v1.0 · XRP Ledger Escrow Simulation

ESCROW DETAILS
──────────────────────────────────────────────────────────────────
ID:           #${e.id}
Description:  ${e.description}
Type:         ${ESCROW_TYPES[e.type].label}
Status:       ${e.status.toUpperCase()}
Amount:       ${e.amount} ${e.currency}
Created:      ${new Date(e.createdAt*1000).toLocaleString()}
${e.releasedAt?`Released:     ${new Date(e.releasedAt*1000).toLocaleString()}`:""}

PARTIES
──────────────────────────────────────────────────────────────────
Sender:       ${e.sender}
Receiver:     ${e.receiver}
${e.condition?`\nMILESTONE\n${"─".repeat(66)}\n${e.condition}\n`:""}
${e.disputeReason?`\nDISPUTE\n${"─".repeat(66)}\nGrounds:      ${e.disputeReason}\nRaised by:    ${e.disputedBy}\n${e.resolutionNotes?`Resolution:   ${e.resolutionNotes}\nRuling:       ${e.resolutionRuling?.toUpperCase()}\nAuditor:      ${e.resolvedBy}`:""}` : ""}

EVIDENCE (${(e.evidence||[]).length} documents)
──────────────────────────────────────────────────────────────────
${(e.evidence||[]).map((d,i)=>`${i+1}. ${d.name} (${fmtBytes(d.size)}) — uploaded by ${d.uploadedBy} on ${new Date(d.uploadedAt*1000).toLocaleString()}`).join("\n")||"  No evidence attached."}

AI AUDIT RESULT
──────────────────────────────────────────────────────────────────
${analysis?`Verdict:      ${analysis.verdict} (${analysis.confidence}% confidence)\nSummary:      ${analysis.summary}\n${analysis.flags.length?`Flags:\n${analysis.flags.map(f=>`  ⚑ ${f}`).join("\n")}`:"  No flags."}\nRecommendation: ${analysis.recommendation}\nAnalyzed:     ${new Date(analysis.analyzedAt*1000).toLocaleString()}`:"  Not yet analyzed."}

ACTIVITY LOG (${(e.notes||[]).length} entries)
──────────────────────────────────────────────────────────────────
${(e.notes||[]).map((n,i)=>`${i+1}. [${new Date(n.createdAt*1000).toLocaleString()}] ${n.author}: ${n.text}`).join("\n")||"  No activity."}

${e.type==="installment"?`DISBURSEMENT SCHEDULE\n${"─".repeat(66)}\n${(e.tranches||[]).map((t,i)=>`Stage ${i+1}: ${t.amount} ${e.currency} — ${t.status.toUpperCase()}${t.releasedAt?` — released ${new Date(t.releasedAt*1000).toLocaleString()}`:""}`).join("\n")}`:""}

═══════════════════════════════════════════════════════════════════
Tranche Guard — Transparent Aid Disbursement for the Black Diaspora
Powered by XRP Ledger · Built for Accountability
`.trim();

  function download(){
    const blob=new Blob([content],{type:"text/plain"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;a.download=`tranche-guard-escrow-${e.id}-audit.txt`;a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Modal title="Audit Trail Export" subtitle={`ESCROW #${e.id} · ${e.description.toUpperCase()}`} onClose={onClose} wide>
      <pre style={{background:T.soil,color:T.cream,padding:"16px 18px",borderRadius:3,fontSize:11,fontFamily:"'IBM Plex Mono',monospace",lineHeight:1.7,overflowX:"auto",marginBottom:16,maxHeight:360,overflowY:"auto",whiteSpace:"pre-wrap"}}>{content}</pre>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
        <button className="btn btn-ghost" onClick={onClose}>Close</button>
        <button className="btn btn-primary" onClick={download}>↓ Download Report</button>
      </div>
    </Modal>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  AI ANALYSIS PANEL
// ═══════════════════════════════════════════════════════════════════════════════
function AIPanel({escrow,analyses,onRunAnalysis}){
  const result=analyses[escrow.id];
  const [running,setRunning]=useState(false);
  const [log,setLog]=useState([]);

  const steps=["Verifying document metadata…","Cross-referencing GPS coordinates…","Checking receipt date ranges…","Validating signatures…","Computing trust score…"];

  function run(){
    setRunning(true);setLog([]);
    let i=0;
    const iv=setInterval(()=>{
      setLog(p=>[...p,steps[i]]);
      i++;
      if(i>=steps.length){
        clearInterval(iv);
        setTimeout(()=>{onRunAnalysis(escrow.id,simulateAI(escrow));setRunning(false);},400);
      }
    },380);
  }

  const vc=result?result.verdict==="APPROVED"?T.forestLight:result.verdict==="REVIEW"?T.gold:T.red:T.muted;

  return (
    <div style={{background:T.skyPale,border:`1px solid ${T.skyLight}44`,borderRadius:3,padding:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div>
          <div className="mono" style={{fontSize:11,fontWeight:600,letterSpacing:1.5,color:T.sky,textTransform:"uppercase"}}>🤖 AI Evidence Auditor</div>
          <div className="mono" style={{fontSize:9,color:T.muted,marginTop:2}}>TrancheGuard AI v2.1 · Powered by XRP Metadata Layer</div>
        </div>
        <button className={`btn btn-sky btn-sm ${running?"btn btn-ghost btn-sm":""}`} onClick={run} disabled={running}>
          {running?<span className="ai-pulse">ANALYZING…</span>:result?"RE-ANALYZE":"RUN AUDIT"}
        </button>
      </div>

      {running&&(
        <div>
          {log.map((l,i)=><div key={i} className="fade-in" style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:11,color:T.sky,padding:"3px 0",display:"flex",gap:8}}><span style={{color:T.gold}}>▶</span>{l}</div>)}
          {log.length>0&&<span className="ai-pulse" style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:11,color:T.muted}}>…</span>}
        </div>
      )}

      {!running&&result&&(
        <div className="fade-in">
          {/* ── HERO VERDICT BANNER ── */}
          <div className="verdict-reveal" style={{
            borderRadius:3,
            border:`2px solid ${vc}`,
            background: result.verdict==="APPROVED"
              ? `linear-gradient(135deg,#0f4c2a,#1a6b3c)`
              : result.verdict==="REVIEW"
              ? `linear-gradient(135deg,#7a4e00,#b87800)`
              : `linear-gradient(135deg,#6b0f0f,#b91c1c)`,
            padding:"20px 22px",
            marginBottom:12,
            position:"relative",
            overflow:"hidden",
          }}>
            {/* background watermark icon */}
            <div style={{position:"absolute",right:16,top:"50%",transform:"translateY(-50%)",fontSize:72,opacity:0.08,userSelect:"none"}}>
              {result.verdict==="APPROVED"?"✓":result.verdict==="REVIEW"?"?":"⚑"}
            </div>
            <div className="mono" style={{fontSize:9,letterSpacing:2.5,color:"rgba(255,255,255,0.5)",marginBottom:6}}>
              TRANCHE GUARD AI VERDICT · {new Date(result.analyzedAt*1000).toLocaleTimeString()}
            </div>
            <div style={{
              fontFamily:"'Playfair Display',serif",
              fontSize:42,
              fontWeight:900,
              color:"#fff",
              letterSpacing:3,
              lineHeight:1,
              marginBottom:10,
              textShadow:`0 0 30px ${vc}88`,
            }}>
              {result.verdict}
            </div>
            {/* confidence bar */}
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{flex:1,background:"rgba(255,255,255,0.15)",borderRadius:2,height:8,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${result.confidence}%`,background:"rgba(255,255,255,0.85)",transition:"width 1.2s ease",borderRadius:2}}/>
              </div>
              <div className="mono" style={{fontSize:13,fontWeight:700,color:"#fff",minWidth:46}}>{result.confidence}%</div>
              <div className="mono" style={{fontSize:9,color:"rgba(255,255,255,0.5)",letterSpacing:1}}>CONFIDENCE</div>
            </div>
          </div>

          {/* summary */}
          <div style={{background:T.cream,border:`1px solid ${vc}44`,borderRadius:2,padding:"11px 14px",fontSize:13,color:T.soilMid,lineHeight:1.7,marginBottom:10}}>
            {result.summary}
          </div>

          {/* flags */}
          {result.flags.length>0&&(
            <div style={{marginBottom:10}}>
              <div className="mono" style={{fontSize:9,color:T.red,letterSpacing:1.5,marginBottom:6}}>⚑ ANOMALIES DETECTED</div>
              {result.flags.map((f,i)=>(
                <div key={i} className="fade-in" style={{display:"flex",gap:10,background:T.redPale,border:`1px solid ${T.red}55`,borderRadius:2,padding:"7px 12px",marginBottom:5,fontSize:12,alignItems:"flex-start"}}>
                  <span style={{color:T.red,fontWeight:700,flexShrink:0}}>⚑</span>
                  <span style={{color:"#7f1d1d"}}>{f}</span>
                </div>
              ))}
            </div>
          )}

          {/* recommendation */}
          <div style={{background:result.verdict==="FLAGGED"?T.redPale:result.verdict==="REVIEW"?T.goldPale:"#DCFCE7",border:`1px solid ${vc}44`,borderRadius:2,padding:"10px 14px"}}>
            <div className="mono" style={{fontSize:9,color:vc,letterSpacing:1.5,marginBottom:4}}>RECOMMENDATION</div>
            <div style={{fontSize:13,fontWeight:600,color:T.soil}}>{result.recommendation}</div>
          </div>

          <div className="mono" style={{fontSize:9,color:T.muted,marginTop:8,textAlign:"right"}}>
            Analyzed {timeAgo(result.analyzedAt)} · ID {result.escrowId}
          </div>
        </div>
      )}

      {!running&&!result&&(
        <div style={{fontSize:13,color:T.muted,fontStyle:"italic"}}>No analysis run yet. Upload evidence and run the AI agent to audit this escrow.</div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  EVIDENCE CHECKLIST
// ═══════════════════════════════════════════════════════════════════════════════
function EvidenceChecklist({requiredDocs,uploadedNames}){
  if(!requiredDocs||requiredDocs.length===0) return null;
  const uploaded=uploadedNames||[];
  const matched=requiredDocs.map(req=>{
    const found=uploaded.some(n=>n.toLowerCase().includes(req.toLowerCase().slice(0,10)));
    return {label:req,matched:found};
  });
  const complete=matched.filter(m=>m.matched).length;
  return (
    <div style={{marginBottom:14}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
        <label className="lbl">Required Evidence ({complete}/{matched.length})</label>
        <Pill color={complete===matched.length?T.forestLight:T.gold} bg={complete===matched.length?"#DCFCE7":T.goldPale}>
          {complete===matched.length?"COMPLETE":"INCOMPLETE"}
        </Pill>
      </div>
      {matched.map((m,i)=>(
        <div key={i} className={`checklist-item${m.matched?" done":" missing"}`}>
          <span style={{fontSize:16}}>{m.matched?"✅":"⬜"}</span>
          <span style={{fontSize:13}}>{m.label}</span>
          {!m.matched&&<span style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:10,color:T.muted,marginLeft:"auto"}}>awaiting upload</span>}
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  DETAIL MODAL
// ═══════════════════════════════════════════════════════════════════════════════
function DetailModal({escrow:e,currentUser,currentRole,now,onClose,onAddEvidence,onAddNote,onDispute,onCancel,onResolve,analyses,onRunAnalysis}){
  const [noteText,setNoteText]=useState("");
  const [showDispute,setShowDispute]=useState(false);
  const [showResolve,setShowResolve]=useState(false);
  const [showExport,setShowExport]=useState(false);
  const [previewImg,setPreviewImg]=useState(null);
  const fileRef=useRef();

  const isSender=currentUser===e.sender;
  const isReceiver=currentUser===e.receiver;
  const isAuditor=currentRole==="auditor";
  const isParty=isSender||isReceiver;
  const canAct=isParty&&["held","partial"].includes(e.status);
  const uploadedNames=(e.evidence||[]).map(d=>d.name);

  function handleFiles(ev){
    const files=Array.from(ev.target.files);
    if(!files.length)return;
    const big=files.find(f=>f.size>10*1024*1024);
    if(big){alert(`"${big.name}" exceeds 10 MB.`);return;}
    Promise.all(files.map(f=>new Promise(res=>{
      const r=new FileReader();
      r.onload=()=>res({name:f.name,size:f.size,type:f.type,dataUrl:r.result,uploadedBy:currentUser,uploadedAt:Date.now()/1000});
      r.readAsDataURL(f);
    }))).then(docs=>onAddEvidence(e.id,docs));
    ev.target.value="";
  }

  function submitNote(){
    if(!noteText.trim())return;
    onAddNote(e.id,{text:noteText.trim(),author:currentUser,createdAt:Date.now()/1000});
    setNoteText("");
  }

  const sb=T.status[e.status]?.border||T.border;

  return(
    <>
    <Modal title={e.description} subtitle={`ESCROW #${e.id} · ${ESCROW_TYPES[e.type]?.label?.toUpperCase()}`} onClose={onClose} wide>

      {/* Status + amount */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:T.cream,border:`1px solid ${T.border}`,borderLeft:`4px solid ${sb}`,borderRadius:2,padding:"12px 16px",marginBottom:16}}>
        <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
          <Badge status={e.status}/>
          <WalletTag wallet={e.senderWallet}/>
          <span style={{fontFamily:"'IBM Plex Mono',monospace",fontSize:10,color:T.gold}}>──XRP──▶</span>
          <WalletTag wallet={e.receiverWallet}/>
        </div>
        <div style={{textAlign:"right",flexShrink:0}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:900,color:T.soil}}>{e.amount.toLocaleString()}</div>
          <div className="mono" style={{fontSize:10,color:T.muted}}>{e.currency}</div>
        </div>
      </div>

      {/* Parties */}
      <div style={{display:"flex",gap:12,alignItems:"center",marginBottom:16,padding:"12px 16px",background:T.cream,border:`1px solid ${T.border}`,borderRadius:2,flexWrap:"wrap"}}>
        <Avatar name={e.sender}/><div style={{fontSize:13}}><div style={{fontWeight:600}}>{e.sender}</div><div className="mono" style={{fontSize:9,color:T.muted}}>SENDER</div></div>
        <div style={{flex:1,borderTop:`2px dashed ${T.gold}`,margin:"0 8px",minWidth:30}}/>
        <span className="mono" style={{fontSize:9,background:T.soil,color:T.gold,padding:"2px 8px",borderRadius:2,flexShrink:0}}>XRP LEDGER</span>
        <div style={{flex:1,borderTop:`2px dashed ${T.gold}`,margin:"0 8px",minWidth:30}}/>
        <div style={{fontSize:13,textAlign:"right"}}><div style={{fontWeight:600}}>{e.receiver}</div><div className="mono" style={{fontSize:9,color:T.muted}}>RECEIVER</div></div>
        <Avatar name={e.receiver}/>
      </div>

      {/* Milestone condition */}
      {e.condition&&<div style={{background:T.goldPale,border:`1px solid ${T.gold}`,borderRadius:2,padding:"10px 14px",fontSize:13,marginBottom:14}}>🎯 <strong>Milestone:</strong> {e.condition}</div>}

      {/* Dispute */}
      {e.disputeReason&&(
        <div style={{background:T.redPale,border:`1px solid ${T.red}`,borderRadius:2,padding:"10px 14px",fontSize:13,marginBottom:14}}>
          <div>⚠ <strong>Dispute ({e.disputedBy}):</strong> {e.disputeReason}</div>
          {e.resolutionNotes&&<div style={{marginTop:8,paddingTop:8,borderTop:`1px solid ${T.red}44`}}>
            <span className="mono" style={{fontSize:10,color:T.forestLight}}>RESOLVED by {e.resolvedBy}</span><br/>
            <span style={{fontSize:12}}>{e.resolutionNotes}</span>
          </div>}
        </div>
      )}

      {/* Timers */}
      {(e.type==="time"||e.type==="conditional")&&["held","partial"].includes(e.status)&&(
        <div style={{display:"flex",gap:24,fontSize:12,marginBottom:14,padding:"10px 16px",background:T.cream,border:`1px solid ${T.border}`,borderRadius:2,flexWrap:"wrap"}}>
          <span>⏱ Release in: <Countdown seconds={Math.max(0,Math.round(e.finishAfter-now))}/></span>
          {e.expiryAt&&<span style={{color:T.muted}}>💀 Expires: <Countdown seconds={Math.max(0,Math.round(e.expiryAt-now))}/></span>}
        </div>
      )}

      {/* Installment tranches */}
      {e.type==="installment"&&e.tranches&&(
        <div style={{marginBottom:14}}>
          <label className="lbl" style={{marginBottom:8}}>Disbursement Schedule</label>
          {e.tranches.map((t,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:t.status==="released"?"#DCFCE7":t.status==="expired"?"#FEE2E2":T.cream,border:`1px solid ${t.status==="released"?T.forestLight:t.status==="expired"?T.red:T.border}`,borderRadius:2,padding:"8px 12px",marginBottom:5,fontSize:13}}>
              <span className="mono" style={{fontSize:11}}>Stage {i+1}</span>
              <strong>{t.amount.toLocaleString()} {e.currency}</strong>
              <span>{t.status==="released"?<span style={{color:T.forestLight,fontWeight:600}}>✓ Disbursed</span>:t.status==="expired"?<span style={{color:T.red,fontWeight:600}}>✗ Expired</span>:<Countdown seconds={Math.max(0,Math.round(t.finishAfter-now))}/>}</span>
            </div>
          ))}
        </div>
      )}

      <KenteLine/>

      {/* Evidence Checklist */}
      <EvidenceChecklist requiredDocs={e.requiredDocs} uploadedNames={uploadedNames}/>

      {/* Evidence uploads */}
      <div style={{marginBottom:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <label className="lbl">Evidence Documents ({(e.evidence||[]).length})</label>
          {isParty&&<><input ref={fileRef} type="file" multiple style={{display:"none"}} onChange={handleFiles}/><button className="btn btn-forest btn-sm" onClick={()=>fileRef.current.click()}>+ Attach File</button></>}
        </div>
        {(e.evidence||[]).length===0
          ?<p style={{fontSize:12,color:T.muted,fontStyle:"italic"}}>No documents attached yet.</p>
          :(e.evidence||[]).map((doc,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,background:T.cream,border:`1px solid ${T.border}`,borderRadius:2,padding:"8px 12px",marginBottom:6}}>
              <span style={{fontSize:18}}>{fileIcon(doc.type)}</span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{doc.name}</div>
                <div className="mono" style={{fontSize:10,color:T.muted}}>{fmtBytes(doc.size)} · {doc.uploadedBy} · {timeAgo(doc.uploadedAt)}</div>
              </div>
              {doc.type?.startsWith("image/")&&<img src={doc.dataUrl} alt="" onClick={()=>setPreviewImg(doc)} style={{width:38,height:38,objectFit:"cover",borderRadius:2,border:`1px solid ${T.border}`,cursor:"pointer"}}/>}
              <a href={doc.dataUrl} download={doc.name} className="mono" style={{fontSize:11,color:T.sky,textDecoration:"none"}}>↓</a>
            </div>
          ))
        }
      </div>

      {/* AI Analysis */}
      <div style={{marginBottom:16}}>
        <AIPanel escrow={e} analyses={analyses} onRunAnalysis={onRunAnalysis}/>
      </div>

      <KenteLine/>

      {/* Activity log */}
      <div style={{marginBottom:16}}>
        <label className="lbl" style={{marginBottom:8}}>Activity Log ({(e.notes||[]).length})</label>
        <div style={{maxHeight:190,overflowY:"auto",display:"flex",flexDirection:"column",gap:6,marginBottom:10}}>
          {(e.notes||[]).length===0
            ?<p style={{fontSize:12,color:T.muted,fontStyle:"italic"}}>No activity yet.</p>
            :[...(e.notes||[])].reverse().map((n,i)=>(
              <div key={i} style={{background:n.author==="System"?"#F0F8FF":T.cream,border:`1px solid ${n.author==="System"?"#BFDBFE":T.border}`,borderRadius:2,padding:"7px 12px",fontSize:13}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                  <strong className="mono" style={{fontSize:11,color:n.author==="System"?T.sky:T.soil}}>{n.author}</strong>
                  <span className="mono" style={{fontSize:9,color:T.muted}}>{timeAgo(n.createdAt)}</span>
                </div>
                <div style={{color:T.soilMid,lineHeight:1.5}}>{n.text}</div>
              </div>
            ))
          }
        </div>
        {isParty&&(
          <div style={{display:"flex",gap:8}}>
            <input className="inp" style={{flex:1}} placeholder="Add update or note…" value={noteText} onChange={e=>setNoteText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitNote()}/>
            <button className="btn btn-primary" style={{padding:"7px 14px"}} onClick={submitNote} disabled={!noteText.trim()}>Post</button>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{display:"flex",gap:8,justifyContent:"space-between",flexWrap:"wrap",borderTop:`1px solid ${T.border}`,paddingTop:14}}>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <button className="btn btn-ghost btn-sm" onClick={()=>setShowExport(true)}>↓ Audit Report</button>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {canAct&&e.status!=="disputed"&&<button className="btn btn-danger btn-sm" onClick={()=>setShowDispute(true)}>⚠ Dispute</button>}
          {isAuditor&&e.status==="disputed"&&<button className="btn btn-resolve btn-sm" onClick={()=>setShowResolve(true)}>⚖ Resolve Dispute</button>}
          {isSender&&canAct&&<button className="btn btn-danger btn-sm" onClick={()=>{onCancel(e.id);onClose();}}>Cancel & Refund</button>}
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </Modal>

    {previewImg&&(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.92)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>setPreviewImg(null)}>
        <img src={previewImg.dataUrl} alt={previewImg.name} style={{maxWidth:"90vw",maxHeight:"88vh",borderRadius:3}}/>
        <span style={{position:"absolute",top:20,right:24,color:"#fff",fontSize:28,cursor:"pointer"}} onClick={()=>setPreviewImg(null)}>✕</span>
      </div>
    )}
    {showDispute&&<DisputeModal escrow={e} currentUser={currentUser} onDispute={onDispute} onClose={()=>setShowDispute(false)}/>}
    {showResolve&&<ResolveModal escrow={e} currentUser={currentUser} onResolve={onResolve} onClose={()=>setShowResolve(false)}/>}
    {showExport&&<ExportModal escrow={e} analyses={analyses} onClose={()=>setShowExport(false)}/>}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ESCROW CARD
// ═══════════════════════════════════════════════════════════════════════════════
function EscrowCard({escrow:e,currentUser,now,onOpen}){
  const sb=T.status[e.status]?.border||T.border;
  const analysis_needed=(e.evidence||[]).length>0;
  return(
    <div className="card card-hover fade-in" onClick={onOpen} style={{padding:16,borderLeft:`4px solid ${sb}`}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:10,flexWrap:"wrap"}}>
        <div style={{display:"flex",gap:10,alignItems:"flex-start",flex:1}}>
          <span style={{fontSize:20,flexShrink:0}}>{ESCROW_TYPES[e.type].icon}</span>
          <div>
            <div className="mono" style={{fontSize:9,color:T.muted,marginBottom:3}}>#{e.id} · {e.type.toUpperCase()}</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:700,color:T.soil,lineHeight:1.3}}>{e.description}</div>
            {e.condition&&<div style={{fontSize:12,color:T.muted,marginTop:3}}>🎯 {e.condition}</div>}
          </div>
        </div>
        <div style={{textAlign:"right",flexShrink:0}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:T.soil}}>{e.amount.toLocaleString()} <span style={{fontSize:12,color:T.muted}}>{e.currency}</span></div>
          <Badge status={e.status}/>
        </div>
      </div>

      <div style={{display:"flex",gap:8,alignItems:"center",margin:"10px 0 6px",fontSize:12,color:T.muted,flexWrap:"wrap"}}>
        <Avatar name={e.sender} size={18}/>
        <span style={{fontWeight:600}}>{e.sender}</span>
        <span className="mono" style={{fontSize:10,color:T.gold}}>──▶</span>
        <Avatar name={e.receiver} size={18}/>
        <span style={{fontWeight:600}}>{e.receiver}</span>
        {e.region&&<Pill color={T.soilLight} bg={T.cream}>{e.region||""}</Pill>}
      </div>

      {(e.type==="time"||e.type==="conditional")&&e.status==="held"&&(
        <div style={{fontSize:12,color:T.soilMid,marginBottom:4}}>⏱ <Countdown seconds={Math.max(0,Math.round(e.finishAfter-now))}/></div>
      )}

      {e.type==="installment"&&e.tranches&&(
        <div style={{marginTop:8}}>
          <div style={{display:"flex",gap:3,marginBottom:3}}>
            {e.tranches.map((t,i)=><div key={i} style={{flex:1,height:6,borderRadius:2,background:t.status==="released"?T.forestLight:t.status==="expired"?T.red:T.creamDark}} title={`Stage ${i+1}: ${t.status}`}/>)}
          </div>
          <div className="mono" style={{fontSize:10,color:T.muted}}>
            {e.tranches.filter(t=>t.status==="released").length}/{e.tranches.length} stages released
          </div>
        </div>
      )}

      <div style={{display:"flex",gap:12,marginTop:8,fontFamily:"'IBM Plex Mono',monospace",fontSize:10,color:T.muted,flexWrap:"wrap",alignItems:"center"}}>
        {(e.evidence||[]).length>0&&<span>📎 {e.evidence.length} doc{e.evidence.length!==1?"s":""}</span>}
        {(e.notes||[]).length>0&&<span>💬 {e.notes.length}</span>}
        {e.disputeReason&&<span style={{color:T.red,fontWeight:700}}>⚠ DISPUTED</span>}
        {e.resolutionNotes&&<span style={{color:T.forestLight,fontWeight:700}}>⚖ RESOLVED</span>}
        <span style={{marginLeft:"auto"}}>{timeAgo(e.createdAt)}</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  SENDER DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function SenderDashboard({escrows,users,user,now,setDetail,setTab}){
  const mine=escrows.filter(e=>e.sender===user.name);
  const totalAmt=mine.reduce((s,e)=>s+e.amount,0);
  const relAmt=mine.filter(e=>e.status==="released").reduce((s,e)=>s+e.amount,0);
  const active=mine.filter(e=>["held","partial"].includes(e.status));
  const disputed=mine.filter(e=>e.status==="disputed");
  const currencies=[...new Set(mine.map(e=>e.currency))];

  return(
    <div className="fade-in">
      <div style={{marginBottom:20}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.soil}}>Disbursement Overview</div>
        <div className="mono" style={{fontSize:10,color:T.muted,marginTop:2,letterSpacing:1.5}}>DONOR · FUND MANAGER VIEW · {user.org.toUpperCase()}</div>
      </div>

      <div className="grid-4" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:24}}>
        {[[`${totalAmt.toLocaleString()}`,`${currencies[0]||"XRP"} committed`,T.gold],[`${relAmt.toLocaleString()}`,`${currencies[0]||"XRP"} disbursed`,T.forestLight],[active.length,"active escrows",T.sky],[disputed.length,"disputed",T.red]].map(([v,l,c],i)=>(
          <div key={i} className="stat-card" style={{borderTopColor:c}}>
            <div className="mono" style={{fontSize:9,letterSpacing:1.5,textTransform:"uppercase",color:T.muted,marginBottom:6}}>{l}</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:c}}>{v}</div>
          </div>
        ))}
      </div>

      {/* Region breakdown */}
      {mine.length>0&&(
        <div className="card" style={{padding:16,marginBottom:20}}>
          <div className="mono" style={{fontSize:10,letterSpacing:1.5,color:T.muted,marginBottom:12,textTransform:"uppercase"}}>Disbursements by Region</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
            {[...new Set(mine.map(e=>e.region||"Unknown"))].map(region=>{
              const regionEscrows=mine.filter(e=>(e.region||"Unknown")===region);
              const total=regionEscrows.reduce((s,e)=>s+e.amount,0);
              return(
                <div key={region} style={{background:T.cream,border:`1px solid ${T.border}`,borderRadius:2,padding:"8px 14px"}}>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:13,fontWeight:700}}>{region}</div>
                  <div className="mono" style={{fontSize:10,color:T.muted}}>{regionEscrows.length} escrow{regionEscrows.length!==1?"s":""} · {total.toLocaleString()}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.soil}}>Your Escrows ({mine.length})</div>
        <button className="btn btn-primary" onClick={()=>setTab("create")}>+ New Disbursement</button>
      </div>
      {mine.length===0
        ?<div style={{textAlign:"center",padding:48,color:T.muted,border:`2px dashed ${T.border}`,borderRadius:3,fontStyle:"italic"}}>No disbursements yet — create your first.</div>
        :<div style={{display:"flex",flexDirection:"column",gap:10}}>{mine.map(e=><EscrowCard key={e.id} escrow={e} currentUser={user.name} now={now} onOpen={()=>setDetail(e)}/>)}</div>
      }
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  RECEIVER DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function ReceiverDashboard({escrows,user,now,setDetail}){
  const mine=escrows.filter(e=>e.receiver===user.name);
  const pending=mine.filter(e=>["held","partial"].includes(e.status));
  const received=mine.filter(e=>e.status==="released");
  const relAmt=received.reduce((s,e)=>s+e.amount,0);
  const pendAmt=pending.reduce((s,e)=>s+e.amount,0);

  return(
    <div className="fade-in">
      <div style={{marginBottom:20}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.soil}}>Project Funding</div>
        <div className="mono" style={{fontSize:10,color:T.muted,marginTop:2,letterSpacing:1.5}}>IMPLEMENTER VIEW · {user.org.toUpperCase()}</div>
      </div>

      <div className="grid-3" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:24}}>
        {[[`${relAmt.toLocaleString()}`,"funds received",T.forestLight],[`${pendAmt.toLocaleString()}`,"awaiting release",T.gold],[mine.filter(e=>e.status==="disputed").length,"under dispute",T.red]].map(([v,l,c],i)=>(
          <div key={i} className="stat-card" style={{borderTopColor:c}}>
            <div className="mono" style={{fontSize:9,letterSpacing:1.5,textTransform:"uppercase",color:T.muted,marginBottom:6}}>{l}</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:c}}>{v}</div>
          </div>
        ))}
      </div>

      {/* Action required */}
      {pending.length>0&&(
        <div style={{background:T.goldPale,border:`1px solid ${T.gold}`,borderRadius:3,padding:"16px 18px",marginBottom:20}}>
          <div className="mono" style={{fontSize:11,fontWeight:700,color:T.soilMid,marginBottom:12,letterSpacing:1}}>
            ACTION REQUIRED — UPLOAD EVIDENCE TO UNLOCK FUNDS
          </div>
          {pending.map(e=>{
            const uploaded=(e.evidence||[]).length;
            const req=(e.requiredDocs||[]).length;
            return(
              <div key={e.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:T.white,border:`1px solid ${T.border}`,borderRadius:2,padding:"12px 16px",marginBottom:8,cursor:"pointer"}} onClick={()=>setDetail(e)}>
                <div>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:700}}>{e.description}</div>
                  <div className="mono" style={{fontSize:10,color:T.muted}}>from {e.sender}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontFamily:"'Playfair Display',serif",fontWeight:700,color:T.forest}}>{fmtAmt(e.amount,e.currency)}</div>
                  <div className="mono" style={{fontSize:10,color:req>0&&uploaded<req?T.red:T.gold}}>
                    {req>0?`${uploaded}/${req} docs · `:`${uploaded} doc${uploaded!==1?"s":""} · `}click to upload
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.soil,marginBottom:12}}>All Assigned Escrows ({mine.length})</div>
      {mine.length===0
        ?<div style={{textAlign:"center",padding:40,color:T.muted,border:`2px dashed ${T.border}`,borderRadius:3,fontStyle:"italic"}}>No funds assigned to your project yet.</div>
        :<div style={{display:"flex",flexDirection:"column",gap:10}}>{mine.map(e=><EscrowCard key={e.id} escrow={e} currentUser={user.name} now={now} onOpen={()=>setDetail(e)}/>)}</div>
      }
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  AUDITOR DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function AuditorDashboard({escrows,user,now,setDetail,analyses,onRunAnalysis}){
  const disputed=escrows.filter(e=>e.status==="disputed");
  const needsAudit=escrows.filter(e=>["held","partial"].includes(e.status)&&(e.evidence||[]).length>0&&!analyses[e.id]);
  const flagged=Object.values(analyses).filter(a=>a.verdict==="FLAGGED").length;
  const approved=Object.values(analyses).filter(a=>a.verdict==="APPROVED").length;
  const totalFunds=escrows.reduce((s,e)=>s+e.amount,0);
  const relFunds=escrows.filter(e=>e.status==="released").reduce((s,e)=>s+e.amount,0);
  const flow=totalFunds>0?Math.round(relFunds/totalFunds*100):0;

  // Regional breakdown
  const byRegion={};
  escrows.forEach(e=>{
    const r=e.region||"Unknown";
    if(!byRegion[r])byRegion[r]={count:0,amount:0,released:0};
    byRegion[r].count++;
    byRegion[r].amount+=e.amount;
    if(e.status==="released")byRegion[r].released+=e.amount;
  });

  return(
    <div className="fade-in">
      <div style={{marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.soil}}>Oversight Console</div>
          <span className="mono" style={{fontSize:9,background:T.sky,color:"#fff",padding:"3px 10px",borderRadius:2,letterSpacing:1}}>AI AGENT ACTIVE</span>
        </div>
        <div className="mono" style={{fontSize:10,color:T.muted,marginTop:2,letterSpacing:1.5}}>FULL LEDGER · EVIDENCE AUDITOR · DISPUTE ARBITRATOR · {user.org.toUpperCase()}</div>
      </div>

      {/* Fund flow */}
      <div style={{background:T.soil,borderRadius:3,padding:"20px 24px",marginBottom:20,color:T.cream}}>
        <div className="mono" style={{fontSize:10,letterSpacing:1.5,color:T.gold,marginBottom:8}}>GLOBAL FUND FLOW TRANSPARENCY</div>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:8,fontSize:13,flexWrap:"wrap",gap:8}}>
          <span>Released: <strong className="mono" style={{color:T.goldLight}}>{relFunds.toLocaleString()}</strong></span>
          <span className="mono" style={{color:T.gold,fontSize:16,fontWeight:700}}>{flow}%</span>
          <span>Committed: <strong className="mono">{totalFunds.toLocaleString()}</strong></span>
        </div>
        <div style={{background:`${T.soilLight}55`,borderRadius:2,height:12,overflow:"hidden",marginBottom:16}}>
          <div style={{height:"100%",width:`${flow}%`,background:`linear-gradient(90deg,${T.forestLight},${T.goldLight})`,transition:"width .8s",borderRadius:2}}/>
        </div>
        <div className="grid-4" style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,flexWrap:"wrap"}}>
          {[["Escrows",escrows.length,T.gold],["Disputed",disputed.length,T.red],["Analyzed",Object.keys(analyses).length,T.skyLight],["Flagged",flagged,T.red],["Approved",approved,T.forestLight]].map(([l,v,c])=>(
            <div key={l}><div className="mono" style={{fontSize:9,color:T.mutedLight,marginBottom:2,letterSpacing:1}}>{l}</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:c}}>{v}</div></div>
          ))}
        </div>
      </div>

      {/* Impact metrics by region */}
      {Object.keys(byRegion).length>0&&(
        <div className="card" style={{padding:16,marginBottom:20}}>
          <div className="mono" style={{fontSize:10,letterSpacing:1.5,color:T.muted,marginBottom:14,textTransform:"uppercase"}}>🌍 Diaspora Impact by Region</div>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {Object.entries(byRegion).map(([region,data])=>{
              const pct=data.amount>0?Math.round(data.released/data.amount*100):0;
              return(
                <div key={region} style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
                  <div style={{minWidth:140,fontSize:13,fontWeight:600}}>{region}</div>
                  <div style={{flex:1,background:T.creamDark,borderRadius:2,height:8,overflow:"hidden",minWidth:80}}>
                    <div style={{height:"100%",width:`${pct}%`,background:T.forestLight,transition:"width .8s",borderRadius:2}}/>
                  </div>
                  <div className="mono" style={{fontSize:10,color:T.muted,minWidth:80,textAlign:"right"}}>{data.count} escrow{data.count!==1?"s":""} · {pct}% released</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dispute queue */}
      {disputed.length>0&&(
        <div style={{marginBottom:20}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.red,marginBottom:10}}>⚠ Dispute Queue ({disputed.length})</div>
          {disputed.map(e=>(
            <div key={e.id} className="card card-hover" onClick={()=>setDetail(e)} style={{padding:14,marginBottom:8,borderLeft:`4px solid ${T.red}`}}>
              <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
                <div><span className="mono" style={{fontSize:10,color:T.muted}}>#{e.id} </span><strong>{e.description}</strong></div>
                <span style={{fontFamily:"'Playfair Display',serif",fontWeight:700,color:T.red}}>{fmtAmt(e.amount,e.currency)}</span>
              </div>
              <div style={{fontSize:12,color:T.red,marginTop:6}}>⚑ {e.disputeReason}</div>
              <div className="mono" style={{fontSize:10,color:T.muted,marginTop:4}}>by {e.disputedBy} · {e.sender} → {e.receiver}</div>
            </div>
          ))}
        </div>
      )}

      {/* Awaiting AI analysis */}
      {needsAudit.length>0&&(
        <div style={{marginBottom:20}}>
          <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.sky,marginBottom:10}}>🤖 Awaiting AI Analysis ({needsAudit.length})</div>
          {needsAudit.map(e=>(
            <div key={e.id} className="card card-hover" onClick={()=>setDetail(e)} style={{padding:14,marginBottom:8,borderLeft:`4px solid ${T.sky}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
                <div><span className="mono" style={{fontSize:10,color:T.muted}}>#{e.id} </span><strong>{e.description}</strong></div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <span className="mono" style={{fontSize:10,color:T.sky}}>📎 {(e.evidence||[]).length} doc{(e.evidence||[]).length!==1?"s":""}</span>
                  <button className="btn btn-sky btn-sm" onClick={ev=>{ev.stopPropagation();setDetail(e);}}>Audit →</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:T.soil,marginBottom:12}}>Full Ledger ({escrows.length})</div>
      {escrows.length===0
        ?<div style={{textAlign:"center",padding:48,color:T.muted,border:`2px dashed ${T.border}`,borderRadius:3,fontStyle:"italic"}}>No escrow records on ledger.</div>
        :<div style={{display:"flex",flexDirection:"column",gap:10}}>{escrows.map(e=><EscrowCard key={e.id} escrow={e} currentUser={user.name} now={now} onOpen={()=>setDetail(e)}/>)}</div>
      }
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CREATE FORM
// ═══════════════════════════════════════════════════════════════════════════════
function CreateForm({users,currentUser,now,onCreated}){
  const [selectedTemplate,setSelectedTemplate]=useState(null);
  const [form,setForm]=useState({type:"time",receiver:"",description:"",amount:"",currency:"XRP",delaySeconds:"30",condition:"",expirySeconds:"60",installments:"3",installmentDelay:"20",note:"",region:"West Africa",requiredDocs:[]});
  const [err,setErr]=useState("");
  const [newDoc,setNewDoc]=useState("");

  const otherUsers=users.filter(u=>u.name!==currentUser.name);

  useEffect(()=>{
    if(!otherUsers.find(u=>u.name===form.receiver)){
      setForm(f=>({...f,receiver:otherUsers[0]?.name||""}));
    }
  },[currentUser,users]);

  function applyTemplate(t){
    setSelectedTemplate(t.id);
    setForm(f=>({...f,type:t.type,description:t.description,amount:t.amount.toString(),currency:t.currency,
      ...(t.delaySeconds?{delaySeconds:t.delaySeconds.toString()}:{}),
      ...(t.expirySeconds?{expirySeconds:t.expirySeconds.toString()}:{}),
      ...(t.condition?{condition:t.condition}:{}),
      ...(t.installments?{installments:t.installments.toString()}:{}),
      ...(t.installmentDelay?{installmentDelay:t.installmentDelay.toString()}:{}),
      requiredDocs:[...(t.requiredDocs||[])],
    }));
  }

  function addDoc(){if(newDoc.trim()){setForm(f=>({...f,requiredDocs:[...f.requiredDocs,newDoc.trim()]}));setNewDoc("");}}
  function removeDoc(i){setForm(f=>({...f,requiredDocs:f.requiredDocs.filter((_,j)=>j!==i)}));}
  function setF(k,v){setForm(f=>({...f,[k]:v}));}

  function handleCreate(){
    const {type,receiver,description,amount,currency,delaySeconds,condition,expirySeconds,installments,installmentDelay,note,region,requiredDocs}=form;
    if(!description.trim()){setErr("Project description required.");return;}
    if(!amount||isNaN(amount)||+amount<=0){setErr("Valid amount required.");return;}
    if(!receiver||receiver===currentUser.name){setErr("Select a valid receiver.");return;}
    if(type==="conditional"&&!condition.trim()){setErr("Milestone condition required.");return;}
    if((type==="time"||type==="conditional")&&+delaySeconds<1){setErr("Release delay must be ≥ 1s.");return;}
    if(type==="installment"&&+installmentDelay<1){setErr("Stage delay must be ≥ 1s.");return;}
    setErr("");
    const nowSec=now/1000;
    const receiverUser=users.find(u=>u.name===receiver);
    const initNotes=note.trim()?[{text:note.trim(),author:currentUser.name,createdAt:nowSec}]:[];
    const base={id:genId(),type,sender:currentUser.name,senderWallet:currentUser.wallet,receiver,receiverWallet:receiverUser?.wallet||"",description:description.trim(),amount:+amount,currency,createdAt:nowSec,status:"held",evidence:[],notes:initNotes,region,requiredDocs:[...requiredDocs]};
    let escrow;
    if(type==="time")escrow={...base,finishAfter:nowSec+ +delaySeconds,expiryAt:nowSec+ +delaySeconds+ +expirySeconds};
    else if(type==="conditional")escrow={...base,condition:condition.trim(),finishAfter:nowSec+ +delaySeconds,expiryAt:nowSec+ +delaySeconds+ +expirySeconds};
    else{
      const n=Math.max(2,Math.min(6,Math.round(+installments)));
      const tAmt=+(+amount/n).toFixed(2);
      const tranches=Array.from({length:n},(_,i)=>({index:i,amount:i===n-1?+((+amount)-tAmt*(n-1)).toFixed(2):tAmt,finishAfter:nowSec+ +installmentDelay*(i+1),status:"held"}));
      escrow={...base,tranches,expiryAt:nowSec+ +installmentDelay*n+ +expirySeconds};
    }
    onCreated(escrow);
  }

  const tranchePreview=form.type==="installment"&&form.amount&&!isNaN(form.amount)&&+form.amount>0?+(+form.amount/Math.max(2,Math.min(6,Math.round(+form.installments)))).toFixed(2):null;

  return(
    <div className="fade-in">
      <div style={{marginBottom:20}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.soil}}>New Disbursement</div>
        <div className="mono" style={{fontSize:10,color:T.muted,marginTop:2,letterSpacing:1.5}}>COMMIT FUNDS TO LEDGER</div>
      </div>

      {/* Templates */}
      <div style={{marginBottom:24}}>
        <label className="lbl" style={{marginBottom:10}}>Quick Templates — Common Diaspora Use Cases</label>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}} className="grid-3">
          {TEMPLATES.map(t=>(
            <div key={t.id} onClick={()=>applyTemplate(t)} className="card card-hover"
              style={{padding:"12px 14px",borderTop:`3px solid ${selectedTemplate===t.id?T.gold:T.border}`,opacity:selectedTemplate===t.id?1:0.75}}>
              <div style={{fontSize:20,marginBottom:4}}>{t.icon}</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:13,fontWeight:700}}>{t.label}</div>
              <div className="mono" style={{fontSize:9,color:T.muted,marginTop:3}}>{t.currency} {t.amount.toLocaleString()} · {ESCROW_TYPES[t.type].label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{padding:24}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontSize:17,marginBottom:18,color:T.soil}}>
          {ESCROW_TYPES[form.type].icon} Escrow Configuration
        </div>

        {/* Type */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:16}} className="grid-3">
          {Object.entries(ESCROW_TYPES).map(([key,meta])=>(
            <div key={key} onClick={()=>setF("type",key)} className="card card-hover"
              style={{padding:12,borderTop:`3px solid ${form.type===key?T.gold:T.border}`,opacity:form.type===key?1:0.6,textAlign:"center"}}>
              <div style={{fontSize:18}}>{meta.icon}</div>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:13,fontWeight:700,marginTop:4}}>{meta.label}</div>
              <div style={{fontSize:11,color:T.muted,marginTop:3}}>{meta.desc}</div>
            </div>
          ))}
        </div>

        {/* Core fields */}
        <div className="grid-2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
          <div>
            <label className="lbl">Sender (You)</label>
            <div style={{display:"flex",gap:8,alignItems:"center",background:T.cream,border:`1.5px solid ${T.border}`,borderRadius:2,padding:"8px 11px"}}>
              <Avatar name={currentUser.name} size={22}/>
              <div><div style={{fontSize:13,fontWeight:600}}>{currentUser.name}</div><WalletTag wallet={currentUser.wallet}/></div>
            </div>
          </div>
          <div>
            <label className="lbl">Receiver / Project</label>
            <select className="inp" value={form.receiver} onChange={e=>setF("receiver",e.target.value)}>
              {otherUsers.map(u=><option key={u.name} value={u.name}>{u.name} — {u.org}</option>)}
            </select>
          </div>
        </div>

        <div className="grid-2" style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:14,marginBottom:14}}>
          <div>
            <label className="lbl">Project / Milestone Description</label>
            <input className="inp" type="text" placeholder="e.g. Phase 1 — Community Water Well" value={form.description} onChange={e=>setF("description",e.target.value)}/>
          </div>
          <div>
            <label className="lbl">Diaspora Region</label>
            <select className="inp" value={form.region} onChange={e=>setF("region",e.target.value)}>
              {Object.keys(REGIONS).map(r=><option key={r}>{r}</option>)}
            </select>
          </div>
        </div>

        <div className="grid-3" style={{display:"grid",gridTemplateColumns:"2fr 1fr 100px",gap:14,marginBottom:14}}>
          <div><label className="lbl">Amount</label><input className="inp" type="number" min="0.01" step="0.01" placeholder="e.g. 5000" value={form.amount} onChange={e=>setF("amount",e.target.value)}/></div>
          <div><label className="lbl">Currency</label><select className="inp" value={form.currency} onChange={e=>setF("currency",e.target.value)}>{ALL_CURRENCIES.map(c=><option key={c}>{c}</option>)}</select></div>
          <div style={{display:"flex",alignItems:"flex-end"}}>{form.amount&&!isNaN(form.amount)&&<div style={{background:T.cream,border:`1px solid ${T.border}`,borderRadius:2,padding:"8px 10px",fontSize:12,width:"100%",textAlign:"center",fontFamily:"'Playfair Display',serif",fontWeight:700}}>{parseFloat(form.amount).toLocaleString()}<br/><span style={{fontSize:9,color:T.muted,fontFamily:"'IBM Plex Mono',monospace"}}>{form.currency}</span></div>}</div>
        </div>

        {/* Type-specific */}
        {(form.type==="time"||form.type==="conditional")&&(
          <>
            {form.type==="conditional"&&<div style={{marginBottom:14}}><label className="lbl">Milestone Condition</label><input className="inp" type="text" placeholder="e.g. Submit signed completion certificate + photographic evidence" value={form.condition} onChange={e=>setF("condition",e.target.value)}/></div>}
            <div className="grid-2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
              <div><label className="lbl">Release After (seconds)</label><input className="inp" type="number" min="1" value={form.delaySeconds} onChange={e=>setF("delaySeconds",e.target.value)}/><div className="mono" style={{fontSize:9,color:T.muted,marginTop:3}}>use small values to demo</div></div>
              <div><label className="lbl">Expiry Window (seconds)</label><input className="inp" type="number" min="1" value={form.expirySeconds} onChange={e=>setF("expirySeconds",e.target.value)}/></div>
            </div>
          </>
        )}
        {form.type==="installment"&&(
          <div className="grid-3" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14,marginBottom:14}}>
            <div><label className="lbl">Stages (2–6)</label><input className="inp" type="number" min="2" max="6" value={form.installments} onChange={e=>setF("installments",e.target.value)}/>{tranchePreview&&<div className="mono" style={{fontSize:9,color:T.muted,marginTop:3}}>≈ {tranchePreview} {form.currency}/stage</div>}</div>
            <div><label className="lbl">Seconds Between Stages</label><input className="inp" type="number" min="1" value={form.installmentDelay} onChange={e=>setF("installmentDelay",e.target.value)}/></div>
            <div><label className="lbl">Expiry After Last Stage</label><input className="inp" type="number" min="1" value={form.expirySeconds} onChange={e=>setF("expirySeconds",e.target.value)}/></div>
          </div>
        )}

        {/* Required docs checklist */}
        <div style={{marginBottom:14}}>
          <label className="lbl" style={{marginBottom:8}}>Required Evidence Checklist ({form.requiredDocs.length})</label>
          {form.requiredDocs.map((d,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,background:T.cream,border:`1px solid ${T.border}`,borderRadius:2,padding:"6px 10px",marginBottom:5}}>
              <span>☑</span><span style={{flex:1,fontSize:13}}>{d}</span>
              <button onClick={()=>removeDoc(i)} style={{background:"none",border:"none",color:T.red,cursor:"pointer",fontSize:14,padding:0}}>✕</button>
            </div>
          ))}
          <div style={{display:"flex",gap:8,marginTop:6}}>
            <input className="inp inp-sm" style={{flex:1}} placeholder="e.g. Completion certificate, GPS photo, receipts…" value={newDoc} onChange={e=>setNewDoc(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addDoc()}/>
            <button className="btn btn-ghost btn-sm" onClick={addDoc} disabled={!newDoc.trim()}>+ Add</button>
          </div>
        </div>

        <div style={{marginBottom:18}}>
          <label className="lbl">Opening Note (optional)</label>
          <input className="inp" type="text" placeholder="e.g. Earmarked for northern district — Q1 disbursement" value={form.note} onChange={e=>setF("note",e.target.value)}/>
        </div>

        {err&&<div className="mono" style={{color:T.red,fontSize:12,marginBottom:12}}>⚠ {err}</div>}
        <button className="btn btn-primary" onClick={handleCreate}>COMMIT TO LEDGER →</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ROOT APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function TrancheGuard(){
  const [users,setUsers]           = useState(INITIAL_USERS);
  const [escrows,setEscrows]       = useState([]);
  const [analyses,setAnalyses]     = useState({});
  const [currentName,setCurrentName] = useState("Amara Diallo");
  const [tab,setTab]               = useState("dashboard");
  const [now,setNow]               = useState(Date.now());
  const [showAddUser,setShowAddUser] = useState(false);
  const [detail,setDetail]         = useState(null);

  const currentUser = users.find(u=>u.name===currentName)||users[0];
  const role = currentUser?.role||"sender";

  useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id);},[]);

  // Auto-release engine
  useEffect(()=>{
    const nowSec=now/1000;
    setEscrows(prev=>prev.map(e=>{
      if(["released","cancelled","expired","disputed","resolved"].includes(e.status))return e;
      if(e.type==="time"||e.type==="conditional"){
        if(e.expiryAt&&nowSec>=e.expiryAt)return{...e,status:"expired"};
        if(nowSec>=e.finishAfter&&e.status==="held")return{...e,status:"released",releasedAt:nowSec,notes:[...(e.notes||[]),{text:"Auto-released: timer elapsed.",author:"System",createdAt:nowSec}]};
      }
      if(e.type==="installment"){
        let changed=false;
        const tranches=e.tranches.map(t=>{
          if(t.status!=="held")return t;
          if(e.expiryAt&&nowSec>=e.expiryAt)return{...t,status:"expired"};
          if(nowSec>=t.finishAfter){changed=true;return{...t,status:"released",releasedAt:nowSec};}
          return t;
        });
        if(changed){
          const allDone=tranches.every(t=>t.status==="released");
          const anyDone=tranches.some(t=>t.status==="released");
          return{...e,tranches,status:allDone?"released":anyDone?"partial":"held",notes:allDone?[...(e.notes||[]),{text:"All stages released.",author:"System",createdAt:nowSec}]:e.notes};
        }
        if(e.expiryAt&&nowSec>=e.expiryAt)return{...e,status:"expired"};
      }
      return e;
    }));
  },[now]);

  useEffect(()=>{if(detail){const u=escrows.find(e=>e.id===detail.id);if(u)setDetail(u);}},[escrows]);

  const cancelEscrow = useCallback((id)=>{
    const nowSec=now/1000;
    setEscrows(p=>p.map(e=>e.id!==id?e:{...e,status:"cancelled",notes:[...(e.notes||[]),{text:`Cancelled by ${currentName}. Funds returned.`,author:"System",createdAt:nowSec}]}));
  },[now,currentName]);

  const addEvidence = useCallback((id,docs)=>{
    setEscrows(p=>p.map(e=>e.id!==id?e:{...e,evidence:[...(e.evidence||[]),...docs],notes:[...(e.notes||[]),{text:`${currentName} uploaded: ${docs.map(d=>d.name).join(", ")}`,author:"System",createdAt:Date.now()/1000}]}));
  },[currentName]);

  const addNote = useCallback((id,note)=>{
    setEscrows(p=>p.map(e=>e.id!==id?e:{...e,notes:[...(e.notes||[]),note]}));
  },[]);

  const raiseDispute = useCallback((id,reason,by)=>{
    const nowSec=now/1000;
    setEscrows(p=>p.map(e=>e.id!==id?e:{...e,status:"disputed",disputeReason:reason,disputedBy:by,notes:[...(e.notes||[]),{text:`Dispute filed by ${by}: "${reason}"`,author:"System",createdAt:nowSec}]}));
  },[now]);

  const resolveDispute = useCallback((id,ruling,notes,by)=>{
    const nowSec=now/1000;
    const newStatus=ruling==="release"?"released":"cancelled";
    setEscrows(p=>p.map(e=>e.id!==id?e:{...e,status:newStatus,resolutionNotes:notes,resolutionRuling:ruling,resolvedBy:by,releasedAt:ruling==="release"?nowSec:undefined,notes:[...(e.notes||[]),{text:`Dispute resolved by ${by} (${ruling==="release"?"FUNDS RELEASED":"FUNDS RETURNED"}): ${notes}`,author:"System",createdAt:nowSec}]}));
  },[now]);

  const runAnalysis = useCallback((id,result)=>{
    setAnalyses(p=>({...p,[id]:result}));
    setEscrows(p=>p.map(e=>e.id!==id?e:{...e,notes:[...(e.notes||[]),{text:`AI Audit: ${result.verdict} (${result.confidence}% confidence). ${result.recommendation}`,author:"System",createdAt:Date.now()/1000}]}));
  },[]);

  const rm=ROLE_META[role];

  return(
    <>
      <style>{CSS}</style>
      <div style={{width:"100%",minHeight:"100vh",height:"100%",flex:1,background:T.cream,display:"flex",flexDirection:"column"}}>
        <div className="kente"/>

        {/* HEADER */}
        <div style={{background:T.soil,color:T.cream}}>
          <div style={{padding:"0 28px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"16px 0 12px",flexWrap:"wrap",gap:12}}>
              <div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:900,letterSpacing:2}}>
                  TRANCHE<span style={{color:T.gold}}>GUARD</span>
                </div>
                <div className="mono" style={{fontSize:9,color:T.mutedLight,letterSpacing:2.5,marginTop:2}}>
                  XRP LEDGER · TRANSPARENT DIASPORA FUND DISBURSEMENT
                </div>
              </div>

              {/* User switcher */}
              <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
                {users.map(u=>{
                  const rm=ROLE_META[u.role];
                  const active=u.name===currentName;
                  return(
                    <button key={u.name} onClick={()=>setCurrentName(u.name)} style={{display:"flex",alignItems:"center",gap:5,background:active?rm.bg:"transparent",color:active?rm.color:T.mutedLight,border:active?`1.5px solid ${rm.color}33`:`1px solid ${T.soilLight}`,borderRadius:2,padding:"5px 9px",fontSize:11,cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace",fontWeight:active?600:400,transition:"all .15s"}}>
                      <Avatar name={u.name} size={18}/>
                      <div style={{textAlign:"left",lineHeight:1.25}}>
                        <div>{u.name.split(" ")[0]}</div>
                        <div style={{fontSize:8,opacity:.7,textTransform:"uppercase",letterSpacing:.5}}>{u.role}</div>
                      </div>
                    </button>
                  );
                })}
                <button onClick={()=>setShowAddUser(true)} style={{background:"transparent",color:T.gold,border:`1px dashed ${T.gold}`,borderRadius:2,padding:"5px 9px",fontSize:10,cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace",fontWeight:600}}>+ Add</button>
              </div>
            </div>

            {/* Role + nav */}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:8}}>
              <div style={{display:"flex",alignItems:"center",gap:10,paddingBottom:12,flexWrap:"wrap"}}>
                <span style={{background:rm.bg,color:rm.color,fontFamily:"'IBM Plex Mono',monospace",fontSize:9,letterSpacing:1.5,textTransform:"uppercase",padding:"3px 10px",borderRadius:2}}>
                  {rm.icon} {rm.label}
                </span>
                <span className="mono" style={{fontSize:10,color:T.mutedLight}}>{currentUser?.org}</span>
                <span className="mono" style={{fontSize:10,color:T.soilLight}}>{REGIONS[currentUser?.region]?.flag} {currentUser?.region}</span>
              </div>
              <div style={{display:"flex",gap:2}}>
                {[["dashboard","Dashboard"],...(role==="sender"||role==="auditor"?[["create","+ New Escrow"]]:[]),["escrows",`Ledger (${escrows.length})`]].map(([t,l])=>(
                  <button key={t} onClick={()=>setTab(t)} style={{background:tab===t?T.gold:"transparent",color:tab===t?T.soil:T.mutedLight,border:"none",borderRadius:"2px 2px 0 0",padding:"7px 15px",fontSize:10,cursor:"pointer",fontFamily:"'IBM Plex Mono',monospace",fontWeight:700,letterSpacing:.5,transition:"all .15s"}}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="kente"/>

        {/* CONTENT */}
        <div style={{flex:1,padding:"28px 28px"}}>
          {tab==="dashboard"&&role==="sender"&&<SenderDashboard escrows={escrows} users={users} user={currentUser} now={now/1000} setDetail={setDetail} setTab={setTab}/>}
          {tab==="dashboard"&&role==="receiver"&&<ReceiverDashboard escrows={escrows} user={currentUser} now={now/1000} setDetail={setDetail}/>}
          {tab==="dashboard"&&role==="auditor"&&<AuditorDashboard escrows={escrows} user={currentUser} now={now/1000} setDetail={setDetail} analyses={analyses} onRunAnalysis={runAnalysis}/>}
          {tab==="create"&&<CreateForm users={users} currentUser={currentUser} now={now} onCreated={e=>{setEscrows(p=>[e,...p]);setTab("dashboard");}}/>}
          {tab==="escrows"&&(
            <div className="fade-in">
              <div style={{marginBottom:20}}>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:26,color:T.soil}}>Full Ledger</div>
                <div className="mono" style={{fontSize:10,color:T.muted,letterSpacing:1.5}}>ALL ESCROW RECORDS · READ-ONLY</div>
              </div>
              {escrows.length===0
                ?<div style={{textAlign:"center",padding:48,color:T.muted,border:`2px dashed ${T.border}`,borderRadius:3,fontStyle:"italic"}}>No records on ledger yet.</div>
                :<div style={{display:"flex",flexDirection:"column",gap:10}}>{escrows.map(e=><EscrowCard key={e.id} escrow={e} currentUser={currentName} now={now/1000} onOpen={()=>setDetail(e)}/>)}</div>
              }
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="kente"/>
        <div style={{background:T.soil,padding:"16px 24px",textAlign:"center"}}>
          <div className="mono" style={{fontSize:9,color:T.soilLight,letterSpacing:2}}>TrancheGuard · XRP LEDGER · TRANSPARENT AID FOR THE BLACK DIASPORA · 2026</div>
        </div>

      {/* MODALS */}
      {showAddUser&&<AddUserModal users={users} onAdd={u=>setUsers(p=>[...p,u])} onClose={()=>setShowAddUser(false)}/>}
      {detail&&<DetailModal escrow={detail} currentUser={currentName} currentRole={role} now={now/1000} onClose={()=>setDetail(null)} onAddEvidence={addEvidence} onAddNote={addNote} onDispute={raiseDispute} onCancel={cancelEscrow} onResolve={resolveDispute} analyses={analyses} onRunAnalysis={runAnalysis}/>}
      </div>
    </>
  );
}