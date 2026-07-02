import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const G1 = '#10b981'; const G2 = '#059669'; const G3 = '#34d399';
const F1 = '#064e3b'; const MINT = '#a7f3d0'; const W = '#f0fdf4';
const CARD = 'rgba(255,255,255,0.07)'; const MUTED = 'rgba(255,255,255,0.5)';

const MATERIALS = [
  { id:'plastic',  emoji:'🧴', label:'Plastic',    color:'#3b82f6', score:72, tips:['Clean before recycling','Check resin code 1-7','No plastic bags in bins'], upcycle:['Planter pots','Organizer trays','Bird feeders'], impact:'Saves 7.4 yd³ landfill per ton' },
  { id:'glass',    emoji:'🫙', label:'Glass',      color:'#8b5cf6', score:95, tips:['Rinse containers','Remove metal lids','Sort by color'],                  upcycle:['Decorative vases','Candle holders','Terrariums'],  impact:'100% recyclable infinitely'   },
  { id:'paper',    emoji:'📄', label:'Paper',      color:'#f59e0b', score:88, tips:['Keep dry & clean','Remove staples','No wax-coated paper'],               upcycle:['Gift wrapping','Papier-mâché','Compost'],           impact:'Saves 17 trees per ton'       },
  { id:'metal',    emoji:'🥫', label:'Metal',      color:'#06b6d4', score:91, tips:['Rinse cans','Crush to save space','No aerosols unless empty'],           upcycle:['Pencil holders','Lanterns','Wind chimes'],          impact:'Saves 95% energy vs new ore'  },
  { id:'ewaste',   emoji:'🔋', label:'E-Waste',    color:'#ef4444', score:40, tips:['Never in regular bins','Remove batteries separately','Trade-in options'], upcycle:['Repair first','Donate','Certified recyclers'],      impact:'70% of toxic landfill waste'  },
  { id:'compost',  emoji:'🌱', label:'Compost',    color:'#10b981', score:98, tips:['Fruit & veggie scraps','Add dry leaves','No meat/dairy'],                upcycle:['Garden fertilizer','Potting mix','Mulch'],          impact:'Reduces methane emissions 30%' },
];

const CENTERS = [
  { name:'Bangalore Eco Center',   addr:'Indiranagar',  hours:'8AM–6PM', accepts:['plastic','glass','metal','paper']       },
  { name:'Green Planet Recyclers', addr:'Mavalli',       hours:'9AM–5PM', accepts:['cardboard','paper','plastic','metal']   },
  { name:'BBMP Dry Waste Center',  addr:'Koramangala',  hours:'7AM–7PM', accepts:['plastic','glass','metal','paper','compost'] },
  { name:'Saahas Zero Waste',      addr:'HSR Layout',   hours:'8AM–8PM', accepts:['plastic','paper','metal','glass']        },
];

function LeafParticle({ style }) {
  return (
    <motion.div style={{ position:'absolute', fontSize:16, pointerEvents:'none', ...style }}
      animate={{ y:[-20,20,-20], x:[-8,8,-8], rotate:[0,15,-15,0], opacity:[0.6,1,0.6] }}
      transition={{ duration:4+Math.random()*3, repeat:Infinity, ease:'easeInOut' }}>
      {['🌿','🍃','🌱','☘️'][Math.floor(Math.random()*4)]}
    </motion.div>
  );
}

function ScoreMeter({ score, color }) {
  const [anim, setAnim] = useState(0);
  useEffect(() => { setTimeout(() => setAnim(score), 300); }, [score]);
  const r = 38; const circ = 2*Math.PI*r;
  return (
    <div style={{ position:'relative', width:100, height:100, flexShrink:0 }}>
      <svg width={100} height={100} style={{ transform:'rotate(-90deg)' }}>
        <circle cx={50} cy={50} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={8} />
        <circle cx={50} cy={50} r={r} fill="none" stroke={color} strokeWidth={8}
          strokeDasharray={circ} strokeDashoffset={circ - (anim/100)*circ} strokeLinecap="round"
          style={{ transition:'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)', filter:`drop-shadow(0 0 6px ${color})` }} />
      </svg>
      <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
        <span style={{ fontFamily:"'Poppins',sans-serif", fontWeight:800, fontSize:20, color, lineHeight:1 }}>{anim}</span>
        <span style={{ fontSize:9, color:MUTED, textTransform:'uppercase', letterSpacing:'1px' }}>Score</span>
      </div>
    </div>
  );
}

