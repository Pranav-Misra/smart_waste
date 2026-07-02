import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const NAVY='#050d1e'; const CARD='rgba(8,18,42,0.92)';
const TEAL='#14b8a6'; const CYAN='#06b6d4'; const BLUE='#2563eb';
const GREEN='#10b981'; const MUTED='rgba(255,255,255,0.4)';

function HoloRing({ size=80 }) {
  return (
    <div style={{ position:'relative', width:size, height:size, margin:'0 auto' }}>
      <motion.div animate={{ rotate:360 }} transition={{ duration:12, repeat:Infinity, ease:'linear' }}
        style={{ position:'absolute', inset:0, borderRadius:'50%', border:`2px solid ${CYAN}22`, borderTopColor:`${CYAN}66` }} />
      <motion.div animate={{ rotate:-360 }} transition={{ duration:8, repeat:Infinity, ease:'linear' }}
        style={{ position:'absolute', inset:6, borderRadius:'50%', border:`1.5px dashed ${TEAL}33`, borderTopColor:`${TEAL}88` }} />
      <motion.div animate={{ scale:[1,1.08,1] }} transition={{ duration:3, repeat:Infinity, ease:'easeInOut' }}
        style={{ position:'absolute', inset:12, borderRadius:'50%', background:`radial-gradient(circle, ${CYAN}15 0%, transparent 70%)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, boxShadow:`0 0 30px ${CYAN}22` }}>
        🤖
      </motion.div>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display:'flex', gap:4, padding:'4px 0' }}>
      {[0,1,2].map(i=>(
        <motion.div key={i} animate={{ y:[0,-6,0], opacity:[0.4,1,0.4] }}
          transition={{ duration:0.8, repeat:Infinity, delay:i*0.15 }}
          style={{ width:7, height:7, borderRadius:'50%', background:CYAN }} />
      ))}
    </div>
  );
}

const renderText = (text) =>
  text
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#22d3ee;">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');

export default function EcoBotAI() {
  const [messages, setMessages] = useState([
    { role:'bot', text:"Hello! 👋 I'm **EcoBot**, your AI-powered sustainability assistant. Ask me about waste disposal, recycling, collection schedules, or eco-tips for Bangalore!" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => chatEndRef.current?.scrollIntoView({ behavior:'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setMessages(prev => [...prev, { role:'user', text:msg }]);
    setInput('');
    setIsTyping(true);
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/chatbot', { message:msg });
      setTimeout(() => {
        setMessages(prev => [...prev, { role:'bot', text:res.data.response }]);
        setIsTyping(false);
      }, 600);
    } catch {
      setTimeout(() => {
        setMessages(prev => [...prev, { role:'bot', text:'❌ Sorry, I could not connect to the server. Please ensure the backend is running.' }]);
        setIsTyping(false);
      }, 400);
    }
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const quickActions = [
    { icon:'♻️', text:'How to recycle plastic?' },
    { icon:'📅', text:'Collection schedule' },
    { icon:'📍', text:'Nearest recycling center' },
    { icon:'🌱', text:'Eco tips' },
    { icon:'🚛', text:'Track my truck' },
    { icon:'❓', text:'What is SmartWaste?' },
  ];

  const suggestions = [
    { icon:'🧴', text:'How do I recycle plastic bottles?' },
    { icon:'🔋', text:'Where to dispose e-waste safely?' },
    { icon:'🌧️', text:'Does rain affect collection?' },
  ];

  return (
    <div style={{ minHeight:'calc(100vh - 68px)',
      background:`radial-gradient(ellipse at 30% 20%, rgba(20,184,166,0.07) 0%, ${NAVY} 50%, #0a1628 100%)`,
      fontFamily:"'Inter',sans-serif", color:'#f8fafc',
      padding:'20px 24px 28px', display:'flex', flexDirection:'column' }}>

      {/* ── Page heading ── */}
      <motion.div initial={{ opacity:0, y:-14 }} animate={{ opacity:1, y:0 }}
        style={{ textAlign:'center', marginBottom:18 }}>
        <div style={{ display:'inline-flex', alignItems:'center', gap:8, marginBottom:8,
          background:'rgba(6,182,212,0.08)', border:'1px solid rgba(6,182,212,0.18)',
          borderRadius:24, padding:'5px 18px' }}>
          <motion.span animate={{ rotate:[0,15,-15,0] }} transition={{ duration:4, repeat:Infinity }}>🤖</motion.span>
          <span style={{ fontSize:11, fontWeight:700, color:CYAN, letterSpacing:'2px', textTransform:'uppercase' }}>
            EcoBot AI Assistant
          </span>
        </div>
        <h1 style={{ margin:'0 0 4px', fontSize:'clamp(20px,3vw,34px)', fontWeight:900 }}>
          Ask <span style={{ color:TEAL }}>EcoBot</span> Anything
        </h1>
        <p style={{ margin:0, fontSize:12, color:MUTED }}>
          AI-powered waste management assistant for Bangalore
        </p>
      </motion.div>

      {/* ── Chat frame ── */}
      <div style={{ flex:1, display:'grid', gridTemplateColumns:'260px 1fr', gap:16,
        maxWidth:1200, margin:'0 auto', width:'100%',
        height:'calc(100vh - 210px)', minHeight:480 }}>

        {/* Sidebar */}
        <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }}
          style={{ display:'flex', flexDirection:'column', gap:12 }}>

          {/* Avatar card */}
          <div style={{ padding:'18px 16px', borderRadius:18, background:CARD,
            border:'1px solid rgba(6,182,212,0.15)', backdropFilter:'blur(20px)', textAlign:'center',
            boxShadow:'0 8px 32px rgba(0,0,0,0.3)' }}>
            <HoloRing size={80} />
            <div style={{ fontWeight:800, fontSize:17, marginTop:10 }}>EcoBot AI</div>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:5, marginTop:5 }}>
              <motion.div style={{ width:6, height:6, borderRadius:'50%', background:GREEN }}
                animate={{ opacity:[1,0.3,1] }} transition={{ duration:1.5, repeat:Infinity }} />
              <span style={{ fontSize:10, color:GREEN, fontWeight:600 }}>Online · GPT-Powered</span>
            </div>
            <p style={{ fontSize:11, color:MUTED, marginTop:8, lineHeight:1.6 }}>
              Waste disposal · Recycling tips · Collection schedules · Eco advice
            </p>
          </div>

          {/* Quick actions */}
          <div style={{ padding:'14px', borderRadius:16, background:CARD,
            border:'1px solid rgba(255,255,255,0.06)', backdropFilter:'blur(16px)', flex:1, overflowY:'auto' }}>
            <div style={{ fontSize:9, color:MUTED, textTransform:'uppercase',
              letterSpacing:'1.2px', fontWeight:700, marginBottom:10 }}>⚡ Quick Actions</div>
            <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
              {quickActions.map((a,i) => (
                <motion.button key={i} whileHover={{ x:4, background:'rgba(6,182,212,0.08)' }}
                  whileTap={{ scale:0.97 }} onClick={() => sendMessage(a.text)}
                  style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 10px',
                    borderRadius:9, border:'1px solid rgba(255,255,255,0.05)',
                    background:'rgba(255,255,255,0.02)', color:'#f8fafc', fontSize:11,
                    fontWeight:500, cursor:'pointer', textAlign:'left', fontFamily:'inherit' }}>
                  <span style={{ fontSize:14 }}>{a.icon}</span>
                  <span>{a.text}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Suggestions */}
          <div style={{ padding:'12px 14px', borderRadius:14,
            background:'linear-gradient(135deg, rgba(6,182,212,0.06), rgba(20,184,166,0.04))',
            border:'1px solid rgba(6,182,212,0.15)' }}>
            <div style={{ fontSize:9, color:CYAN, textTransform:'uppercase',
              letterSpacing:'1px', fontWeight:700, marginBottom:8 }}>💡 Try Asking</div>
            {suggestions.map((s,i) => (
              <motion.div key={i} whileHover={{ x:3 }} onClick={() => sendMessage(s.text)}
                style={{ display:'flex', alignItems:'center', gap:7, padding:'6px 0',
                  cursor:'pointer', fontSize:11, color:'rgba(255,255,255,0.55)',
                  borderBottom: i < suggestions.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                <span>{s.icon}</span>
                <span>{s.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Chat window (the "frame") ── */}
        <motion.div initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }}
          style={{ display:'flex', flexDirection:'column', borderRadius:20, background:CARD,
            border:'1px solid rgba(6,182,212,0.15)', backdropFilter:'blur(20px)',
            overflow:'hidden', boxShadow:'0 8px 40px rgba(0,0,0,0.35)' }}>

          {/* Frame title bar */}
          <div style={{ padding:'12px 18px', borderBottom:'1px solid rgba(255,255,255,0.06)',
            display:'flex', alignItems:'center', justifyContent:'space-between',
            background:'rgba(6,182,212,0.04)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              {/* Window control dots */}
              <div style={{ display:'flex', gap:6 }}>
                {['#ef4444','#f59e0b','#10b981'].map(c => (
                  <div key={c} style={{ width:10, height:10, borderRadius:'50%', background:c, opacity:0.7 }} />
                ))}
              </div>
              <div style={{ width:1, height:16, background:'rgba(255,255,255,0.08)', margin:'0 6px' }} />
              <span style={{ fontSize:13 }}>🤖</span>
              <div>
                <div style={{ fontWeight:800, fontSize:13 }}>EcoBot Conversation</div>
                <div style={{ fontSize:10, color:MUTED }}>AI Sustainability Assistant · SmartWaste</div>
              </div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <div style={{ padding:'3px 10px', borderRadius:8,
                background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)',
                fontSize:10, fontWeight:700, color:GREEN }}>🔒 Private</div>
              <div style={{ padding:'3px 10px', borderRadius:8,
                background:'rgba(6,182,212,0.1)', border:'1px solid rgba(6,182,212,0.2)',
                fontSize:10, fontWeight:700, color:CYAN }}>{messages.length} msgs</div>
            </div>
          </div>

          {/* Messages area */}
          <div style={{ flex:1, overflowY:'auto', padding:'18px 20px', display:'flex', flexDirection:'column', gap:12 }}>
            {messages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.25 }}
                style={{ display:'flex', gap:10, alignItems:'flex-start', flexDirection:msg.role==='user'?'row-reverse':'row' }}>
                <div style={{ width:32, height:32, borderRadius:10, flexShrink:0,
                  background:msg.role==='bot'?`${CYAN}15`:'rgba(37,99,235,0.15)',
                  border:`1px solid ${msg.role==='bot'?CYAN:BLUE}33`,
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:15 }}>
                  {msg.role==='bot'?'🤖':'👤'}
                </div>
                <div style={{ maxWidth:'72%', padding:'12px 16px',
                  borderRadius:msg.role==='user'?'16px 4px 16px 16px':'4px 16px 16px 16px',
                  background:msg.role==='user'
                    ?'linear-gradient(135deg,rgba(37,99,235,0.2),rgba(37,99,235,0.1))'
                    :'rgba(255,255,255,0.04)',
                  border:`1px solid ${msg.role==='user'?`${BLUE}33`:'rgba(255,255,255,0.06)'}`,
                  fontSize:13, color:'rgba(255,255,255,0.85)', lineHeight:1.7 }}
                  dangerouslySetInnerHTML={{ __html:renderText(msg.text) }} />
              </motion.div>
            ))}
            {isTyping && (
              <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
                <div style={{ width:32, height:32, borderRadius:10,
                  background:`${CYAN}15`, border:`1px solid ${CYAN}33`,
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:15 }}>🤖</div>
                <div style={{ padding:'12px 16px', borderRadius:'4px 16px 16px 16px',
                  background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.06)' }}>
                  <TypingDots />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input bar */}
          <div style={{ padding:'12px 14px', borderTop:'1px solid rgba(255,255,255,0.06)',
            display:'flex', gap:8, background:'rgba(0,0,0,0.15)' }}>
            <input type="text" value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={handleKeyDown} disabled={isTyping}
              placeholder="Ask EcoBot a question…"
              style={{ flex:1, padding:'12px 16px', borderRadius:12,
                border:`1px solid ${input ? `${CYAN}44` : 'rgba(6,182,212,0.12)'}`,
                background:'rgba(255,255,255,0.03)', color:'#f8fafc', fontSize:13,
                fontFamily:"'Inter',sans-serif", outline:'none', transition:'border-color 0.2s' }} />
            <motion.button whileHover={{ scale:1.06, boxShadow:`0 0 20px ${CYAN}44` }}
              whileTap={{ scale:0.94 }} onClick={()=>sendMessage()}
              disabled={isTyping||!input.trim()}
              style={{ width:46, height:46, borderRadius:12, border:'none',
                background:`linear-gradient(135deg, ${TEAL}, ${CYAN})`,
                color:'#fff', fontSize:18, cursor:isTyping||!input.trim()?'not-allowed':'pointer',
                opacity:isTyping||!input.trim()?0.4:1,
                display:'flex', alignItems:'center', justifyContent:'center' }}>
              📤
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
