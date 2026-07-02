import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useAnimation, useInView, AnimatePresence } from 'framer-motion';
import {
  Truck, Trash2, Recycle, BarChart3, MessageSquare, Bot, Globe, Camera,
  LayoutDashboard, AlertTriangle, ChevronRight, Leaf, Zap, Shield,
  TrendingUp, Users, MapPin, ArrowRight, Play, X, CheckCircle,
  Wind, Droplets, TreePine, Factory
} from 'lucide-react';

// ─── GOOGLE FONTS LOADER ──────────────────────────────────────────────────────
const FontLoader = () => (
  <link
    href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&display=swap"
    rel="stylesheet"
  />
);

// ─── ANIMATED COUNTER ─────────────────────────────────────────────────────────
function AnimatedCounter({ end, duration = 2000, suffix = '', prefix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const startTime = Date.now();
    const endNum = parseFloat(end);
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * endNum));
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end, duration]);

  return (
    <span ref={ref}>
      {prefix}{count}{suffix}
    </span>
  );
}

// ─── SCROLL REVEAL WRAPPER ────────────────────────────────────────────────────
function Reveal({ children, delay = 0, direction = 'up', className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const variants = {
    hidden: {
      opacity: 0,
      y: direction === 'up' ? 40 : direction === 'down' ? -40 : 0,
      x: direction === 'left' ? 40 : direction === 'right' ? -40 : 0,
    },
    visible: { opacity: 1, y: 0, x: 0 },
  };
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={variants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
    >
      {children}
    </motion.div>
  );
}

// ─── PARTICLE CANVAS ─────────────────────────────────────────────────────────
function ParticleCanvas({ count = 60, color = '#10b981' }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = canvas.width = canvas.offsetWidth;
    let H = canvas.height = canvas.offsetHeight;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.5 + 0.1,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = color.replace(')', `,${p.opacity})`).replace('rgb', 'rgba');
        ctx.fill();
      });
      // Draw lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(16,185,129,${0.06 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    const resize = () => { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; };
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [count, color]);
  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}

// ─── GLOWING EARTH SVG ───────────────────────────────────────────────────────
function GlobeViz() {
  return (
    <div style={{ position: 'relative', width: '380px', height: '380px' }}>
      {/* Outer glow rings */}
      {[1, 0.7, 0.4].map((scale, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: `1px solid rgba(16,185,129,${0.15 - i * 0.04})`,
            boxShadow: `0 0 ${60 - i * 15}px rgba(16,185,129,${0.12 - i * 0.03})`,
          }}
          animate={{ scale: [scale, scale * 1.05, scale] }}
          transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 }}
        />
      ))}

      {/* Main Globe */}
      <motion.div
        style={{
          position: 'absolute', inset: '40px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, #1a4a3a 0%, #0d2e22 40%, #071426 100%)',
          boxShadow: '0 0 80px rgba(16,185,129,0.3), inset -20px -20px 60px rgba(0,0,0,0.5), inset 10px 10px 30px rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)',
          overflow: 'hidden',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      >
        {/* Continents-like shapes */}
        <div style={{ position: 'absolute', top: '20%', left: '15%', width: '35%', height: '25%', background: 'rgba(16,185,129,0.25)', borderRadius: '40% 60% 50% 40%', filter: 'blur(1px)' }} />
        <div style={{ position: 'absolute', top: '45%', left: '50%', width: '30%', height: '20%', background: 'rgba(16,185,129,0.2)', borderRadius: '50% 40% 60% 45%', filter: 'blur(1px)' }} />
        <div style={{ position: 'absolute', top: '60%', left: '10%', width: '25%', height: '20%', background: 'rgba(16,185,129,0.18)', borderRadius: '45% 55% 40% 50%', filter: 'blur(1px)' }} />
        <div style={{ position: 'absolute', top: '25%', left: '55%', width: '28%', height: '18%', background: 'rgba(16,185,129,0.22)', borderRadius: '55% 45% 55% 40%', filter: 'blur(1px)' }} />
        {/* Grid lines */}
        {[0, 1, 2].map(i => (
          <div key={i} style={{ position: 'absolute', top: `${25 + i * 25}%`, left: 0, right: 0, height: '1px', background: 'rgba(16,185,129,0.08)' }} />
        ))}
      </motion.div>

      {/* Orbiting particles */}
      {[0, 72, 144, 216, 288].map((angle, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute', top: '50%', left: '50%',
            width: '8px', height: '8px',
            marginTop: '-4px', marginLeft: '-4px',
          }}
          animate={{ rotate: [angle, angle + 360] }}
          transition={{ duration: 6 + i, repeat: Infinity, ease: 'linear' }}
        >
          <div style={{
            position: 'absolute', left: '130px', top: '0',
            width: '8px', height: '8px', borderRadius: '50%',
            background: i % 2 === 0 ? '#10b981' : '#06b6d4',
            boxShadow: `0 0 12px ${i % 2 === 0 ? '#10b981' : '#06b6d4'}`,
          }} />
        </motion.div>
      ))}

      {/* Stats overlaid on globe */}
      {[
        { label: '98T Collected', top: '5%', right: '-5%', color: '#10b981' },
        { label: '29% Recycled', bottom: '10%', right: '-8%', color: '#06b6d4' },
        { label: '454 Bins', bottom: '15%', left: '-5%', color: '#34d399' },
        { label: '88% Satisfied', top: '8%', left: '-8%', color: '#22d3ee' },
      ].map((stat, i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute', ...{ top: stat.top, bottom: stat.bottom, left: stat.left, right: stat.right },
            background: 'rgba(7,20,38,0.85)', backdropFilter: 'blur(12px)',
            border: `1px solid ${stat.color}44`,
            borderRadius: '10px', padding: '6px 12px',
            fontSize: '11px', fontWeight: 700, color: stat.color,
            whiteSpace: 'nowrap',
            boxShadow: `0 4px 20px rgba(0,0,0,0.4), 0 0 10px ${stat.color}22`,
          }}
          animate={{ y: [-4, 4, -4] }}
          transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          {stat.label}
        </motion.div>
      ))}
    </div>
  );
}

