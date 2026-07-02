import React, { useState } from 'react';
import { motion } from 'framer-motion';

const NAVY='#050d1e';const CARD='rgba(8,18,42,0.85)';
const BLUE='#2563eb';const TEAL='#14b8a6';const CYAN='#06b6d4';
const GREEN='#10b981';const PURPLE='#8b5cf6';const RED='#ef4444';
const MUTED='rgba(255,255,255,0.4)';
const BASE='http://127.0.0.1:5000';

export default function DataIntelligence({ bins=[], complaints=[] }) {
  const [copied, setCopied] = useState('');
  const [activeDs, setActiveDs] = useState(null);

  const copy = (url, key) => { navigator.clipboard.writeText(url); setCopied(key); setTimeout(()=>setCopied(''),2000); };

  const datasets = [
    { key:'bins', icon:'🗑️', color:BLUE, bg:`${BLUE}15`, title:'Live Bin Status', desc:'Real-time fill levels, waste types, moisture & gas sensor readings for all smart bins.', count:bins.length+' bins',
      endpoints:[
        { method:'GET', url:`${BASE}/api/bins`, desc:'All bins (live)' },
        { method:'GET', url:`${BASE}/api/export/bins?format=csv`, desc:'Download CSV' },
        { method:'GET', url:`${BASE}/api/export/bins?format=json`, desc:'Download JSON' },
      ]},
    { key:'recycling', icon:'♻️', color:GREEN, bg:`${GREEN}15`, title:'Recycling Centers', desc:'Locations, hours, and accepted waste types for all registered recycling centers.', count:'5 centers',
      endpoints:[
        { method:'GET', url:`${BASE}/api/recycling/centers`, desc:'All centers' },
        { method:'GET', url:`${BASE}/api/export/recycling-centers?format=csv`, desc:'Download CSV' },
        { method:'GET', url:`${BASE}/api/export/recycling-centers?format=json`, desc:'Download JSON' },
      ]},
    { key:'analytics', icon:'📊', color:PURPLE, bg:`${PURPLE}15`, title:'Waste Analytics (30 Days)', desc:'Daily waste generation with weather correlations, category breakdowns, and efficiency metrics.', count:'30 days',
      endpoints:[
        { method:'GET', url:`${BASE}/api/analytics/forecast`, desc:'Full analytics + forecast' },
        { method:'GET', url:`${BASE}/api/export/analytics?format=csv`, desc:'Download CSV' },
        { method:'GET', url:`${BASE}/api/export/analytics?format=json`, desc:'Download JSON' },
      ]},
    { key:'complaints', icon:'📋', color:RED, bg:`${RED}15`, title:'Citizen Complaints', desc:'Aggregated complaint data — categories, locations, severity levels, and resolution status.', count:`${complaints.length} records`,
      endpoints:[
        { method:'GET', url:`${BASE}/api/complaints`, desc:'All complaints' },
        { method:'GET', url:`${BASE}/api/export/complaints?format=csv`, desc:'Download CSV' },
        { method:'POST', url:`${BASE}/api/complaints`, desc:'Submit complaint' },
      ]},
  ];

  const allRoutes = [
    { method:'GET',  url:'/api/bins',                      desc:'Live bin sensor data' },
    { method:'GET',  url:'/api/trucks',                    desc:'Live truck GPS positions' },
    { method:'GET',  url:'/api/route',                     desc:'Optimized collection route' },
    { method:'GET',  url:'/api/recycling/centers',         desc:'All recycling centers' },
    { method:'GET',  url:'/api/recycling/recommend',       desc:'Recycling tips by waste type' },
    { method:'GET',  url:'/api/analytics/forecast',        desc:'30-day analytics + 7-day forecast' },
    { method:'GET',  url:'/api/municipal/dashboard',       desc:'City-wide KPIs & zone data' },
    { method:'GET',  url:'/api/complaints',                desc:'All citizen complaints' },
    { method:'POST', url:'/api/complaints',                desc:'Submit a citizen complaint' },
    { method:'GET',  url:'/api/export/bins?format=csv',    desc:'Export bins as CSV' },
    { method:'GET',  url:'/api/export/recycling-centers?format=csv', desc:'Export centers as CSV' },
    { method:'GET',  url:'/api/export/analytics?format=csv', desc:'Export analytics as CSV' },
    { method:'GET',  url:'/api/export/complaints?format=csv', desc:'Export complaints as CSV' },
  ];

  const exportKey = (key) => key==='bins'?'bins':key==='recycling'?'recycling-centers':key==='analytics'?'analytics':'complaints';

  return (
    <div style={{ minHeight:'calc(100vh - 68px)', background:`radial-gradient(ellipse at 20% 10%, rgba(37,99,235,0.06) 0%, ${NAVY} 50%, #0a1628 100%)`, fontFamily:"'Inter',sans-serif", color:'#f8fafc', padding:'16px 24px 32px', position:'relative', overflow:'hidden' }}>

      <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-15%', left:'10%', width:'50vw', height:'50vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(37,99,235,0.05) 0%, transparent 70%)', filter:'blur(50px)' }} />
        <div style={{ position:'absolute', bottom:'-10%', right:'5%', width:'40vw', height:'40vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(20,184,166,0.04) 0%, transparent 70%)', filter:'blur(40px)' }} />
      </div>

      <div style={{ position:'relative', zIndex:1, maxWidth:1500, margin:'0 auto' }}>

        {/* Header */}
        <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:10, background:'rgba(37,99,235,0.1)', border:'1px solid rgba(37,99,235,0.2)', borderRadius:24, padding:'6px 20px', marginBottom:14 }}>
            <span style={{ fontSize:16 }}>🌐</span>
            <span style={{ fontSize:11, fontWeight:700, color:CYAN, textTransform:'uppercase', letterSpacing:'2px' }}>Public Data Intelligence</span>
          </div>
          <h1 style={{ fontFamily:"'Poppins',sans-serif", fontWeight:900, fontSize:'clamp(26px,3.5vw,44px)', margin:'0 0 8px', lineHeight:1.1 }}>
            Open Data <span style={{ color:TEAL }}>Portal</span>
          </h1>
          <p style={{ fontSize:13, color:MUTED, maxWidth:560, margin:'0 auto' }}>All SmartWaste data is freely available for researchers, developers, and civic organizations. Download datasets or access via REST API.</p>
        </motion.div>

        {/* Stats ribbon */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:28 }}>
          {[
            { icon:'🗑️', label:'Live Bins', val:bins.length, color:BLUE },
            { icon:'♻️', label:'Recycling Centers', val:5, color:GREEN },
            { icon:'📋', label:'Complaints', val:complaints.length, color:RED },
            { icon:'🔗', label:'API Endpoints', val:13, color:PURPLE },
          ].map((s,i)=>(
            <motion.div key={s.label} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }}
              style={{ padding:'14px 18px', borderRadius:16, background:CARD, border:`1px solid ${s.color}22`, backdropFilter:'blur(16px)', display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ width:42, height:42, borderRadius:12, background:`${s.color}15`, border:`1px solid ${s.color}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize:9, color:MUTED, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700 }}>{s.label}</div>
                <div style={{ fontFamily:"'Poppins',sans-serif", fontWeight:800, fontSize:22, color:s.color, lineHeight:1.1 }}>{s.val}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Dataset cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:18, marginBottom:24 }}>
          {datasets.map((ds,i)=>(
            <motion.div key={ds.key} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.1+i*0.08 }}
              whileHover={{ y:-3 }}
              style={{ padding:'22px', borderRadius:20, background:CARD, border:`1px solid ${ds.color}18`, backdropFilter:'blur(20px)', cursor:'default', transition:'all 0.3s ease' }}>

              <div style={{ display:'flex', alignItems:'flex-start', gap:14, marginBottom:16 }}>
                <div style={{ width:52, height:52, borderRadius:16, background:ds.bg, border:`1px solid ${ds.color}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, boxShadow:`0 0 16px ${ds.color}22`, flexShrink:0 }}>{ds.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <span style={{ fontFamily:"'Poppins',sans-serif", fontWeight:800, fontSize:16 }}>{ds.title}</span>
                    <span style={{ fontSize:10, fontWeight:700, padding:'3px 10px', borderRadius:8, background:`${ds.color}15`, color:ds.color, border:`1px solid ${ds.color}33` }}>{ds.count}</span>
                  </div>
                  <div style={{ fontSize:12, color:MUTED, marginTop:4, lineHeight:1.5 }}>{ds.desc}</div>
                </div>
              </div>

              {/* Download buttons */}
              <div style={{ display:'flex', gap:8, marginBottom:14 }}>
                <a href={`${BASE}/api/export/${exportKey(ds.key)}?format=csv`} target="_blank" rel="noreferrer"
                  style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'10px', borderRadius:12, background:`${ds.color}15`, border:`1px solid ${ds.color}33`, color:ds.color, fontSize:12, fontWeight:700, textDecoration:'none', transition:'all 0.2s ease' }}>
                  📥 Download CSV
                </a>
                <a href={`${BASE}/api/export/${exportKey(ds.key)}?format=json`} target="_blank" rel="noreferrer"
                  style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'10px', borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.7)', fontSize:12, fontWeight:700, textDecoration:'none', transition:'all 0.2s ease' }}>
                  📦 JSON
                </a>
                <a href={ds.endpoints[0].url} target="_blank" rel="noreferrer"
                  style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:6, padding:'10px', borderRadius:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.08)', color:'rgba(255,255,255,0.7)', fontSize:12, fontWeight:700, textDecoration:'none', transition:'all 0.2s ease' }}>
                  🔗 Live API
                </a>
              </div>

              {/* Endpoints */}
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {ds.endpoints.map((ep,j)=>(
                  <div key={j} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 12px', borderRadius:10, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ fontSize:10, fontWeight:800, padding:'2px 8px', borderRadius:6, background:ep.method==='GET'?'rgba(16,185,129,0.15)':'rgba(245,158,11,0.15)', color:ep.method==='GET'?GREEN:'#f59e0b', fontFamily:"'Space Grotesk',sans-serif" }}>{ep.method}</span>
                    <span style={{ flex:1, fontSize:11, color:'rgba(255,255,255,0.5)', fontFamily:"'Space Grotesk',monospace", overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{ep.url}</span>
                    <motion.button whileHover={{ scale:1.1 }} whileTap={{ scale:0.9 }} onClick={()=>copy(ep.url, ep.url)}
                      style={{ padding:'4px 10px', borderRadius:6, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.03)', color:copied===ep.url?GREEN:'rgba(255,255,255,0.5)', fontSize:10, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:4, transition:'color 0.2s ease' }}>
                      {copied===ep.url?'✓ Copied':'📋 Copy'}
                    </motion.button>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Full API Reference */}
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
          style={{ padding:'22px 24px', borderRadius:20, background:CARD, border:'1px solid rgba(139,92,246,0.1)', backdropFilter:'blur(20px)' }}>

          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:18 }}>🔗</span>
              <span style={{ fontFamily:"'Poppins',sans-serif", fontWeight:800, fontSize:16 }}>Full REST API Reference</span>
            </div>
            <div style={{ fontSize:11, color:MUTED }}>
              Base URL: <code style={{ color:GREEN, background:'rgba(16,185,129,0.1)', padding:'2px 8px', borderRadius:6, fontFamily:"'Space Grotesk',monospace" }}>http://localhost:5000</code>
            </div>
          </div>

          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'separate', borderSpacing:'0 6px' }}>
              <thead>
                <tr>
                  {['Method','Endpoint','Description','Action'].map(h=>(
                    <th key={h} style={{ padding:'8px 14px', fontSize:10, color:MUTED, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, textAlign:'left', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allRoutes.map((r,i)=>(
                  <motion.tr key={i} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.45+i*0.03 }}
                    style={{ background:i%2===0?'rgba(255,255,255,0.01)':'transparent' }}>
                    <td style={{ padding:'10px 14px' }}>
                      <span style={{ fontSize:10, fontWeight:800, padding:'3px 10px', borderRadius:6, background:r.method==='GET'?'rgba(16,185,129,0.15)':'rgba(245,158,11,0.15)', color:r.method==='GET'?GREEN:'#f59e0b', fontFamily:"'Space Grotesk',sans-serif" }}>{r.method}</span>
                    </td>
                    <td style={{ padding:'10px 14px' }}>
                      <code style={{ fontFamily:"'Space Grotesk',monospace", fontSize:12, color:'rgba(255,255,255,0.6)' }}>{r.url}</code>
                    </td>
                    <td style={{ padding:'10px 14px', fontSize:12, color:MUTED }}>{r.desc}</td>
                    <td style={{ padding:'10px 14px' }}>
                      <motion.button whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }} onClick={()=>copy(`${BASE}${r.url}`, r.url)}
                        style={{ padding:'5px 12px', borderRadius:8, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:copied===r.url?GREEN:'rgba(255,255,255,0.5)', fontSize:10, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
                        {copied===r.url?'✓ Copied':'📋 Copy'}
                      </motion.button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Transparency note */}
          <div style={{ marginTop:20, padding:'14px 18px', borderRadius:14, background:'linear-gradient(135deg, rgba(20,184,166,0.06), rgba(37,99,235,0.04))', border:'1px solid rgba(20,184,166,0.15)' }}>
            <div style={{ fontSize:10, fontWeight:700, color:TEAL, textTransform:'uppercase', letterSpacing:'1px', marginBottom:6 }}>🌍 Open Data Commitment</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.6)', lineHeight:1.7 }}>
              SmartWaste is committed to civic transparency. All data is freely available under the Open Government Data License.
              Researchers, journalists, and civic organizations are encouraged to use these APIs for public interest projects.
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
