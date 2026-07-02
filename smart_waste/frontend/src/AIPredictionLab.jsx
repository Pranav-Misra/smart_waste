import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const NAVY='#050d1e';const NAVY2='#0a0f2e';const CARD='rgba(8,14,40,0.85)';
const BLUE='#2563eb';const PURPLE='#8b5cf6';const CYAN='#06b6d4';const VIOLET='#a78bfa';
const GREEN='#10b981';const AMBER='#f59e0b';const RED='#ef4444';const MUTED='rgba(255,255,255,0.4)';

function NeuralBg() {
  const nodes=Array.from({length:18},(_,i)=>({ x:5+Math.random()*90, y:5+Math.random()*90, r:2+Math.random()*3 }));
  return (
    <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:0.04, pointerEvents:'none' }}>
      {nodes.map((n,i)=>(
        <React.Fragment key={i}>
          <circle cx={`${n.x}%`} cy={`${n.y}%`} r={n.r} fill="#8b5cf6" />
          {nodes.slice(i+1,i+3).map((m,j)=>(
            <line key={j} x1={`${n.x}%`} y1={`${n.y}%`} x2={`${m.x}%`} y2={`${m.y}%`} stroke="#8b5cf6" strokeWidth={0.5} />
          ))}
        </React.Fragment>
      ))}
    </svg>
  );
}