// ─── ECOSYSTEM NODE ───────────────────────────────────────────────────────────
function EcoNode({ icon, label, desc, x, y, color, delay, onHover, isCenter }) {
  const [hovered, setHovered] = useState(false);

  if (isCenter) {
    return (
      <motion.div
        style={{
          position: 'absolute', left: `${x}%`, top: `${y}%`,
          transform: 'translate(-50%, -50%)',
          width: '110px', height: '110px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.25) 0%, rgba(16,185,129,0.05) 100%)',
          border: '2px solid rgba(16,185,129,0.5)',
          boxShadow: '0 0 40px rgba(16,185,129,0.3), 0 0 80px rgba(16,185,129,0.1)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          zIndex: 10, cursor: 'default',
        }}
        animate={{ boxShadow: ['0 0 40px rgba(16,185,129,0.3)', '0 0 60px rgba(16,185,129,0.5)', '0 0 40px rgba(16,185,129,0.3)'] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div style={{ fontSize: '22px', marginBottom: '4px' }}>🧠</div>
        <div style={{ fontSize: '9px', fontWeight: 800, color: '#10b981', textAlign: 'center', lineHeight: 1.2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>SmartWaste<br/>Core AI</div>
      </motion.div>
    );
  }

  return (
    <motion.div
      style={{
        position: 'absolute', left: `${x}%`, top: `${y}%`,
        transform: 'translate(-50%, -50%)', zIndex: 5,
      }}
      initial={{ scale: 0, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay, type: 'spring', stiffness: 150 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <motion.div
        whileHover={{ scale: 1.15 }}
        style={{
          width: '70px', height: '70px', borderRadius: '50%',
          background: `radial-gradient(circle, ${color}22 0%, ${color}08 100%)`,
          border: `1.5px solid ${color}55`,
          boxShadow: hovered ? `0 0 30px ${color}55` : `0 0 15px ${color}22`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'box-shadow 0.3s ease',
          position: 'relative',
        }}
      >
        <div style={{ fontSize: '20px', marginBottom: '2px' }}>{icon}</div>
        <div style={{ fontSize: '7px', fontWeight: 700, color, textAlign: 'center', lineHeight: 1.1, letterSpacing: '0.3px' }}>{label}</div>

        {/* Tooltip */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 5, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.9 }}
              style={{
                position: 'absolute', bottom: '80px', left: '50%', transform: 'translateX(-50%)',
                background: 'rgba(7,20,38,0.95)', backdropFilter: 'blur(12px)',
                border: `1px solid ${color}44`, borderRadius: '10px',
                padding: '10px 14px', width: '140px',
                fontSize: '11px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.5,
                boxShadow: `0 8px 30px rgba(0,0,0,0.5), 0 0 15px ${color}22`,
                zIndex: 100, textAlign: 'center', whiteSpace: 'normal',
              }}
            >
              <div style={{ fontWeight: 700, color, marginBottom: '4px' }}>{label}</div>
              {desc}
              <div style={{ position: 'absolute', bottom: '-5px', left: '50%', transform: 'translateX(-50%)', width: '8px', height: '8px', background: 'rgba(7,20,38,0.95)', border: `1px solid ${color}44`, borderTop: 'none', borderLeft: 'none', transform: 'translateX(-50%) rotate(45deg)' }} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ─── FEATURE CARD ─────────────────────────────────────────────────────────────
function FeatureCard({ icon, emoji, title, desc, color, glowColor, delay, onClick }) {
  return (
    <Reveal delay={delay}>
      <motion.div
        onClick={onClick}
        whileHover={{ y: -8, scale: 1.02 }}
        style={{
          padding: '32px 28px',
          borderRadius: '24px',
          background: 'linear-gradient(145deg, rgba(11,29,53,0.9) 0%, rgba(7,20,38,0.95) 100%)',
          border: `1px solid ${color}22`,
          backdropFilter: 'blur(20px)',
          boxShadow: `0 4px 30px rgba(0,0,0,0.4), 0 0 1px ${color}33`,
          cursor: 'pointer',
          transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
          position: 'relative', overflow: 'hidden',
        }}
        whileHover={{ borderColor: `${color}55`, boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 40px ${glowColor}` }}
      >
        {/* Background glow */}
        <div style={{
          position: 'absolute', top: '-30%', right: '-20%',
          width: '200px', height: '200px', borderRadius: '50%',
          background: `radial-gradient(circle, ${color}08 0%, transparent 70%)`,
          pointerEvents: 'none',
        }} />

        {/* 3D Icon */}
        <motion.div
          style={{
            width: '64px', height: '64px', borderRadius: '18px',
            background: `linear-gradient(135deg, ${color}22, ${color}11)`,
            border: `1px solid ${color}33`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', marginBottom: '20px',
            boxShadow: `0 8px 24px ${color}22, 0 0 0 4px ${color}08`,
          }}
          animate={{ y: [-3, 3, -3] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          {emoji}
        </motion.div>

        <div style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', marginBottom: '10px', fontFamily: "'Poppins', sans-serif" }}>
          {title}
        </div>
        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
          {desc}
        </div>

        {/* Hover arrow */}
        <motion.div
          initial={{ opacity: 0, x: -5 }}
          whileHover={{ opacity: 1, x: 0 }}
          style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '6px', color, fontSize: '13px', fontWeight: 700 }}
        >
          Enter Module <ArrowRight size={14} />
        </motion.div>
      </motion.div>
    </Reveal>
  );
}

// ─── PROGRESS RING ────────────────────────────────────────────────────────────
function ProgressRing({ value, max, size, color, label, emoji }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const target = value / max;
    const timer = setInterval(() => {
      setProgress(p => {
        const next = p + 0.012;
        if (next >= target) { clearInterval(timer); return target; }
        return next;
      });
    }, 16);
    return () => clearInterval(timer);
  }, [inView, value, max]);

  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 8px ${color}88)`, transition: 'stroke-dashoffset 0.016s linear' }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ fontSize: '24px', marginBottom: '2px' }}>{emoji}</div>
          <div style={{ fontSize: '15px', fontWeight: 800, color, fontFamily: "'Poppins', sans-serif" }}>
            {Math.round(progress * max)}{typeof value === 'string' && value.includes('%') ? '%' : ''}
          </div>
        </div>
      </div>
      <div style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.6)', textAlign: 'center' }}>{label}</div>
    </div>
  );
}

// ─── ECOBOT CHAT PREVIEW ──────────────────────────────────────────────────────
function EcoBotPreview() {
  const messages = [
    { role: 'user', text: 'How do I recycle plastic bottles?' },
    { role: 'bot', text: 'Remove caps & rinse. Place in blue recycling bin. Avoid black plastic — it\'s not recyclable! ♻️' },
    { role: 'user', text: 'Where\'s the nearest recycling center?' },
    { role: 'bot', text: 'Closest to you: Koramangala Eco Hub, 1.2 km away. Open Mon–Sat, 8AM–6PM. 📍' },
    { role: 'user', text: 'Report overflowing bin near MG Road' },
    { role: 'bot', text: 'Complaint #SW-4821 filed! BBMP team notified. ETA: 45 minutes. Track status in the portal. ✅' },
  ];

  const [visible, setVisible] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setVisible(v => v < messages.length ? v + 1 : v), 1200);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      background: 'linear-gradient(145deg, rgba(11,29,53,0.9), rgba(7,20,38,0.95))',
      border: '1px solid rgba(16,185,129,0.2)', borderRadius: '24px',
      padding: '0', overflow: 'hidden', maxWidth: '460px', width: '100%',
      boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
    }}>
      {/* Chat header */}
      <div style={{
        padding: '16px 20px', background: 'rgba(16,185,129,0.08)',
        borderBottom: '1px solid rgba(16,185,129,0.12)',
        display: 'flex', alignItems: 'center', gap: '12px',
      }}>
        <motion.div
          style={{
            width: '40px', height: '40px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #10b981, #06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', boxShadow: '0 0 20px rgba(16,185,129,0.5)',
          }}
          animate={{ boxShadow: ['0 0 15px rgba(16,185,129,0.4)', '0 0 30px rgba(16,185,129,0.7)', '0 0 15px rgba(16,185,129,0.4)'] }}
          transition={{ duration: 2, repeat: Infinity }}
        >🤖</motion.div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '14px', color: '#f8fafc' }}>EcoBot AI</div>
          <div style={{ fontSize: '11px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <motion.div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}
              animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
            Holographic AI Assistant
          </div>
        </div>
        <div style={{ marginLeft: 'auto', fontSize: '10px', color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)' }}>
          GPT-4 Powered
        </div>
      </div>

      {/* Messages */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', minHeight: '300px' }}>
        {messages.slice(0, visible).map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4 }}
            style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: '8px' }}
          >
            {msg.role === 'bot' && (
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>🤖</div>
            )}
            <div style={{
              maxWidth: '80%', padding: '10px 14px', borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
              background: msg.role === 'user'
                ? 'linear-gradient(135deg, rgba(16,185,129,0.25), rgba(6,182,212,0.2))'
                : 'rgba(255,255,255,0.06)',
              border: msg.role === 'user' ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(255,255,255,0.08)',
              fontSize: '13px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.5,
            }}>
              {msg.text}
            </div>
          </motion.div>
        ))}
        {visible < messages.length && (
          <div style={{ display: 'flex', gap: '4px', padding: '8px 12px' }}>
            {[0, 1, 2].map(i => (
              <motion.div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}
                animate={{ y: [0, -6, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
            ))}
          </div>
        )}
      </div>

      {/* Input bar */}
      <div style={{
        padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', gap: '8px', alignItems: 'center',
        background: 'rgba(0,0,0,0.2)',
      }}>
        <div style={{
          flex: 1, padding: '10px 14px', borderRadius: '12px',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          fontSize: '12px', color: 'rgba(255,255,255,0.3)',
        }}>Ask EcoBot anything about waste...</div>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'linear-gradient(135deg, #10b981, #059669)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          boxShadow: '0 4px 15px rgba(16,185,129,0.4)',
        }}>🚀</div>
      </div>
    </div>
  );
}

