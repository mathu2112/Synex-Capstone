import {useState} from 'react';import {FileClock,Network,Shield,Radar,Zap,ShieldAlert,ClipboardList,Search,Filter,Lock} from 'lucide-react';import {Stat} from './Layout';
const stats=[[FileClock,'violet','Total Events','24,892'],[Network,'blue','Communications','12,840'],[Shield,'violet','Gateway Decisions','9,814'],[Radar,'amber','Security Findings','124'],[Zap,'green','Response Events','2,087'],[ShieldAlert,'red','Recorded Incidents','27']];
const cols=['Event ID','Event Type','Timestamp','Related Agent','Communication / Request','Gateway Decision','Finding','Response Action'];
const rows=`8901|Gateway Decision|14:42:18|Researcher|COM-1048|Blocked|FND-2041|Alert generated
8900|Security Finding|14:42:06|Researcher|COM-1046–48|Correlated|FND-2041|Risk classified 92/100 · Critical
8897|Gateway Decision|14:35:07|Analyst|COM-1045|Held|FND-2039|Recipient review
8891|Response Event|14:29:11|Executor|COM-1043|Held|FND-2037|Rate limit
8884|Recorded Incident|14:20:58|Analyst|COM-1039|Held|FND-2034|Loop contained
8881|Security Alert|14:35:08|Analyst → Researcher|ALT-879 / COM-1045|Held|FND-2039 · High (81/100)|Alert generated; Gateway Hold RSP-50…`.split('\n').map(r=>{const c=r.split('|');c[0]='EVT-'+c[0];c[2]='18 Jun · '+c[2];return c});
const uniq=i=>[...new Set(rows.map(r=>r[i]))];
export default function AuditLogs(){const [tab,setTab]=useState(0),[q,setQ]=useState(''),[f,setF]=useState({1:'',3:'',5:''}),[from,setFrom]=useState(''),[to,setTo]=useState('');
const day='2025-06-18';
const shown=rows.filter(r=>(!tab||r[1]==='Recorded Incident')&&r.join(' ').toLowerCase().includes(q.toLowerCase())&&Object.entries(f).every(([i,v])=>!v||r[i]===v)&&(!from||day>=from)&&(!to||day<=to));
const exportCsv=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[cols,...shown].map(r=>r.map(v=>`"${v}"`).join(',')).join('\n')],{type:'text/csv'}));a.download='synex-audit-report.csv';a.click();URL.revokeObjectURL(a.href)};
return <div className="audit"><div className="title"><div><h1>Audit Logs & Incident History</h1><p>Immutable history of communication, gateway, finding and response activity.</p></div><button className="btn" onClick={exportCsv}><ClipboardList size={18}/>Export audit report</button></div>
<div className="stats">{stats.map(([icon,tone,label,value])=><Stat key={label} {...{icon,tone,label,value}}/>)}</div>
<section className="card panel"><div className="tabs">{['Audit log','Incident history'].map((t,i)=><button key={t} aria-selected={tab===i} onClick={()=>setTab(i)}>{t}{i===1&&<b>27</b>}</button>)}</div>
<div className="filters"><label className="search"><Search size={17}/><input placeholder="Search event ID, agent or record..." value={q} onChange={e=>setQ(e.target.value)}/></label>
{[[1,'All event types'],[3,'All agents'],[5,'All outcomes']].map(([i,l])=><select key={i} aria-label={l} value={f[i]} onChange={e=>setF({...f,[i]:e.target.value})}><option value="">{l}</option>{uniq(i).map(v=><option key={v}>{v}</option>)}</select>)}
<details><summary className="btn"><Filter size={17}/>Date range</summary><div className="pop card"><label>From <input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>To <input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div></details></div>
<div className="lock"><Lock size={15}/>Original audit records are read-only and cryptographically sequenced.</div>
<div className="scroll"><table><thead><tr>{cols.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{shown.map(r=><tr key={r[0]}>{r.map((v,i)=><td key={i}>{v}</td>)}</tr>)}{!shown.length&&<tr><td colSpan="8">No records match these filters.</td></tr>}</tbody></table></div></section></div>}