export default function SustainabilityHub() {
  const [selected, setSelected] = useState(MATERIALS[0]);
  const [tab, setTab] = useState('tips');
  const [impactTick, setImpactTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setImpactTick(t => t+1), 2200);
    return () => clearInterval(id);
  }, []);

  const impacts = [
    { label:'Trees Saved',     val:'1,247',  icon:'🌳', color:G1  },
    { label:'CO₂ Reduced',    val:'8.4 t',  icon:'💨', color:G3  },
    { label:'Landfill Diverted', val:'68%', icon:'♻️', color:G2  },
    { label:'Water Conserved', val:'42 kL',  icon:'💧', color:'#06b6d4' },
  ];

  return (
    <div style={{ minHeight:'calc(100vh - 68px)', background:'linear-gradient(135deg, #022c22 0%, #064e3b 40%, #065f46 70%, #0f172a 100%)', color:'#f0fdf4', fontFamily:"'Inter',sans-serif", padding:'20px 24px 32px', position:'relative', overflow:'hidden' }}>

      {/* Floating leaves */}
      {[...Array(12)].map((_,i) => (
        <LeafParticle key={i} style={{ top:`${5+Math.random()*90}%`, left:`${Math.random()*100}%`, animationDelay:`${Math.random()*4}s` }} />
      ))}
      {/* Ambient glow */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0 }}>
        <div style={{ position:'absolute', top:'-20%', left:'10%', width:'60vw', height:'60vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)', filter:'blur(60px)' }} />
        <div style={{ position:'absolute', bottom:'-10%', right:'0', width:'40vw', height:'40vw', borderRadius:'50%', background:'radial-gradient(circle, rgba(52,211,153,0.05) 0%, transparent 70%)', filter:'blur(50px)' }} />
      </div>

      <div style={{ position:'relative', zIndex:1, maxWidth:1500, margin:'0 auto' }}>

        {/* Header */}
        <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:10, background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:24, padding:'6px 20px', marginBottom:16 }}>
            <motion.span animate={{ rotate:[0,360] }} transition={{ duration:8, repeat:Infinity, ease:'linear' }} style={{ fontSize:18 }}>♻️</motion.span>
            <span style={{ fontSize:11, fontWeight:700, color:G3, textTransform:'uppercase', letterSpacing:'2px' }}>AI Sustainability Hub</span>
          </div>
          <h1 style={{ fontFamily:"'Poppins',sans-serif", fontWeight:900, fontSize:'clamp(28px,4vw,48px)', color:'#f0fdf4', margin:'0 0 10px', lineHeight:1.1 }}>
            Circular Economy<br /><span style={{ color:G3 }}>Intelligence Platform</span>
          </h1>
          <p style={{ fontSize:14, color:'rgba(167,243,208,0.7)', maxWidth:560, margin:'0 auto' }}>
            AI-powered recycling guidance, material lifecycle insights, and environmental impact tracking for a sustainable Bangalore.
          </p>
        </motion.div>

        {/* Impact Ticker */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:28 }}>
          {impacts.map((imp, i) => (
            <motion.div key={imp.label} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.08 }}
              style={{ padding:'16px 18px', borderRadius:16, background:CARD, backdropFilter:'blur(16px)', border:`1px solid ${imp.color}22`, display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ width:46, height:46, borderRadius:12, background:`${imp.color}15`, border:`1px solid ${imp.color}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>
                {imp.icon}
              </div>
              <div>
                <div style={{ fontSize:9, color:MUTED, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:700 }}>{imp.label}</div>
                <motion.div key={impactTick} initial={{ opacity:0 }} animate={{ opacity:1 }}
                  style={{ fontFamily:"'Poppins',sans-serif", fontWeight:800, fontSize:22, color:imp.color, lineHeight:1.1 }}>
                  {imp.val}
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main layout */}
        <div style={{ display:'grid', gridTemplateColumns:'220px 1fr 280px', gap:20 }}>

          {/* Material selector */}
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            <div style={{ fontSize:11, color:MUTED, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:700, marginBottom:4 }}>♻️ Waste Categories</div>
            {MATERIALS.map(m => (
              <motion.button key={m.id} onClick={() => { setSelected(m); setTab('tips'); }}
                whileHover={{ x:4, scale:1.02 }} whileTap={{ scale:0.97 }}
                style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderRadius:14, border:`1px solid ${selected.id===m.id ? m.color+'66' : 'rgba(255,255,255,0.06)'}`, background:selected.id===m.id ? `${m.color}18` : 'rgba(255,255,255,0.03)', cursor:'pointer', color:'#f0fdf4', textAlign:'left', boxShadow:selected.id===m.id ? `0 0 16px ${m.color}22` : 'none', transition:'all 0.25s ease' }}>
                <span style={{ fontSize:22 }}>{m.emoji}</span>
                <div>
                  <div style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:13, color:selected.id===m.id ? m.color : '#f0fdf4' }}>{m.label}</div>
                  <div style={{ fontSize:10, color:MUTED }}>Score: {m.score}/100</div>
                </div>
                {selected.id===m.id && (
                  <div style={{ marginLeft:'auto', width:6, height:6, borderRadius:'50%', background:m.color, boxShadow:`0 0 8px ${m.color}` }} />
                )}
              </motion.button>
            ))}
          </div>

          {/* Detail panel */}
          <AnimatePresence mode="wait">
            <motion.div key={selected.id} initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-16 }}
              transition={{ duration:0.35 }}
              style={{ borderRadius:20, background:CARD, backdropFilter:'blur(20px)', border:`1px solid ${selected.color}22`, padding:'24px', overflow:'hidden', position:'relative' }}>

              {/* Glow bg */}
              <div style={{ position:'absolute', top:'-30%', right:'-10%', width:'300px', height:'300px', borderRadius:'50%', background:`radial-gradient(circle, ${selected.color}08 0%, transparent 70%)`, pointerEvents:'none' }} />

              <div style={{ display:'flex', alignItems:'flex-start', gap:20, marginBottom:24 }}>
                <div style={{ width:72, height:72, borderRadius:20, background:`${selected.color}15`, border:`2px solid ${selected.color}33`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:36, flexShrink:0, boxShadow:`0 0 24px ${selected.color}22` }}>
                  {selected.emoji}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:"'Poppins',sans-serif", fontWeight:900, fontSize:26, color:'#f0fdf4', lineHeight:1.1 }}>{selected.label}</div>
                  <div style={{ fontSize:12, color:`${selected.color}cc`, marginTop:4, fontWeight:600 }}>♻️ {selected.impact}</div>
                </div>
                <ScoreMeter score={selected.score} color={selected.color} />
              </div>

              {/* Tabs */}
              <div style={{ display:'flex', gap:4, background:'rgba(0,0,0,0.2)', borderRadius:12, padding:4, marginBottom:20, width:'fit-content' }}>
                {[['tips','💡 Tips'],['upcycle','🎨 Upcycle'],['lifecycle','🔄 Lifecycle']].map(([t,l]) => (
                  <button key={t} onClick={() => setTab(t)} style={{ padding:'8px 16px', borderRadius:9, border:'none', background:tab===t ? `linear-gradient(135deg, ${selected.color}44, ${selected.color}22)` : 'transparent', color:tab===t ? selected.color : MUTED, fontSize:12, fontWeight:700, cursor:'pointer', transition:'all 0.2s ease' }}>{l}</button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                {tab === 'tips' && (
                  <motion.div key="tips" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                    <div style={{ fontSize:11, color:MUTED, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, marginBottom:14 }}>AI Recycling Guidelines</div>
                    <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                      {selected.tips.map((tip, i) => (
                        <motion.div key={i} initial={{ opacity:0, x:-12 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.1 }}
                          style={{ display:'flex', alignItems:'flex-start', gap:12, padding:'12px 16px', borderRadius:12, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.06)' }}>
                          <div style={{ width:24, height:24, borderRadius:'50%', background:`${selected.color}20`, border:`1px solid ${selected.color}44`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontSize:11, fontWeight:800, color:selected.color }}>{i+1}</div>
                          <span style={{ fontSize:13, color:'rgba(240,253,244,0.85)', lineHeight:1.5 }}>{tip}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
                {tab === 'upcycle' && (
                  <motion.div key="upcycle" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                    <div style={{ fontSize:11, color:MUTED, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, marginBottom:14 }}>Creative Upcycling Ideas</div>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
                      {selected.upcycle.map((idea, i) => (
                        <motion.div key={i} initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ delay:i*0.12 }} whileHover={{ y:-3, boxShadow:`0 8px 24px ${selected.color}22` }}
                          style={{ padding:'16px 14px', borderRadius:14, background:`${selected.color}10`, border:`1px solid ${selected.color}33`, textAlign:'center', cursor:'default' }}>
                          <div style={{ fontSize:28, marginBottom:8 }}>✨</div>
                          <div style={{ fontSize:12, fontWeight:700, color:'#f0fdf4', lineHeight:1.4 }}>{idea}</div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
                {tab === 'lifecycle' && (
                  <motion.div key="lifecycle" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                    <div style={{ fontSize:11, color:MUTED, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, marginBottom:16 }}>Material Lifecycle</div>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'20px 0' }}>
                      {['Collect','Sort','Process','Manufacture','Use','Recycle'].map((stage, i, arr) => (
                        <React.Fragment key={stage}>
                          <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.1 }}
                            style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8 }}>
                            <div style={{ width:52, height:52, borderRadius:'50%', background:`${selected.color}${i===5?'33':'15'}`, border:`2px solid ${selected.color}${i===5?'88':'33'}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, boxShadow: i===5 ? `0 0 20px ${selected.color}44` : 'none' }}>
                              {['🗑️','🔍','⚙️','🏭','🏠','♻️'][i]}
                            </div>
                            <span style={{ fontSize:10, fontWeight:700, color:i===5 ? selected.color : MUTED, textAlign:'center' }}>{stage}</span>
                          </motion.div>
                          {i < arr.length-1 && (
                            <motion.div initial={{ scaleX:0 }} animate={{ scaleX:1 }} transition={{ delay:i*0.1+0.2 }}
                              style={{ flex:1, height:2, background:`linear-gradient(90deg, ${selected.color}44, ${selected.color}22)`, margin:'0 4px', position:'relative', top:-12 }}>
                              <motion.div animate={{ x:['-100%','100%'] }} transition={{ duration:2, repeat:Infinity, ease:'linear' }}
                                style={{ position:'absolute', width:'40%', height:'100%', background:`linear-gradient(90deg, transparent, ${selected.color}, transparent)` }} />
                            </motion.div>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>

          {/* Recycling Centers */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ fontSize:11, color:MUTED, textTransform:'uppercase', letterSpacing:'1.2px', fontWeight:700, marginBottom:4 }}>📍 Nearest Centers</div>
            {CENTERS.map((c, i) => (
              <motion.div key={i} initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.1 }} whileHover={{ x:-3 }}
                style={{ padding:'14px 16px', borderRadius:14, background:CARD, backdropFilter:'blur(12px)', border:'1px solid rgba(167,243,208,0.1)', cursor:'default' }}>
                <div style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:13, color:'#f0fdf4', marginBottom:3 }}>{c.name}</div>
                <div style={{ fontSize:11, color:MUTED, marginBottom:8 }}>📍 {c.addr} · ⏰ {c.hours}</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                  {c.accepts.map(a => (
                    <span key={a} style={{ fontSize:9, fontWeight:700, padding:'2px 8px', borderRadius:10, background:'rgba(16,185,129,0.15)', color:G3, border:'1px solid rgba(16,185,129,0.2)', textTransform:'uppercase', letterSpacing:'0.5px' }}>{a}</span>
                  ))}
                </div>
              </motion.div>
            ))}

            {/* Sustainability score card */}
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
              style={{ padding:'18px', borderRadius:16, background:'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(52,211,153,0.08))', border:'1px solid rgba(16,185,129,0.25)', marginTop:4 }}>
              <div style={{ fontSize:11, color:G3, textTransform:'uppercase', letterSpacing:'1px', fontWeight:700, marginBottom:12 }}>🌍 City Eco Score</div>
              <div style={{ fontFamily:"'Poppins',sans-serif", fontWeight:900, fontSize:42, color:G1, lineHeight:1 }}>78<span style={{ fontSize:18, color:G3 }}>/100</span></div>
              <div style={{ fontSize:11, color:'rgba(167,243,208,0.7)', marginTop:6 }}>Bangalore is in the top 15% of smart cities for recycling performance.</div>
              <div style={{ marginTop:12, height:6, borderRadius:3, background:'rgba(255,255,255,0.08)', overflow:'hidden' }}>
                <motion.div initial={{ width:0 }} animate={{ width:'78%' }} transition={{ duration:1.5, ease:'easeOut' }}
                  style={{ height:'100%', borderRadius:3, background:`linear-gradient(90deg, ${G2}, ${G3})`, boxShadow:`0 0 10px ${G1}66` }} />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
