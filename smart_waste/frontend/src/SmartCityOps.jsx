import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import L from 'leaflet';

const NAVY='#050d1e';const NAVY2='#0a1628';const CARD='rgba(8,16,38,0.85)';
const BLUE='#2563eb';const PURPLE='#8b5cf6';const ORANGE='#f59e0b';const RED='#ef4444';
const GREEN='#10b981';const CYAN='#06b6d4';const MUTED='rgba(255,255,255,0.4)';

function Pulse({ color=GREEN, size=6 }) {
  return <motion.div animate={{ opacity:[1,0.3,1], scale:[1,1.3,1] }} transition={{ duration:1.5, repeat:Infinity }}
    style={{ width:size, height:size, borderRadius:'50%', background:color, boxShadow:`0 0 8px ${color}` }} />;
}

function GlowRing({ val, max=100, size=72, color=CYAN, label }) {
  const r=(size-10)/2; const circ=2*Math.PI*r; const [a,setA]=useState(0);
  useEffect(()=>{setTimeout(()=>setA(val/max),300)},[val,max]);
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
      <div style={{ position:'relative', width:size, height:size }}>
        <svg width={size} height={size} style={{ transform:'rotate(-90deg)' }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={7} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7}
            strokeDasharray={circ} strokeDashoffset={circ-a*circ} strokeLinecap="round"
            style={{ transition:'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)', filter:`drop-shadow(0 0 6px ${color})` }} />
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:size*0.22, color }}>{Math.round(a*max)}%</span>
        </div>
      </div>
      {label && <span style={{ fontSize:10, color:MUTED, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.8px' }}>{label}</span>}
    </div>
  );
}

export default function SmartCityOps({ alertsFeed=[], setAlertsFeed }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState(null);
  const [tick, setTick] = useState(0);
  const mapRef = useRef(null);
  const mapObj = useRef(null);
  const layers = useRef([]);

  useEffect(()=>{
    const f=async()=>{
      try{
        const r=await axios.get('http://127.0.0.1:5000/api/municipal/dashboard');
        setData(r.data);
        if(setAlertsFeed&&r.data.alerts) setAlertsFeed(r.data.alerts);
      }catch(e){}
      setLoading(false);
    };
    f();
    const iv=setInterval(f,10000);
    return ()=>clearInterval(iv);
  },[]);

  useEffect(()=>{ const id=setInterval(()=>setTick(t=>t+1),3000); return()=>clearInterval(id); },[]);

  // Heatmap
  useEffect(()=>{
    if(!mapRef.current||!data) return;
    if(!mapObj.current){
      mapObj.current=L.map(mapRef.current,{ center:[12.96,77.59], zoom:12, zoomControl:false, attributionControl:false });
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',{ subdomains:'abcd', maxZoom:19 }).addTo(mapObj.current);
      L.control.zoom({ position:'topright' }).addTo(mapObj.current);
      const st=document.createElement('style'); st.id='sco-map-style';
      st.textContent=`.leaflet-control-zoom a{background:rgba(4,12,28,0.9)!important;border-color:rgba(139,92,246,0.3)!important;color:#8b5cf6!important;font-weight:800!important;}.leaflet-control-zoom a:hover{background:rgba(139,92,246,0.15)!important;}`;
      document.head.appendChild(st);
    }
    const map=mapObj.current;
    setTimeout(()=>map.invalidateSize(),150);
    layers.current.forEach(l=>map.removeLayer(l)); layers.current=[];

    data.heatmap.forEach(pt=>{
      const col=pt.intensity>0.7?'#ef4444':pt.intensity>0.4?'#f59e0b':'#10b981';
      const c=L.circleMarker([pt.lat,pt.lng],{ radius:pt.intensity*22+8, fillColor:col, fillOpacity:0.3, stroke:false }).addTo(map);
      layers.current.push(c);
    });

    data.zones.forEach(z=>{
      const col=z.status==='Critical'?RED:z.status==='Warning'?ORANGE:GREEN;
      const html=`<div style="width:28px;height:28px;border-radius:50%;background:${col}33;border:2.5px solid ${col};box-shadow:0 0 14px ${col}88;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;color:${col};font-family:'Space Grotesk',sans-serif;">${z.active_bins}</div>`;
      const mk=L.marker([z.center.lat,z.center.lng],{ icon:L.divIcon({ className:'', html, iconSize:[28,28], iconAnchor:[14,14] }) })
        .bindPopup(`<div style="font-family:'Space Grotesk',sans-serif;min-width:170px;"><div style="font-weight:800;font-size:14px;margin-bottom:6px;">${z.name}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><div style="background:#f8fafc;padding:6px;border-radius:8px;text-align:center;"><div style="font-size:9px;color:#64748b;">Status</div><div style="font-weight:800;color:${col};">${z.status}</div></div><div style="background:#f8fafc;padding:6px;border-radius:8px;text-align:center;"><div style="font-size:9px;color:#64748b;">Avg Fill</div><div style="font-weight:800;">${z.avg_fill_level}%</div></div><div style="background:#f8fafc;padding:6px;border-radius:8px;text-align:center;"><div style="font-size:9px;color:#64748b;">Bins</div><div style="font-weight:800;">${z.active_bins}/${z.total_bins}</div></div><div style="background:#f8fafc;padding:6px;border-radius:8px;text-align:center;"><div style="font-size:9px;color:#64748b;">Critical</div><div style="font-weight:800;color:#ef4444;">${z.critical_bins}</div></div></div></div>`)
        .on('click',()=>setSelectedZone(z))
        .addTo(map);
      layers.current.push(mk);
    });

    return ()=>{ const el=document.getElementById('sco-map-style'); if(el) el.remove(); };
  },[data]);

  if(loading) return (
    <div style={{ minHeight:'calc(100vh - 68px)', background:`linear-gradient(135deg, ${NAVY} 0%, #0c1a3a 50%, ${NAVY2} 100%)`, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <motion.div animate={{ rotate:360 }} transition={{ duration:1.5, repeat:Infinity, ease:'linear' }}
        style={{ width:48, height:48, borderRadius:'50%', border:`3px solid ${PURPLE}22`, borderTopColor:PURPLE }} />
    </div>
  );
  if(!data) return null;

  const k=data.kpis;
  const kpis=[
    { label:'Total Bins', val:k.total_bins, sub:`${k.active_bins} active`, icon:'🗑️', color:BLUE },
    { label:'Waste Today', val:`${k.waste_today}T`, sub:'tons collected', icon:'📦', color:GREEN },
    { label:'Efficiency', val:`${k.avg_efficiency}%`, sub:'collection rate', icon:'⚡', color:PURPLE },
    { label:'Critical Zones', val:k.critical_zones_count, sub:k.critical_zones_count>0?'needs attention':'all clear', icon:'⚠️', color:k.critical_zones_count>0?RED:GREEN },
    { label:'Satisfaction', val:`${k.citizen_satisfaction}%`, sub:'citizen rating', icon:'👥', color:CYAN },
  ];

  const statusCol={Critical:RED, Warning:ORANGE, Normal:GREEN};

  return (
    <div style={{ minHeight:'calc(100vh - 68px)', background:`radial-gradient(ellipse at 30% 10%, rgba(139,92,246,0.07) 0%, ${NAVY} 50%, ${NAVY2} 100%)`, fontFamily:"'Inter',sans-serif", color:'#f8fafc', padding:'16px 24px 32px', position:'relative', overflow:'hidden' }}>

      {/* Ambient */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-15%', right:'10%', width:'50vw', height:'50vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)', filter:'blur(50px)' }} />
        <div style={{ position:'absolute', bottom:'-10%', left:'5%', width:'40vw', height:'40vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(245,158,11,0.04) 0%, transparent 70%)', filter:'blur(40px)' }} />
      </div>

      <div style={{ position:'relative', zIndex:1, maxWidth:1600, margin:'0 auto' }}>

        {/* Header */}
        <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }}
          style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, padding:'14px 20px', borderRadius:16, background:'rgba(139,92,246,0.04)', border:'1px solid rgba(139,92,246,0.12)', backdropFilter:'blur(20px)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <div style={{ width:44, height:44, borderRadius:14, background:'linear-gradient(135deg, rgba(139,92,246,0.4), rgba(245,158,11,0.3))', border:'1px solid rgba(139,92,246,0.4)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, boxShadow:'0 0 20px rgba(139,92,246,0.3)' }}>🏛️</div>
            <div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:18 }}>Smart City Operations Center</div>
              <div style={{ fontSize:11, color:MUTED }}>BBMP · Bangalore · All Zones Active · Real-time Monitoring</div>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            {['HEATMAP','ZONES','ALERTS'].map(s=>(
              <div key={s} style={{ display:'flex', alignItems:'center', gap:5 }}>
                <Pulse color={GREEN} />
                <span style={{ fontSize:9, fontWeight:700, color:GREEN, letterSpacing:'1px' }}>{s}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* KPI row */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:14, marginBottom:20 }}>
          {kpis.map((kp,i)=>(
            <motion.div key={kp.label} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }}
              style={{ padding:'16px 18px', borderRadius:16, background:CARD, border:`1px solid ${kp.color}22`, backdropFilter:'blur(16px)', display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ width:46, height:46, borderRadius:12, background:`${kp.color}15`, border:`1px solid ${kp.color}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{kp.icon}</div>
              <div>
                <div style={{ fontSize:9, color:MUTED, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:700 }}>{kp.label}</div>
                <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:22, color:kp.color, lineHeight:1.1 }}>{kp.val}</div>
                <div style={{ fontSize:10, color:`${kp.color}88` }}>{kp.sub}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Map + Alerts */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:18, marginBottom:20 }}>

          {/* Heatmap */}
          <motion.div initial={{ opacity:0, scale:0.97 }} animate={{ opacity:1, scale:1 }} transition={{ delay:0.15 }}
            style={{ borderRadius:20, overflow:'hidden', border:'1px solid rgba(139,92,246,0.15)', boxShadow:'0 8px 40px rgba(0,0,0,0.5)', position:'relative', height:520 }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, zIndex:500, padding:'12px 16px', background:'linear-gradient(180deg, rgba(4,12,28,0.96) 0%, transparent 100%)', pointerEvents:'none' }}>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:15 }}>🌐 City Waste Heatmap</div>
              <div style={{ fontSize:10, color:`${PURPLE}99`, marginTop:2 }}>Live intensity · Click zone markers for details</div>
            </div>
            <div ref={mapRef} style={{ width:'100%', height:'100%' }} />

            {/* Heatmap legend */}
            <div style={{ position:'absolute', bottom:14, left:14, zIndex:500, background:'rgba(4,12,28,0.88)', backdropFilter:'blur(12px)', borderRadius:12, padding:'10px 14px', border:'1px solid rgba(139,92,246,0.18)' }}>
              <div style={{ fontSize:10, fontWeight:800, color:PURPLE, textTransform:'uppercase', letterSpacing:'1px', marginBottom:8 }}>Intensity</div>
              {[{c:GREEN,l:'Low (<40%)'},{c:ORANGE,l:'Medium (40-70%)'},{c:RED,l:'High (>70%)'}].map(x=>(
                <div key={x.l} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5 }}>
                  <div style={{ width:10, height:10, borderRadius:'50%', background:x.c, boxShadow:`0 0 6px ${x.c}` }} />
                  <span style={{ fontSize:11, color:'rgba(255,255,255,0.6)' }}>{x.l}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Alerts + Activity */}
          <motion.div initial={{ opacity:0, x:30 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.2 }}
            style={{ display:'flex', flexDirection:'column', gap:14 }}>

            {/* Critical alerts */}
            <div style={{ flex:1, padding:'18px', borderRadius:18, background:CARD, border:'1px solid rgba(239,68,68,0.12)', backdropFilter:'blur(16px)', display:'flex', flexDirection:'column', overflow:'hidden' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                <span style={{ fontSize:16 }}>🚨</span>
                <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:14 }}>Live Alerts</span>
                <Pulse color={RED} />
                <span style={{ marginLeft:'auto', fontSize:10, color:MUTED, fontWeight:700 }}>{data.alerts.length} active</span>
              </div>
              <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:8 }}>
                {data.alerts.map((a,i)=>{
                  const col=a.severity==='danger'?RED:a.severity==='warning'?ORANGE:GREEN;
                  return (
                    <motion.div key={i} initial={{ opacity:0, x:12 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.06 }}
                      style={{ padding:'10px 12px', borderRadius:12, borderLeft:`3px solid ${col}`, background:`${col}08`, display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:12, color:'rgba(255,255,255,0.8)', fontWeight:500, lineHeight:1.4 }}>{a.message}</div>
                        <div style={{ fontSize:10, color:MUTED, marginTop:3 }}>{a.time_ago}</div>
                      </div>
                      <span style={{ fontSize:9, fontWeight:700, padding:'2px 8px', borderRadius:8, background:`${col}20`, color:col, textTransform:'uppercase', letterSpacing:'0.5px', flexShrink:0, marginLeft:8 }}>{a.severity}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* AI Insight */}
            <div style={{ padding:'14px 16px', borderRadius:16, background:'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(37,99,235,0.06))', border:'1px solid rgba(139,92,246,0.2)' }}>
              <div style={{ fontSize:10, color:PURPLE, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, marginBottom:8 }}>🤖 AI Operations Insight</div>
              <motion.div key={tick} initial={{ opacity:0 }} animate={{ opacity:1 }}
                style={{ fontSize:12, color:'rgba(255,255,255,0.7)', lineHeight:1.6 }}>
                {[
                  'Zone 3 approaching critical threshold — recommend dispatching extra truck by 2:30 PM.',
                  'Citizen satisfaction trending up 3% this week after route optimization deployment.',
                  'Weather forecast: Rainy tomorrow — expect 18% waste reduction across all zones.',
                  'Collection efficiency improved 5.2% since AI routing was enabled last Monday.',
                ][tick%4]}
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Zone Performance Table */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}
          style={{ padding:'20px 22px', borderRadius:18, background:CARD, border:'1px solid rgba(139,92,246,0.1)', backdropFilter:'blur(20px)', marginBottom:20 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
            <span style={{ fontSize:18 }}>📊</span>
            <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:15 }}>Zone Performance Analysis</span>
          </div>
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'separate', borderSpacing:'0 8px' }}>
              <thead>
                <tr>
                  {['Zone','Status','Active Bins','Avg Fill','Critical','Waste (T)','Trend'].map(h=>(
                    <th key={h} style={{ padding:'8px 14px', fontSize:10, color:MUTED, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, textAlign:'left', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.zones.map((z,i)=>(
                  <motion.tr key={z.id} initial={{ opacity:0, x:-12 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.35+i*0.06 }}
                    onClick={()=>setSelectedZone(z)}
                    style={{ cursor:'pointer', background:selectedZone?.id===z.id ? 'rgba(139,92,246,0.06)' : 'transparent', borderRadius:12, transition:'background 0.2s ease' }}>
                    <td style={{ padding:'12px 14px', borderRadius:'10px 0 0 10px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div style={{ width:10, height:10, borderRadius:'50%', background:z.color, boxShadow:`0 0 6px ${z.color}` }} />
                        <span style={{ fontWeight:700, fontSize:13 }}>{z.name}</span>
                      </div>
                    </td>
                    <td style={{ padding:'12px 14px' }}>
                      <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:10, background:`${statusCol[z.status]}18`, color:statusCol[z.status], border:`1px solid ${statusCol[z.status]}33` }}>{z.status}</span>
                    </td>
                    <td style={{ padding:'12px 14px', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:14 }}>{z.active_bins}/{z.total_bins}</td>
                    <td style={{ padding:'12px 14px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <div style={{ width:60, height:6, borderRadius:3, background:'rgba(255,255,255,0.06)', overflow:'hidden' }}>
                          <motion.div initial={{ width:0 }} animate={{ width:`${z.avg_fill_level}%` }} transition={{ duration:1, delay:0.4+i*0.06 }}
                            style={{ height:'100%', borderRadius:3, background:z.avg_fill_level>75?RED:z.avg_fill_level>55?ORANGE:GREEN }} />
                        </div>
                        <span style={{ fontSize:12, fontWeight:700, color:z.avg_fill_level>75?RED:z.avg_fill_level>55?ORANGE:GREEN }}>{z.avg_fill_level}%</span>
                      </div>
                    </td>
                    <td style={{ padding:'12px 14px', fontWeight:700, color:z.critical_bins>5?RED:MUTED, fontSize:14 }}>{z.critical_bins}</td>
                    <td style={{ padding:'12px 14px', fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:14, color:CYAN }}>{z.waste_collected_today}</td>
                    <td style={{ padding:'12px 14px', borderRadius:'0 10px 10px 0' }}>
                      <span style={{ fontSize:11, color:GREEN }}>↗ +{(Math.random()*5+1).toFixed(1)}%</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Bottom row: Weekly trend + Operational rings */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
            style={{ padding:'20px 22px', borderRadius:18, background:CARD, border:'1px solid rgba(245,158,11,0.1)', backdropFilter:'blur(20px)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
              <span style={{ fontSize:16 }}>📈</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:14 }}>Weekly Collection Trend</span>
            </div>
            <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:160, padding:'0 8px' }}>
              {data.weekly_trend.map((d,i)=>{
                const maxW=Math.max(...data.weekly_trend.map(x=>x.waste));
                const h=(d.waste/maxW)*140;
                return (
                  <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                    <span style={{ fontSize:10, color:ORANGE, fontWeight:700 }}>{d.waste}</span>
                    <motion.div initial={{ height:0 }} animate={{ height:h }} transition={{ duration:0.8, delay:i*0.08 }}
                      style={{ width:'100%', borderRadius:'6px 6px 0 0', background:`linear-gradient(180deg, ${ORANGE}, ${ORANGE}44)`, boxShadow:`0 0 8px ${ORANGE}33` }} />
                    <span style={{ fontSize:10, color:MUTED, fontWeight:600 }}>{d.day.slice(0,3)}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.45 }}
            style={{ padding:'20px 22px', borderRadius:18, background:CARD, border:'1px solid rgba(6,182,212,0.1)', backdropFilter:'blur(20px)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
              <span style={{ fontSize:16 }}>🎯</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:14 }}>Operational Health</span>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, justifyItems:'center' }}>
              <GlowRing val={k.avg_efficiency} color={GREEN} label="Efficiency" />
              <GlowRing val={k.citizen_satisfaction} color={CYAN} label="Satisfaction" />
              <GlowRing val={82} color={PURPLE} label="On-Time" />
              <GlowRing val={91} color={ORANGE} label="Coverage" />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
