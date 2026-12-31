import {createRoot} from 'react-dom/client';import {useState,useEffect} from 'react';
import '@fontsource-variable/inter';import './styles.css';
import Layout from './Layout';import Dashboard from './Dashboard';import AuditLogs from './AuditLogs';
function App(){const [h,set]=useState(location.hash);useEffect(()=>{const f=()=>set(location.hash);addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
const other={'#agents':'Agent Management','#monitoring':'Live Monitoring & Explorer','#threats':'Threat Detection','#policies':'Security Policies'}[h];
const audit=h==='#audit',name=other||(audit?'Audit Logs':'Dashboard');
return <Layout page={name} title={audit?'Audit Logs & Incident History':other||'Security Overview'}>{other?<><h1>{other}</h1><p>This page has not been added yet.</p></>:audit?<AuditLogs/>:<Dashboard/>}</Layout>}
createRoot(document.getElementById('root')).render(<App/>);