function AiInsightCard({ icon, title, value, sub, trend, color, delay=0 }) {
  return (
    <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay }}
      style={{ padding:'18px 20px', borderRadius:18, background:CARD, border:`1px solid ${color}22`, backdropFilter:'blur(16px)', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:'-20px', right:'-20px', width:80, height:80, borderRadius:'50%', background:`radial-gradient(circle, ${color}08 0%, transparent 70%)` }} />
      <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:12 }}>
        <div style={{ width:46, height:46, borderRadius:14, background:`${color}15`, border:`1px solid ${color}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, boxShadow:`0 0 16px ${color}22` }}>{icon}</div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:10, color:MUTED, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:700 }}>{title}</div>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:26, color, lineHeight:1.1 }}>{value}</div>
        </div>
        {trend && <div style={{ fontSize:12, fontWeight:700, color:trend.startsWith('+')?GREEN:RED, padding:'4px 10px', borderRadius:8, background:trend.startsWith('+')?`${GREEN}15`:`${RED}15` }}>{trend}</div>}
      </div>
      {sub && <div style={{ fontSize:11, color:`${color}88` }}>{sub}</div>}
    </motion.div>
  );
}

const CustomTooltip=({ active, payload, label })=>{
  if(!active||!payload?.length) return null;
  return (
    <div style={{ background:'rgba(8,14,40,0.96)', padding:'12px 16px', borderRadius:12, border:'1px solid rgba(139,92,246,0.2)', fontSize:12, boxShadow:'0 8px 32px rgba(0,0,0,0.4)' }}>
      <div style={{ fontWeight:700, color:'#f8fafc', marginBottom:6 }}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:3 }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background:p.color }} />
          <span style={{ color:'rgba(255,255,255,0.7)' }}>{p.name}: <strong style={{ color:p.color }}>{p.value} tons</strong></span>
        </div>
      ))}
    </div>
  );
};

export default function AIPredictionLab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiTick, setAiTick] = useState(0);

  useEffect(()=>{
    axios.get('http://127.0.0.1:5000/api/analytics/forecast').then(r=>{setData(r.data);setLoading(false);}).catch(()=>setLoading(false));
  },[]);

  useEffect(()=>{ const id=setInterval(()=>setAiTick(t=>t+1),4000); return()=>clearInterval(id); },[]);

  if(loading) return (
    <div style={{ minHeight:'calc(100vh - 68px)', background:`linear-gradient(135deg, ${NAVY} 0%, ${NAVY2} 100%)`, display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ textAlign:'center' }}>
        <motion.div animate={{ rotate:360 }} transition={{ duration:2, repeat:Infinity, ease:'linear' }}
          style={{ width:56, height:56, borderRadius:'50%', border:`3px solid ${PURPLE}22`, borderTopColor:PURPLE, margin:'0 auto 16px' }} />
        <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, color:PURPLE, fontSize:14 }}>Neural networks analyzing waste patterns...</div>
      </div>
    </div>
  );
  if(!data) return null;

  const chartData=[
    ...data.historical.map(d=>({ date:d.date.slice(5), actual:d.total_waste, recyclable:d.recyclable, biodegradable:d.biodegradable })),
    ...data.forecast.map(d=>({ date:d.date.slice(5), predicted:d.predicted_waste })),
  ];

  const categoryData=data.historical.slice(-14).map(d=>({
    date:d.date.slice(5), Recyclable:d.recyclable, Biodegradable:d.biodegradable, Hazardous:d.hazardous, General:d.general,
  }));

  const aiInsights=[
    'Pattern detected: Weekend waste generation increases by 23% — recommend pre-positioning extra bins at commercial areas by Friday evening.',
    'Anomaly detected: Hazardous waste spike in Zone 3 correlates with industrial activity. Flagged for environmental review.',
    'Forecast confidence at 89% for next 7 days. Rainy weather on Day 4 will reduce biodegradable waste by ~15%.',
    'Optimization opportunity: Shifting Tuesday collection 2 hours earlier could improve route efficiency by 12%.',
  ];

  const weatherCol={Sunny:'#f59e0b',Cloudy:'#94a3b8',Rainy:'#3b82f6',Stormy:'#ef4444',Hot:'#f97316'};
  const weatherEmoji={Sunny:'☀️',Cloudy:'☁️',Rainy:'🌧️',Stormy:'⛈️',Hot:'🌡️'};

  return (
    <div style={{ minHeight:'calc(100vh - 68px)', background:`radial-gradient(ellipse at 40% 0%, rgba(139,92,246,0.08) 0%, ${NAVY} 45%, ${NAVY2} 100%)`, fontFamily:"'Inter',sans-serif", color:'#f8fafc', padding:'16px 24px 32px', position:'relative', overflow:'hidden' }}>

      <NeuralBg />
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-20%', left:'20%', width:'60vw', height:'60vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)', filter:'blur(60px)' }} />
        <div style={{ position:'absolute', bottom:'-10%', right:'10%', width:'40vw', height:'40vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(6,182,212,0.04) 0%, transparent 70%)', filter:'blur(50px)' }} />
      </div>

      <div style={{ position:'relative', zIndex:1, maxWidth:1500, margin:'0 auto' }}>

        {/* Header */}
        <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:10, background:'rgba(139,92,246,0.1)', border:'1px solid rgba(139,92,246,0.2)', borderRadius:24, padding:'6px 20px', marginBottom:14 }}>
            <motion.span animate={{ scale:[1,1.2,1] }} transition={{ duration:2, repeat:Infinity }} style={{ fontSize:16 }}>🧠</motion.span>
            <span style={{ fontSize:11, fontWeight:700, color:VIOLET, textTransform:'uppercase', letterSpacing:'2px' }}>AI Prediction Laboratory</span>
          </div>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:900, fontSize:'clamp(26px,3.5vw,44px)', margin:'0 0 8px', lineHeight:1.1 }}>
            Predictive Waste <span style={{ color:VIOLET }}>Intelligence</span>
          </h1>
          <p style={{ fontSize:13, color:MUTED, maxWidth:500, margin:'0 auto' }}>Neural network-powered forecasting with 89% accuracy · 30-day historical analysis · 7-day predictions</p>
        </motion.div>

        {/* Metric cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
          <AiInsightCard icon="📊" title="30-Day Total" value={`${data.summary.total_30_days}t`} sub="Total waste processed" trend="+2.1%" color={PURPLE} delay={0} />
          <AiInsightCard icon="📅" title="Daily Average" value={`${data.summary.avg_daily}t`} sub="Tons per day" color={BLUE} delay={0.07} />
          <AiInsightCard icon="♻️" title="Recycling Rate" value={`${data.summary.recycling_rate}%`} sub="Of total waste stream" trend="+4.3%" color={GREEN} delay={0.14} />
          <AiInsightCard icon="⚡" title="Peak Day" value={`${data.summary.peak_waste}t`} sub="Maximum recorded" color={AMBER} delay={0.21} />
        </div>

        {/* Main forecast chart */}
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }}
          style={{ padding:'22px 24px', borderRadius:20, background:CARD, border:'1px solid rgba(139,92,246,0.1)', backdropFilter:'blur(20px)', marginBottom:20, position:'relative', overflow:'hidden' }}>
          <NeuralBg />
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, position:'relative' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:18 }}>📈</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:16 }}>Waste Generation Trend & AI Forecast</span>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              {[{c:GREEN,l:'Actual'},{c:PURPLE,l:'AI Forecast'}].map(x=>(
                <div key={x.l} style={{ display:'flex', alignItems:'center', gap:5 }}>
                  <div style={{ width:10, height:3, borderRadius:2, background:x.c }} />
                  <span style={{ fontSize:10, color:MUTED }}>{x.l}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position:'relative' }}>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={chartData} margin={{top:10,right:20,left:0,bottom:0}}>
                <defs>
                  <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={GREEN} stopOpacity={0.3}/><stop offset="95%" stopColor={GREEN} stopOpacity={0}/></linearGradient>
                  <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={PURPLE} stopOpacity={0.3}/><stop offset="95%" stopColor={PURPLE} stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="actual" name="Actual (tons)" stroke={GREEN} fill="url(#ga)" strokeWidth={2} />
                <Area type="monotone" dataKey="predicted" name="AI Forecast (tons)" stroke={PURPLE} fill="url(#gp)" strokeWidth={2} strokeDasharray="6 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Two columns: Category + Weather */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18, marginBottom:20 }}>

          {/* Category breakdown */}
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }}
            style={{ padding:'22px 24px', borderRadius:20, background:CARD, border:'1px solid rgba(6,182,212,0.1)', backdropFilter:'blur(20px)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
              <span style={{ fontSize:16 }}>📊</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:15 }}>Waste by Category (14 Days)</span>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryData} margin={{top:10,right:10,left:0,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Recyclable" fill={BLUE} radius={[4,4,0,0]} />
                <Bar dataKey="Biodegradable" fill={GREEN} radius={[4,4,0,0]} />
                <Bar dataKey="Hazardous" fill={RED} radius={[4,4,0,0]} />
                <Bar dataKey="General" fill="#6b7280" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Weather impact */}
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.4 }}
            style={{ padding:'22px 24px', borderRadius:20, background:CARD, border:'1px solid rgba(245,158,11,0.1)', backdropFilter:'blur(20px)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
              <span style={{ fontSize:16 }}>🌤️</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:15 }}>Weather Impact Analysis</span>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {Object.entries(data.summary.weather_impact).map(([w,avg])=>{
                const maxV=Math.max(...Object.values(data.summary.weather_impact));
                const pct=(avg/maxV)*100;
                const col=weatherCol[w]||PURPLE;
                return (
                  <div key={w}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span style={{ fontSize:16 }}>{weatherEmoji[w]||'🌤️'}</span>
                        <span style={{ fontSize:12, fontWeight:600, color:'rgba(255,255,255,0.75)' }}>{w}</span>
                      </div>
                      <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:14, color:col }}>{avg} t/day</span>
                    </div>
                    <div style={{ height:8, borderRadius:4, background:'rgba(255,255,255,0.05)', overflow:'hidden' }}>
                      <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:1 }}
                        style={{ height:'100%', borderRadius:4, background:`linear-gradient(90deg, ${col}88, ${col})`, boxShadow:`0 0 8px ${col}44` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop:18, padding:'12px 16px', borderRadius:12, background:'rgba(139,92,246,0.06)', borderLeft:`3px solid ${PURPLE}` }}>
              <div style={{ fontSize:10, fontWeight:700, color:PURPLE, textTransform:'uppercase', letterSpacing:'1px', marginBottom:4 }}>🤖 AI Insight</div>
              <div style={{ fontSize:12, color:'rgba(255,255,255,0.65)', lineHeight:1.6 }}>Rainy/stormy days reduce waste by 15-35%. Hot days increase it ~12% from beverage consumption.</div>
            </div>
          </motion.div>
        </div>

        {/* AI Insight ticker + Forecast table */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>

          {/* AI Recommendations */}
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.45 }}
            style={{ padding:'22px 24px', borderRadius:20, background:'linear-gradient(135deg, rgba(139,92,246,0.06), rgba(6,182,212,0.04))', border:'1px solid rgba(139,92,246,0.15)', backdropFilter:'blur(20px)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
              <span style={{ fontSize:18 }}>🧠</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:15 }}>AI Recommendations</span>
              <motion.div style={{ width:6, height:6, borderRadius:'50%', background:VIOLET }} animate={{ opacity:[1,0.3,1] }} transition={{ duration:1.5, repeat:Infinity }} />
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {aiInsights.map((ins,i)=>(
                <motion.div key={i} initial={{ opacity:0, x:-12 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.5+i*0.1 }}
                  whileHover={{ x:4, background:'rgba(139,92,246,0.08)' }}
                  style={{ padding:'12px 14px', borderRadius:12, borderLeft:`3px solid ${VIOLET}`, background:'rgba(139,92,246,0.04)', fontSize:12, color:'rgba(255,255,255,0.7)', lineHeight:1.6, cursor:'default', transition:'all 0.2s ease' }}>
                  {ins}
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Forecast table */}
          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.5 }}
            style={{ padding:'22px 24px', borderRadius:20, background:CARD, border:'1px solid rgba(6,182,212,0.1)', backdropFilter:'blur(20px)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
              <span style={{ fontSize:16 }}>📅</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:15 }}>7-Day Forecast Schedule</span>
            </div>
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'separate', borderSpacing:'0 6px' }}>
                <thead>
                  <tr>
                    {['Day','Weather','Waste','Confidence','Trucks'].map(h=>(
                      <th key={h} style={{ padding:'6px 10px', fontSize:9, color:MUTED, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, textAlign:'left' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.forecast.map((f,i)=>(
                    <motion.tr key={i} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.55+i*0.05 }}>
                      <td style={{ padding:'8px 10px', fontWeight:700, fontSize:12 }}>{f.day.slice(0,3)}</td>
                      <td style={{ padding:'8px 10px', fontSize:14 }}>{weatherEmoji[f.weather_forecast]||'🌤️'}</td>
                      <td style={{ padding:'8px 10px' }}>
                        <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:14, color:PURPLE }}>{f.predicted_waste}t</span>
                      </td>
                      <td style={{ padding:'8px 10px' }}>
                        <span style={{ fontSize:10, fontWeight:700, padding:'3px 8px', borderRadius:8,
                          background:f.confidence>=85?`${GREEN}18`:f.confidence>=75?`${AMBER}18`:`${RED}18`,
                          color:f.confidence>=85?GREEN:f.confidence>=75?AMBER:RED }}>{f.confidence}%</span>
                      </td>
                      <td style={{ padding:'8px 10px', fontWeight:700, fontSize:13, color:CYAN }}>{f.recommended_trucks}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