// ─── CITY MAP VIZ ─────────────────────────────────────────────────────────────
function CityMapViz() {
  const zones = [
    { x: 22, y: 30, label: 'Indiranagar', status: 'ok', fill: 62, trucks: 1 },
    { x: 52, y: 22, label: 'Koramangala', status: 'critical', fill: 91, trucks: 0 },
    { x: 72, y: 45, label: 'Whitefield', status: 'ok', fill: 44, trucks: 2 },
    { x: 18, y: 62, label: 'Rajajinagar', status: 'warn', fill: 78, trucks: 1 },
    { x: 78, y: 25, label: 'Elec. City', status: 'ok', fill: 55, trucks: 1 },
    { x: 42, y: 65, label: 'BTM Layout', status: 'warn', fill: 76, trucks: 0 },
    { x: 62, y: 70, label: 'HSR Layout', status: 'ok', fill: 38, trucks: 1 },
  ];
  const statusColor = { ok: '#10b981', warn: '#f59e0b', critical: '#ef4444' };
  const insights = [
    'Route Optimization Saved 18% Fuel',
    'Recycling Increased 12% This Month',
    'Bin Overflow Risk: Koramangala Zone',
    'Fleet Efficiency at 91% Today',
  ];
  const [insightIdx, setInsightIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setInsightIdx(i => (i + 1) % insights.length), 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      position: 'relative', borderRadius: '24px', overflow: 'hidden', height: '420px',
      background: 'linear-gradient(145deg, rgba(7,20,38,0.98), rgba(11,29,53,0.95))',
      border: '1px solid rgba(16,185,129,0.15)',
      boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
    }}>
      <ParticleCanvas count={30} color="rgb(16,185,129" />

      {/* Grid */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.06 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`v${i}`} x1={`${(i + 1) * 8.33}%`} y1="0" x2={`${(i + 1) * 8.33}%`} y2="100%" stroke="#10b981" strokeWidth="0.5" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={`${(i + 1) * 12.5}%`} x2="100%" y2={`${(i + 1) * 12.5}%`} stroke="#10b981" strokeWidth="0.5" />
        ))}
        {/* Connection lines between zones */}
        {zones.map((z, i) => zones.slice(i + 1, i + 3).map((z2, j) => (
          <line key={`${i}-${j}`} x1={`${z.x}%`} y1={`${z.y}%`} x2={`${z2.x}%`} y2={`${z2.y}%`} stroke="#10b981" strokeWidth="0.8" strokeOpacity="0.3" strokeDasharray="4,4" />
        )))}
      </svg>

      {/* Zone nodes */}
      {zones.map((zone, i) => (
        <motion.div
          key={zone.label}
          style={{ position: 'absolute', left: `${zone.x}%`, top: `${zone.y}%`, transform: 'translate(-50%, -50%)', zIndex: 5 }}
          initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
          transition={{ delay: i * 0.1, type: 'spring', stiffness: 200 }}
        >
          <motion.div whileHover={{ scale: 1.3 }} style={{ position: 'relative', cursor: 'pointer' }}>
            <motion.div
              style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '28px', height: '28px', borderRadius: '50%', border: `1.5px solid ${statusColor[zone.status]}`, opacity: 0.5 }}
              animate={{ scale: [1, 2.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2 + i * 0.3, repeat: Infinity }}
            />
            <div style={{
              width: '14px', height: '14px', borderRadius: '50%',
              background: statusColor[zone.status],
              boxShadow: `0 0 20px ${statusColor[zone.status]}, 0 0 6px ${statusColor[zone.status]}`,
              border: '2px solid rgba(255,255,255,0.3)',
            }} />
            <div style={{
              position: 'absolute', left: '50%', top: '18px', transform: 'translateX(-50%)',
              background: 'rgba(7,20,38,0.9)', backdropFilter: 'blur(8px)',
              padding: '3px 7px', borderRadius: '6px', whiteSpace: 'nowrap',
              fontSize: '9px', color: statusColor[zone.status], fontWeight: 700,
              border: `1px solid ${statusColor[zone.status]}44`,
            }}>
              {zone.label} · {zone.fill}%
            </div>
          </motion.div>
        </motion.div>
      ))}

      {/* Moving truck */}
      <motion.div
        style={{ position: 'absolute', top: '35%', fontSize: '18px', zIndex: 8 }}
        animate={{ left: ['15%', '75%', '15%'] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      >🚛</motion.div>

      {/* Header */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '16px 20px', background: 'linear-gradient(180deg, rgba(7,20,38,0.9), transparent)', zIndex: 10 }}>
        <div style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: '15px', color: '#f8fafc' }}>🏙️ Bangalore Smart City Grid</div>
        <div style={{ fontSize: '11px', color: 'rgba(16,185,129,0.7)', marginTop: '2px' }}>Real-time IoT Network · {zones.length} Zones · Live Monitoring</div>
      </div>

      {/* AI Insight */}
      <motion.div
        style={{
          position: 'absolute', bottom: '16px', left: '16px', right: '16px', zIndex: 10,
          background: 'rgba(16,185,129,0.08)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(16,185,129,0.2)', borderRadius: '12px',
          padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px',
        }}
      >
        <motion.div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', flexShrink: 0 }}
          animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
        <AnimatePresence mode="wait">
          <motion.div key={insightIdx}
            initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
            style={{ fontSize: '12px', color: '#10b981', fontWeight: 600 }}
          >
            🤖 AI Insight: {insights[insightIdx]}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Legend */}
      <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', flexDirection: 'column', gap: '4px', zIndex: 10 }}>
        {[['ok', 'Normal'], ['warn', 'Warning'], ['critical', 'Critical']].map(([s, l]) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', color: 'rgba(255,255,255,0.5)' }}>
            <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: statusColor[s], boxShadow: `0 0 5px ${statusColor[s]}` }} />
            {l}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN LANDING PAGE ────────────────────────────────────────────────────────
