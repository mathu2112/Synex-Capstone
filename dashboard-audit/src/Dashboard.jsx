import {useState,useRef,useEffect} from 'react';import {Bot,Network,ShieldAlert,FileClock,ChevronRight,Zap} from 'lucide-react';import {Stat,Head} from './Layout';
const stats=[{icon:Bot,tone:'violet',label:'Agents',pairs:[['Registered',4],['Active',3]],sub:'Gateway connected',href:'#agents'},
{icon:Network,tone:'blue',label:'Total Communications',value:'12,840',sub:'+8.2% this week',href:'#audit'},
{icon:ShieldAlert,tone:'red',label:'Blocked Communications',value:'428',sub:'3.3% of total',href:'#monitoring'},
{icon:FileClock,tone:'amber',label:'Held Communications',value:'306',sub:'2.4% of total',href:'#threats'}];
const data=[36,48,42,57,53,65,61,74,67,80,76,84];
const recent=[['Researcher','Secure Archive','1048','14:42:18','Blocked'],['Researcher','Planner','1047','14:41:52','Allowed'],['Planner','Executor','1046','14:41:29','Blocked'],['Analyst','Researcher','1045','14:35:07','Held']];
function Chart({hours}){const ref=useRef();const [{w,h},set]=useState({w:800,h:200});
useEffect(()=>{const o=new ResizeObserver(([e])=>set({w:e.contentRect.width,h:e.contentRect.height}));o.observe(ref.current);return()=>o.disconnect()},[]);
const d=data.slice(hours===12?0:-6),x=i=>31+i*(w-39)/(d.length-1),y=v=>8+(100-v)*(h-30)/100,line=d.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
const labels=hours===12?['08:00','10:00','12:00','14:00','16:00','18:00']:['12:00','14:00','16:00','18:00'];
return <div className="chart" ref={ref}><svg width={w} height={h} role="img" aria-label="Communication activity"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7257d9" stopOpacity=".22"/><stop offset="1" stopColor="#7257d9" stopOpacity="0"/></linearGradient></defs>
{[100,75,50,25,0].map(v=><g key={v}><line x1="31" x2={w-8} y1={y(v)} y2={y(v)} stroke="#e8ebf1"/><text x="0" y={y(v)+4}>{v}</text></g>)}
<polygon points={`${x(0)},${y(0)} ${line} ${x(d.length-1)},${y(0)}`} fill="url(#g)"/><polyline points={line} fill="none" stroke="#7257d9" strokeWidth="3"/>
{d.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r="4.5" fill="#fff" stroke="#7257d9" strokeWidth="2"><title>{v}</title></circle>)}
{labels.map((l,i)=><text key={l} x={31+i*(w-62)/(labels.length-1)} y={h-4}>{l}</text>)}</svg></div>}
export default function Dashboard(){const [hours,setHours]=useState(12);
return <div className="dash"><div className="title"><div><h1>Administrator Dashboard</h1><p>Monitor gateway enforcement, agent activity and system health.</p></div>
<div className="pills"><details><summary className="pill"><Zap size={14}/>246 executed · 1 review · 2 failed</summary><div className="pop card"><h2>Automated Responses</h2><p>Controller execution performance</p><strong>98%</strong><p>Automation design objective · not a verified performance metric</p><p><b>246</b> Executed · <b>1</b> Exceptional review · <b>2</b> Failed</p></div></details><span className="pill live">Live · Updated 12s ago</span></div></div>
<div className="stats">{stats.map(s=><Stat key={s.label} {...s}/>)}</div>
<div className="row"><section className="card activity"><Head t="Communication Activity" s="Gateway-processed interactions over the last 12 hours"><select value={hours} onChange={e=>setHours(+e.target.value)}><option value="12">12 hours</option><option value="6">6 hours</option></select></Head><Chart hours={hours}/><div className="legend"><span>Total communications</span><span>Allowed</span><span>Blocked</span></div></section>
<section className="card recent"><Head t="Recent Communication Activity" s="Latest gateway-inspected agent interactions"><a href="#audit">View all <ChevronRight size={16}/></a></Head>{recent.map(([a,b,id,t,s])=><div className="line" key={id}><i className="dot">{a[0]}</i><i className="dot">{b[0]}</i><span><strong>{a} <ChevronRight size={12}/> {b}</strong><em>COM-{id} · 18 Jun 2025, {t}</em></span><mark className={s}>{s}</mark></div>)}</section></div></div>}