export default function SmartWasteHome({ onEnterDashboard }) {
  const [scrollY, setScrollY] = useState(0);
  const [navVisible, setNavVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setNavVisible(window.scrollY < lastScrollY || window.scrollY < 100);
      setLastScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const modules = [
    { emoji: '🚛', title: 'Truck Tracking', desc: 'Real-time GPS fleet monitoring with live route optimization and fuel efficiency analytics.', color: '#06b6d4', glowColor: 'rgba(6,182,212,0.15)', tab: 'tracking' },
    { emoji: '♻️', title: 'Smart Recycling', desc: 'AI-powered waste classification guidance with nearby recycling center locator.', color: '#10b981', glowColor: 'rgba(16,185,129,0.15)', tab: 'recycling' },
    { emoji: '🏛️', title: 'Municipal Dashboard', desc: 'City-wide operations command center with zone analytics and KPI monitoring.', color: '#8b5cf6', glowColor: 'rgba(139,92,246,0.15)', tab: 'municipal' },
    { emoji: '📊', title: 'Predictive Analytics', desc: 'Forecast waste generation patterns with 7-day weather-correlated predictions.', color: '#f59e0b', glowColor: 'rgba(245,158,11,0.15)', tab: 'analytics' },
    { emoji: '📋', title: 'Complaint Portal', desc: 'Citizen engagement system with GPS pin-drop, real-time tracking and BBMP escalation.', color: '#ef4444', glowColor: 'rgba(239,68,68,0.15)', tab: 'complaints' },
    { emoji: '🤖', title: 'EcoBot AI', desc: 'Intelligent waste assistant powered by GPT-4 for instant guidance and reporting.', color: '#22d3ee', glowColor: 'rgba(34,211,238,0.15)', tab: 'chatbot' },
  ];

  const ecosystemNodes = [
    { icon: '🚛', label: 'Truck Tracking', desc: 'Live GPS vehicle monitoring and route optimization', x: 50, y: 10, color: '#06b6d4', delay: 0.1 },
    { icon: '🏛️', label: 'Municipal Dashboard', desc: 'City-wide KPIs and real-time operations', x: 84, y: 30, color: '#8b5cf6', delay: 0.2 },
    { icon: '♻️', label: 'Recycling Center', desc: 'Smart recycling guidance and center locator', x: 90, y: 65, color: '#10b981', delay: 0.3 },
    { icon: '📊', label: 'Analytics', desc: 'Predictive waste forecasting with AI', x: 62, y: 88, color: '#f59e0b', delay: 0.4 },
    { icon: '📋', label: 'Complaint Portal', desc: 'Citizen reporting with real-time tracking', x: 28, y: 85, color: '#ef4444', delay: 0.5 },
    { icon: '🤖', label: 'EcoBot', desc: 'AI assistant for waste management guidance', x: 12, y: 60, color: '#22d3ee', delay: 0.6 },
    { icon: '📡', label: 'Live Scanner', desc: 'Computer vision waste classification', x: 10, y: 28, color: '#a78bfa', delay: 0.7 },
    { icon: '🌐', label: 'Open Data', desc: 'Public API and civic transparency portal', x: 38, y: 12, color: '#34d399', delay: 0.8 },
  ];

  const sectionStyle = (bg = 'transparent') => ({
    position: 'relative', overflow: 'hidden',
    background: bg, padding: '100px 0',
  });

  const containerStyle = {
    maxWidth: '1200px', margin: '0 auto', padding: '0 48px',
  };

  const sectionTitle = (text, sub, accent = '#10b981') => (
    <div style={{ textAlign: 'center', marginBottom: '64px' }}>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        style={{ fontSize: '11px', fontWeight: 800, color: accent, textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '12px' }}
      >
        ✦ {sub} ✦
      </motion.div>
      <Reveal>
        <h2 style={{
          fontFamily: "'Poppins', sans-serif", fontWeight: 900,
          fontSize: 'clamp(28px, 4vw, 44px)', color: '#f8fafc',
          margin: 0, lineHeight: 1.15, letterSpacing: '-0.5px',
        }}>
          {text}
        </h2>
      </Reveal>
    </div>
  );

  return (
    <div style={{
      background: '#071426', color: '#f8fafc', overflowX: 'hidden',
      fontFamily: "'Inter', -apple-system, sans-serif",
      scrollBehavior: 'smooth',
    }}>
      <FontLoader />

      {/* ══════════════════════════════════════
          NAVIGATION
      ══════════════════════════════════════ */}
      <motion.nav
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
          padding: '0 48px', height: '68px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: scrollY > 50 ? 'rgba(7,20,38,0.95)' : 'transparent',
          backdropFilter: scrollY > 50 ? 'blur(20px)' : 'none',
          borderBottom: scrollY > 50 ? '1px solid rgba(16,185,129,0.1)' : 'none',
          transition: 'all 0.4s ease',
        }}
        animate={{ y: navVisible ? 0 : -80, opacity: navVisible ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          whileHover={{ scale: 1.02 }}
        >
          <motion.div
            style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #10b981, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', boxShadow: '0 0 20px rgba(16,185,129,0.4)',
            }}
            animate={{ rotate: [0, 8, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
          >♻️</motion.div>
          <div>
            <div style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 900, fontSize: '18px', background: 'linear-gradient(90deg, #10b981, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>SmartWaste</div>
            <div style={{ fontSize: '9px', color: 'rgba(16,185,129,0.6)', letterSpacing: '2px', textTransform: 'uppercase' }}>Smart City Platform</div>
          </div>
        </motion.div>

        <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
          {['Platform', 'Impact', 'Modules', 'About'].map(item => (
            <motion.a key={item} href={`#${item.toLowerCase()}`}
              style={{ fontSize: '13px', fontWeight: 500, color: 'rgba(255,255,255,0.6)', textDecoration: 'none', cursor: 'pointer' }}
              whileHover={{ color: '#10b981' }}
              transition={{ duration: 0.2 }}
            >{item}</motion.a>
          ))}
        </div>

        <motion.button
          onClick={onEnterDashboard}
          whileHover={{ scale: 1.05, boxShadow: '0 8px 30px rgba(16,185,129,0.5)' }}
          whileTap={{ scale: 0.97 }}
          style={{
            padding: '10px 22px', borderRadius: '30px', border: 'none',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            color: 'white', fontSize: '13px', fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(16,185,129,0.35)',
          }}
        >
          Launch Platform →
        </motion.button>
      </motion.nav>

      {/* ══════════════════════════════════════
          SECTION 1 — HERO
      ══════════════════════════════════════ */}
      <section id="platform" style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        {/* Background */}
        <div style={{ position: 'absolute', inset: 0 }}>
          <ParticleCanvas count={80} color="rgb(16,185,129" />
          {/* Ambient gradients */}
          <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '70vw', height: '70vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 60%)', filter: 'blur(40px)' }} />
          <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 60%)', filter: 'blur(50px)' }} />
          {/* City silhouette */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '200px', background: 'linear-gradient(180deg, transparent 0%, rgba(7,20,38,0.4) 100%)' }} />
          <svg style={{ position: 'absolute', bottom: 0, left: 0, right: 0, width: '100%', opacity: 0.06 }} viewBox="0 0 1440 160" preserveAspectRatio="none">
            <path d="M0,160 L0,100 L80,100 L80,60 L120,60 L120,40 L160,40 L160,80 L200,80 L200,20 L240,20 L240,80 L280,80 L280,50 L320,50 L320,100 L360,100 L360,30 L400,30 L400,100 L440,100 L440,70 L480,70 L480,100 L520,100 L520,50 L560,50 L560,90 L600,90 L600,40 L640,40 L640,100 L680,100 L680,60 L720,60 L720,100 L760,100 L760,20 L800,20 L800,100 L840,100 L840,70 L880,70 L880,100 L920,100 L920,50 L960,50 L960,90 L1000,90 L1000,30 L1040,30 L1040,100 L1080,100 L1080,60 L1120,60 L1120,100 L1160,100 L1160,40 L1200,40 L1200,100 L1240,100 L1240,80 L1280,80 L1280,100 L1320,100 L1320,50 L1360,50 L1360,100 L1440,100 L1440,160 Z" fill="#10b981" />
          </svg>
        </div>

        <div style={{ ...containerStyle, position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center', paddingTop: '100px' }}>
          {/* Left: Copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '6px 16px', borderRadius: '30px',
                background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
                fontSize: '11px', fontWeight: 700, color: '#10b981',
                marginBottom: '24px', letterSpacing: '1px', textTransform: 'uppercase',
              }}
            >
              <motion.div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}
                animate={{ scale: [1, 1.5, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
              AI-Powered Smart City Platform · Bangalore
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontWeight: 900, fontSize: 'clamp(36px, 5vw, 60px)',
                lineHeight: 1.1, margin: '0 0 24px',
                letterSpacing: '-1px',
              }}
            >
              Transforming Waste<br />
              Into A{' '}
              <span style={{ background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 50%, #34d399 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Smarter Future
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              style={{ fontSize: '17px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.75, margin: '0 0 40px', maxWidth: '500px' }}
            >
              AI-powered waste management platform helping cities reduce pollution, optimize collection routes, improve recycling rates, and create cleaner, smarter communities.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65 }}
              style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}
            >
              <motion.button
                onClick={onEnterDashboard}
                whileHover={{ scale: 1.05, boxShadow: '0 16px 50px rgba(16,185,129,0.55)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '16px 36px', borderRadius: '50px', border: 'none',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white', fontSize: '15px', fontWeight: 800, cursor: 'pointer',
                  boxShadow: '0 8px 30px rgba(16,185,129,0.4)',
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}
              >
                Explore Platform <ArrowRight size={18} />
              </motion.button>

              <motion.button
                onClick={() => setVideoOpen(true)}
                whileHover={{ scale: 1.04, borderColor: 'rgba(16,185,129,0.5)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '16px 28px', borderRadius: '50px',
                  border: '1.5px solid rgba(255,255,255,0.15)',
                  background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(12px)',
                  color: 'rgba(255,255,255,0.8)', fontSize: '15px', fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '10px',
                }}
              >
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(16,185,129,0.15)', border: '1.5px solid rgba(16,185,129,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Play size={12} style={{ fill: '#10b981', stroke: '#10b981', marginLeft: '2px' }} />
                </div>
                Watch Impact
              </motion.button>
            </motion.div>

            {/* Mini stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              style={{ display: 'flex', gap: '32px', marginTop: '48px', paddingTop: '32px', borderTop: '1px solid rgba(255,255,255,0.06)' }}
            >
              {[
                { val: '454', label: 'Smart Bins' },
                { val: '3', label: 'Fleet Trucks' },
                { val: '29%', label: 'Recycling Rate' },
                { val: '88%', label: 'Satisfaction' },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 900, fontSize: '24px', color: '#10b981' }}>{s.val}</div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{s.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          >
            <GlobeViz />
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          style={{ position: 'absolute', bottom: '32px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', letterSpacing: '2px', textTransform: 'uppercase' }}>Scroll to explore</div>
          <div style={{ width: '1px', height: '40px', background: 'linear-gradient(180deg, rgba(16,185,129,0.6), transparent)' }} />
        </motion.div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 2 — THE PROBLEM
      ══════════════════════════════════════ */}
      <section id="problem" style={sectionStyle('linear-gradient(180deg, #071426 0%, #0b1d35 100%)')}>
        <div style={containerStyle}>
          {sectionTitle('The Growing Waste Crisis', 'Global Challenge')}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
            {/* Left: Illustration */}
            <Reveal direction="right">
              <div style={{ position: 'relative' }}>
                <div style={{
                  borderRadius: '24px', overflow: 'hidden',
                  background: 'linear-gradient(145deg, rgba(11,29,53,0.9), rgba(7,20,38,0.95))',
                  border: '1px solid rgba(239,68,68,0.15)', padding: '40px',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(239,68,68,0.05)',
                }}>
                  <div style={{ fontSize: '80px', textAlign: 'center', marginBottom: '20px', filter: 'drop-shadow(0 0 20px rgba(239,68,68,0.4))' }}>🌍</div>
                  {/* Pollution visualizer */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {[
                      { emoji: '🗑️', label: 'Overflowing Bins', color: '#ef4444' },
                      { emoji: '🚚', label: 'Inefficient Routes', color: '#f59e0b' },
                      { emoji: '🏭', label: 'Landfill Growth', color: '#ef4444' },
                      { emoji: '💨', label: 'Air Pollution', color: '#f59e0b' },
                    ].map((item, i) => (
                      <motion.div key={i}
                        style={{
                          padding: '14px', borderRadius: '12px',
                          background: `rgba(${item.color === '#ef4444' ? '239,68,68' : '245,158,11'},0.08)`,
                          border: `1px solid ${item.color}22`,
                          display: 'flex', alignItems: 'center', gap: '10px',
                        }}
                        animate={{ borderColor: [`${item.color}22`, `${item.color}44`, `${item.color}22`] }}
                        transition={{ duration: 2 + i * 0.5, repeat: Infinity }}
                      >
                        <span style={{ fontSize: '22px' }}>{item.emoji}</span>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>{item.label}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Right: Stats */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {[
                { stat: '2.01B', label: 'Tons of Waste Generated Globally Per Year', icon: '🌍', color: '#ef4444', sub: 'Expected to reach 3.4B tons by 2050' },
                { stat: '<20%', label: 'Of Global Waste is Currently Recycled', icon: '♻️', color: '#f59e0b', sub: 'Leaving 80% destined for landfills or oceans' },
                { stat: '3.4M', label: 'Deaths Linked to Poor Waste Management', icon: '💔', color: '#ef4444', sub: 'Annually from pollution-related diseases' },
                { stat: '₹15K Cr', label: 'Annual Cost of Urban Waste Mismanagement', icon: '💸', color: '#f59e0b', sub: 'In India alone, due to manual inefficiencies' },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.1} direction="left">
                  <motion.div
                    whileHover={{ x: 6 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '20px',
                      padding: '20px 24px', borderRadius: '16px',
                      background: 'rgba(11,29,53,0.7)', backdropFilter: 'blur(12px)',
                      border: `1px solid ${item.color}22`,
                      boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                      transition: 'border-color 0.3s ease',
                    }}
                  >
                    <div style={{
                      width: '56px', height: '56px', borderRadius: '14px',
                      background: `rgba(${item.color === '#ef4444' ? '239,68,68' : '245,158,11'},0.12)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '26px', flexShrink: 0,
                      border: `1px solid ${item.color}22`,
                    }}>{item.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 900, fontSize: '26px', color: item.color, lineHeight: 1 }}>
                        {item.stat}
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#f8fafc', marginTop: '4px' }}>{item.label}</div>
                      <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{item.sub}</div>
                    </div>
                  </motion.div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 3 — ECOSYSTEM DIAGRAM
      ══════════════════════════════════════ */}
      <section id="modules" style={sectionStyle('linear-gradient(180deg, #0b1d35 0%, #071426 100%)')}>
        <div style={containerStyle}>
          {sectionTitle('One Platform. Complete Waste Intelligence.', 'How It Works', '#06b6d4')}

          <Reveal>
            <div style={{
              position: 'relative', height: '500px',
              background: 'radial-gradient(ellipse at center, rgba(16,185,129,0.04) 0%, transparent 70%)',
            }}>
              {/* SVG connection lines */}
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                {ecosystemNodes.map((node, i) => {
                  const cx = 50, cy = 50;
                  const x2 = node.x, y2 = node.y;
                  return (
                    <motion.line
                      key={i}
                      x1={`${cx}%`} y1={`${cy}%`}
                      x2={`${x2}%`} y2={`${y2}%`}
                      stroke={node.color}
                      strokeWidth="1"
                      strokeOpacity="0.2"
                      strokeDasharray="6,4"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: node.delay + 0.3, duration: 0.8 }}
                    />
                  );
                })}
              </svg>

              {/* Center core */}
              <EcoNode x={50} y={50} isCenter />

              {/* Satellite nodes */}
              {ecosystemNodes.map((node, i) => (
                <EcoNode key={i} {...node} />
              ))}
            </div>
          </Reveal>

          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>
              Hover over any module to learn more · Click to enter the platform
            </p>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 4 — FEATURE MODULES
      ══════════════════════════════════════ */}
      <section style={sectionStyle('linear-gradient(180deg, #071426 0%, #0b1d35 50%, #071426 100%)')}>
        <div style={containerStyle}>
          {sectionTitle('Powerful Feature Modules', 'Platform Features')}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
            {modules.map((mod, i) => (
              <FeatureCard
                key={mod.title}
                {...mod}
                icon={<Truck size={20} />}
                delay={i * 0.08}
                onClick={onEnterDashboard}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 5 — IMPACT DASHBOARD
      ══════════════════════════════════════ */}
      <section id="impact" style={{ position: 'relative', padding: '100px 0', overflow: 'hidden', background: '#0b1d35' }}>
        <ParticleCanvas count={50} color="rgb(16,185,129" />

        <div style={{ ...containerStyle, position: 'relative', zIndex: 1 }}>
          {sectionTitle('Real Impact. Real Numbers.', 'Impact Dashboard')}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '24px' }}>
            {[
              { val: 98, max: 120, suffix: 'T', label: 'Tons Collected Today', emoji: '🏋️', color: '#10b981' },
              { val: 454, max: 500, suffix: '', label: 'Smart Bins Online', emoji: '🗑️', color: '#06b6d4' },
              { val: 85, max: 100, suffix: '%', label: 'Collection Efficiency', emoji: '⚡', color: '#34d399' },
              { val: 29, max: 100, suffix: '%', label: 'Recycling Rate', emoji: '♻️', color: '#22d3ee' },
              { val: 88, max: 100, suffix: '%', label: 'Citizen Satisfaction', emoji: '😊', color: '#10b981' },
            ].map((metric, i) => (
              <Reveal key={metric.label} delay={i * 0.1}>
                <div style={{
                  padding: '28px 20px', borderRadius: '20px', textAlign: 'center',
                  background: 'linear-gradient(145deg, rgba(11,29,53,0.9), rgba(7,20,38,0.95))',
                  border: `1px solid ${metric.color}22`,
                  boxShadow: `0 4px 30px rgba(0,0,0,0.4), 0 0 1px ${metric.color}33`,
                  backdropFilter: 'blur(20px)',
                }}>
                  <ProgressRing value={metric.val} max={metric.max} size={110} color={metric.color} label={metric.label} emoji={metric.emoji} />
                  <div style={{ marginTop: '16px', fontFamily: "'Poppins', sans-serif", fontWeight: 900, fontSize: '32px', color: metric.color }}>
                    <AnimatedCounter end={metric.val} suffix={metric.suffix} />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 6 — CITY VISUALIZATION
      ══════════════════════════════════════ */}
      <section style={sectionStyle('linear-gradient(180deg, #0b1d35 0%, #071426 100%)')}>
        <div style={containerStyle}>
          {sectionTitle('Smart City Visualization', 'Live City Grid', '#06b6d4')}
          <Reveal>
            <CityMapViz />
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 7 — ECOBOT AI
      ══════════════════════════════════════ */}
      <section style={sectionStyle('linear-gradient(180deg, #071426 0%, #0b1d35 100%)')}>
        <div style={containerStyle}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
            <div>
              <Reveal>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '12px' }}>✦ AI Assistant ✦</div>
                <h2 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 900, fontSize: 'clamp(28px, 4vw, 44px)', lineHeight: 1.15, margin: '0 0 20px', color: '#f8fafc' }}>
                  Meet EcoBot —<br />
                  <span style={{ background: 'linear-gradient(135deg, #22d3ee, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Your AI Waste Guide
                  </span>
                </h2>
                <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.75, marginBottom: '32px' }}>
                  Powered by advanced AI, EcoBot answers all your waste management questions instantly — from recycling guides to scheduling pickups and filing complaints.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                  {[
                    'How to recycle plastic, glass, and paper',
                    'Find the nearest recycling center',
                    'Schedule a waste collection pickup',
                    'Report overflowing bins instantly',
                  ].map((item, i) => (
                    <Reveal key={i} delay={i * 0.08}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: 'rgba(255,255,255,0.65)' }}>
                        <CheckCircle size={16} style={{ color: '#22d3ee', flexShrink: 0 }} />
                        {item}
                      </div>
                    </Reveal>
                  ))}
                </div>
                <motion.button
                  onClick={onEnterDashboard}
                  whileHover={{ scale: 1.04, boxShadow: '0 12px 40px rgba(34,211,238,0.4)' }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    padding: '14px 28px', borderRadius: '30px', border: '1.5px solid rgba(34,211,238,0.4)',
                    background: 'rgba(34,211,238,0.08)', backdropFilter: 'blur(12px)',
                    color: '#22d3ee', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
                    display: 'inline-flex', alignItems: 'center', gap: '8px',
                  }}
                >
                  Chat with EcoBot <ArrowRight size={16} />
                </motion.button>
              </Reveal>
            </div>

            <Reveal direction="left">
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <EcoBotPreview />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 8 — ENVIRONMENTAL IMPACT
      ══════════════════════════════════════ */}
      <section style={sectionStyle('linear-gradient(180deg, #0b1d35 0%, #071426 100%)')}>
        <div style={containerStyle}>
          {sectionTitle('Environmental Impact', 'Green Metrics', '#34d399')}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
            {[
              { emoji: '🌳', val: 12400, suffix: '', label: 'Trees Saved', desc: 'Equivalent trees saved from paper recycling', color: '#34d399' },
              { emoji: '💨', val: 847, suffix: 'T', label: 'CO₂ Reduced', desc: 'Tonnes of carbon emissions prevented', color: '#10b981' },
              { emoji: '🏔️', val: 68, suffix: '%', label: 'Landfill Diversion', desc: 'Waste diverted from landfills this year', color: '#06b6d4' },
              { emoji: '💧', val: 2100, suffix: 'KL', label: 'Water Saved', desc: 'Kilolitres saved through recycling processes', color: '#22d3ee' },
            ].map((item, i) => (
              <Reveal key={item.label} delay={i * 0.1}>
                <motion.div
                  whileHover={{ y: -6, scale: 1.02 }}
                  style={{
                    padding: '32px 24px', borderRadius: '20px', textAlign: 'center',
                    background: 'linear-gradient(145deg, rgba(11,29,53,0.9), rgba(7,20,38,0.95))',
                    border: `1px solid ${item.color}22`,
                    boxShadow: `0 4px 30px rgba(0,0,0,0.4)`,
                    transition: 'all 0.3s ease',
                  }}
                >
                  <motion.div
                    style={{ fontSize: '48px', marginBottom: '16px', display: 'block' }}
                    animate={{ y: [-4, 4, -4] }}
                    transition={{ duration: 3 + i * 0.4, repeat: Infinity }}
                  >{item.emoji}</motion.div>
                  <div style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 900, fontSize: '32px', color: item.color, marginBottom: '8px' }}>
                    <AnimatedCounter end={item.val} suffix={item.suffix} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '14px', color: '#f8fafc', marginBottom: '8px' }}>{item.label}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>{item.desc}</div>

                  {/* Progress bar */}
                  <div style={{ height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', marginTop: '20px', overflow: 'hidden' }}>
                    <motion.div
                      style={{ height: '100%', borderRadius: '2px', background: `linear-gradient(90deg, ${item.color}88, ${item.color})`, boxShadow: `0 0 8px ${item.color}66` }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${60 + i * 10}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, delay: i * 0.1 + 0.5, ease: 'easeOut' }}
                    />
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          SECTION 9 — CALL TO ACTION
      ══════════════════════════════════════ */}
      <section id="about" style={{ position: 'relative', padding: '140px 0', overflow: 'hidden' }}>
        {/* Background */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(16,185,129,0.12) 0%, transparent 70%)' }} />
        <ParticleCanvas count={60} color="rgb(16,185,129" />

        {/* City skyline bottom */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" style={{ width: '100%', opacity: 0.04 }}>
            <path d="M0,120 L0,70 L60,70 L60,40 L100,40 L100,20 L140,20 L140,50 L180,50 L180,10 L220,10 L220,60 L260,60 L260,30 L300,30 L300,70 L340,70 L340,15 L380,15 L380,70 L420,70 L420,45 L460,45 L460,70 L500,70 L500,25 L540,25 L540,60 L580,60 L580,5 L620,5 L620,70 L660,70 L660,40 L700,40 L700,70 L740,70 L740,0 L780,0 L780,70 L820,70 L820,45 L860,45 L860,70 L900,70 L900,25 L940,25 L940,65 L980,65 L980,10 L1020,10 L1020,70 L1060,70 L1060,40 L1100,40 L1100,70 L1140,70 L1140,15 L1180,15 L1180,70 L1220,70 L1220,50 L1260,50 L1260,70 L1300,70 L1300,30 L1340,30 L1340,70 L1440,70 L1440,120 Z" fill="#10b981" />
          </svg>
        </div>

        <div style={{ ...containerStyle, position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <Reveal>
            <div style={{ fontSize: '11px', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '20px' }}>
              ✦ Start Today ✦
            </div>
            <h2 style={{
              fontFamily: "'Poppins', sans-serif", fontWeight: 900,
              fontSize: 'clamp(32px, 5vw, 60px)', lineHeight: 1.1,
              margin: '0 0 24px', letterSpacing: '-0.5px', color: '#f8fafc',
            }}>
              Join The Future Of<br />
              <span style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Sustainable Cities
              </span>
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)', maxWidth: '560px', margin: '0 auto 48px', lineHeight: 1.7 }}>
              SmartWaste empowers municipalities, citizens, and researchers with real-time intelligence for a cleaner tomorrow.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '48px' }}>
              <motion.button
                onClick={onEnterDashboard}
                whileHover={{ scale: 1.06, boxShadow: '0 20px 60px rgba(16,185,129,0.6)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '18px 44px', borderRadius: '50px', border: 'none',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white', fontSize: '16px', fontWeight: 800, cursor: 'pointer',
                  boxShadow: '0 8px 40px rgba(16,185,129,0.45)',
                  display: 'flex', alignItems: 'center', gap: '10px',
                }}
              >
                🚀 Launch Platform
              </motion.button>

              <motion.button
                onClick={onEnterDashboard}
                whileHover={{ scale: 1.04, borderColor: 'rgba(6,182,212,0.5)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '18px 36px', borderRadius: '50px',
                  border: '1.5px solid rgba(6,182,212,0.25)',
                  background: 'rgba(6,182,212,0.06)', backdropFilter: 'blur(12px)',
                  color: '#06b6d4', fontSize: '16px', fontWeight: 700, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}
              >
                <BarChart3 size={18} /> Explore Dashboard
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '18px 36px', borderRadius: '50px',
                  border: '1.5px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(12px)',
                  color: 'rgba(255,255,255,0.6)', fontSize: '16px', fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}
              >
                <Globe size={18} /> Contact Municipality
              </motion.button>
            </div>
          </Reveal>

          {/* Trust badges */}
          <Reveal delay={0.3}>
            <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { icon: '🔒', label: 'BBMP Certified' },
                { icon: '🌿', label: 'Eco Verified' },
                { icon: '🛡️', label: 'ISO 14001' },
                { icon: '⚡', label: 'Real-time Data' },
              ].map((badge, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '8px 16px', borderRadius: '30px',
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                  fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: 600,
                }}>
                  <span>{badge.icon}</span> {badge.label}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FOOTER
      ══════════════════════════════════════ */}
      <footer style={{
        padding: '32px 48px', borderTop: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(7,20,38,0.95)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ fontSize: '18px' }}>♻️</div>
          <div>
            <div style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: '14px', background: 'linear-gradient(90deg, #10b981, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SmartWaste Platform</div>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>BBMP · Bangalore Smart City Initiative</div>
          </div>
        </div>
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.25)' }}>
          © 2025 SmartWaste · Powered by AI · Built for a Greener Future 🌱
        </div>
        <div style={{ display: 'flex', gap: '20px' }}>
          {['Privacy', 'Terms', 'Open Data', 'API Docs'].map(link => (
            <span key={link} style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = '#10b981'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.3)'}
            >{link}</span>
          ))}
        </div>
      </footer>

      {/* ══════════════════════════════════════
          VIDEO MODAL (placeholder)
      ══════════════════════════════════════ */}
      <AnimatePresence>
        {videoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 9999,
              background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
            onClick={() => setVideoOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              style={{
                background: 'linear-gradient(145deg, rgba(11,29,53,0.98), rgba(7,20,38,0.98))',
                border: '1px solid rgba(16,185,129,0.2)', borderRadius: '24px',
                padding: '48px', maxWidth: '560px', width: '90%', textAlign: 'center',
                boxShadow: '0 40px 100px rgba(0,0,0,0.7)',
              }}
              onClick={e => e.stopPropagation()}
            >
              <button onClick={() => setVideoOpen(false)}
                style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
              <div style={{ fontSize: '64px', marginBottom: '20px' }}>🎬</div>
              <h3 style={{ fontFamily: "'Poppins', sans-serif", fontWeight: 800, fontSize: '22px', color: '#f8fafc', marginBottom: '12px' }}>
                SmartWaste Impact Video
              </h3>
              <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, marginBottom: '24px' }}>
                See how SmartWaste is transforming waste management in Bangalore — from AI-powered bin monitoring to fleet optimization and citizen engagement.
              </p>
              <motion.button
                onClick={onEnterDashboard}
                whileHover={{ scale: 1.04, boxShadow: '0 8px 30px rgba(16,185,129,0.4)' }}
                style={{
                  padding: '14px 32px', borderRadius: '30px', border: 'none',
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
                }}
              >
                Experience It Live →
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
