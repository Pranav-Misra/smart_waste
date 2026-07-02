import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import L from 'leaflet';

const NAVY='#050d1e';const CARD='rgba(8,18,42,0.85)';
const BLUE='#2563eb';const TEAL='#14b8a6';const CYAN='#06b6d4';
const GREEN='#10b981';const AMBER='#f59e0b';const RED='#ef4444';const ORANGE='#f97316';
const MUTED='rgba(255,255,255,0.4)';

const SEV_COLORS = { Low:GREEN, Medium:AMBER, High:RED };
const STATUS_CONF = {
  'Submitted':  { color:AMBER,  icon:'📝', label:'Submitted' },
  'In Review':  { color:BLUE,   icon:'🔍', label:'In Review' },
  'Resolved':   { color:GREEN,  icon:'✅', label:'Resolved'  },
};

export default function CitizenEngagement() {
  const [form, setForm] = useState({ name:'', phone:'', category:'Overflowing Bin', description:'', location:'', severity:'Medium', photo: null });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState('submit');
  const mapRef = useRef(null);
  const mapObj = useRef(null);
  const pinRef = useRef(null);

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/complaints').then(r => setComplaints(r.data)).catch(() => {});
    axios.get('http://127.0.0.1:5000/api/complaints/categories').then(r => setCategories(r.data)).catch(() => {});
  }, [submitted]);

  // Map pin picker
  useEffect(() => {
    if (!mapRef.current || tab !== 'submit') return;
    if (!mapObj.current) {
      mapObj.current = L.map(mapRef.current, { center: [12.9716, 77.5946], zoom: 13, zoomControl: true, attributionControl: false });
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 19 }).addTo(mapObj.current);
      mapObj.current.on('click', (e) => {
        const { lat, lng } = e.latlng;
        if (pinRef.current) mapObj.current.removeLayer(pinRef.current);
        const icon = L.divIcon({ className: '', iconSize: [32, 32], iconAnchor: [16, 32],
          html: `<div style="font-size:28px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5));">📍</div>` });
        pinRef.current = L.marker([lat, lng], { icon }).addTo(mapObj.current);
        setForm(f => ({ ...f, lat, lng, location: `${lat.toFixed(5)}, ${lng.toFixed(5)}` }));
      });
    }
    setTimeout(() => mapObj.current?.invalidateSize(), 150);
  }, [tab]);

  const handleSubmit = async () => {
    if (!form.description.trim()) return;
    setSubmitting(true);
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/complaints', form);
      setSubmitted(res.data);
      setForm({ name: '', phone: '', category: 'Overflowing Bin', description: '', location: '', severity: 'Medium', photo: null });
      if (pinRef.current && mapObj.current) { mapObj.current.removeLayer(pinRef.current); pinRef.current = null; }
    } catch (e) { console.error(e); }
    setSubmitting(false);
  };

  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const pending = complaints.filter(c => c.status !== 'Resolved').length;
  const highSev = complaints.filter(c => c.severity === 'High').length;

  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.04)', color: '#f8fafc', fontSize: 13, fontFamily: "'Inter',sans-serif", outline: 'none', transition: 'border-color 0.2s ease', boxSizing: 'border-box' };

  return (
    <div style={{ minHeight: 'calc(100vh - 68px)', background: `radial-gradient(ellipse at 20% 10%, rgba(37,99,235,0.07) 0%, ${NAVY} 50%, #0a1628 100%)`, fontFamily: "'Inter',sans-serif", color: '#f8fafc', padding: '16px 24px 32px', position: 'relative', overflow: 'hidden' }}>

      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-15%', left: '5%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.06) 0%, transparent 70%)', filter: 'blur(50px)' }} />
        <div style={{ position: 'absolute', bottom: '-10%', right: '10%', width: '40vw', height: '40vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(20,184,166,0.05) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1400, margin: '0 auto' }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: 24, padding: '6px 20px', marginBottom: 14 }}>
            <span style={{ fontSize: 16 }}>🏙️</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: CYAN, textTransform: 'uppercase', letterSpacing: '2px' }}>Citizen Engagement Platform</span>
          </div>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 900, fontSize: 'clamp(26px,3.5vw,44px)', margin: '0 0 8px', lineHeight: 1.1 }}>
            Your Voice, <span style={{ color: TEAL }}>Our Action</span>
          </h1>
          <p style={{ fontSize: 13, color: MUTED, maxWidth: 520, margin: '0 auto' }}>Report waste management issues, track progress, and connect directly with Bangalore city services.</p>
        </motion.div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
          {[
            { icon: '📋', label: 'Total Issues', val: complaints.length, color: BLUE },
            { icon: '⏳', label: 'Pending', val: pending, color: AMBER },
            { icon: '✅', label: 'Resolved', val: resolved, color: GREEN },
            { icon: '🔴', label: 'High Severity', val: highSev, color: RED },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              style={{ padding: '16px 18px', borderRadius: 16, background: CARD, border: `1px solid ${s.color}22`, backdropFilter: 'blur(16px)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${s.color}15`, border: `1px solid ${s.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: 9, color: MUTED, textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 700 }}>{s.label}</div>
                <div style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 24, color: s.color, lineHeight: 1.1 }}>{s.val}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.03)', borderRadius: 14, padding: 4, border: '1px solid rgba(255,255,255,0.06)', width: 'fit-content', margin: '0 auto 24px' }}>
          {[['submit', '📝 Submit Complaint'], ['feed', '📊 Live Feed'], ['helpline', '📞 Helplines']].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} style={{ padding: '10px 24px', borderRadius: 10, border: 'none', background: tab === id ? 'linear-gradient(135deg, rgba(37,99,235,0.25), rgba(20,184,166,0.15))' : 'transparent', color: tab === id ? CYAN : MUTED, fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.25s ease' }}>{label}</button>
          ))}
        </div>

        {/* Success banner */}
        <AnimatePresence>
          {submitted && (
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 22px', borderRadius: 16, background: 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(16,185,129,0.04))', border: '1px solid rgba(16,185,129,0.3)', marginBottom: 20 }}>
              <div style={{ fontSize: 28 }}>✅</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 16, color: GREEN }}>Complaint Submitted Successfully!</div>
                <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{submitted.message}</div>
              </div>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 16, color: GREEN, background: 'rgba(16,185,129,0.15)', padding: '6px 14px', borderRadius: 10 }}>#{submitted.complaint_id}</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TAB: SUBMIT */}
        {tab === 'submit' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              style={{ padding: '24px', borderRadius: 20, background: CARD, border: '1px solid rgba(37,99,235,0.12)', backdropFilter: 'blur(20px)' }}>
              <div style={{ fontSize: 11, color: MUTED, textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 700, marginBottom: 20 }}>📝 New Complaint</div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                <div>
                  <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, display: 'block' }}>Your Name</label>
                  <input style={inputStyle} placeholder="Anonymous" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, display: 'block' }}>Phone (optional)</label>
                  <input style={inputStyle} placeholder="+91 98xxx xxxxx" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, display: 'block' }}>Category</label>
                <select
                  style={{
                    ...inputStyle,
                    cursor: 'pointer',
                    background: '#0f172a',
                    color: '#f8fafc',
                    border: '1px solid rgba(37,99,235,0.35)',
                    WebkitAppearance: 'none',
                    MozAppearance: 'none',
                    appearance: 'none',
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath fill='%2306b6d4' d='M6 8L0 0h12z'/%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 14px center',
                    paddingRight: 40,
                  }}
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                >
                  {categories.map(c => (
                    <option
                      key={c}
                      value={c}
                      style={{ background: '#0f172a', color: '#f8fafc', padding: '10px 14px', fontSize: 13 }}
                    >
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, display: 'block' }}>Severity</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['Low', 'Medium', 'High'].map(s => (
                    <motion.button key={s} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setForm(f => ({ ...f, severity: s }))}
                      style={{ flex: 1, padding: '10px', borderRadius: 10, border: `1.5px solid ${form.severity === s ? SEV_COLORS[s] + '88' : 'rgba(255,255,255,0.06)'}`, background: form.severity === s ? `${SEV_COLORS[s]}15` : 'rgba(255,255,255,0.02)', color: form.severity === s ? SEV_COLORS[s] : MUTED, fontSize: 12, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease' }}>
                      {s === 'Low' ? '🟢' : s === 'Medium' ? '🟡' : '🔴'} {s}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, display: 'block' }}>Description</label>
                <textarea style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }} placeholder="Describe the issue in detail..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, display: 'block' }}>Area / Landmark (optional)</label>
                <input style={inputStyle} placeholder="e.g. Near MG Road Metro Station" value={form.location.includes(',') ? '' : form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
              </div>

              {/* ── Photo upload ── */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, marginBottom: 6, display: 'block' }}>
                  📷 Attach Photo (optional)
                </label>
                {!form.photo ? (
                  <label htmlFor="complaint-photo" style={{ display: 'block', cursor: 'pointer' }}>
                    <div style={{ border: `2px dashed rgba(37,99,235,0.35)`, borderRadius: 12,
                      padding: '18px 14px', textAlign: 'center',
                      background: 'rgba(37,99,235,0.04)', transition: 'all 0.2s ease' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = `rgba(37,99,235,0.65)`}
                      onMouseLeave={e => e.currentTarget.style.borderColor = `rgba(37,99,235,0.35)`}>
                      <div style={{ fontSize: 28, marginBottom: 6 }}>📸</div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>
                        Click to upload photo
                      </div>
                      <div style={{ fontSize: 10, color: MUTED, marginTop: 3 }}>
                        JPG, PNG, WEBP — max 5 MB
                      </div>
                    </div>
                    <input id="complaint-photo" type="file" accept="image/*" style={{ display: 'none' }}
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = ev => setForm(f => ({ ...f, photo: { dataUrl: ev.target.result, name: file.name, size: file.size } }));
                        reader.readAsDataURL(file);
                        e.target.value = '';
                      }} />
                  </label>
                ) : (
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center',
                    background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.25)',
                    borderRadius: 12, padding: '10px 12px' }}>
                    <img src={form.photo.dataUrl} alt="preview"
                      style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8,
                        border: '1px solid rgba(255,255,255,0.1)' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#f8fafc',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {form.photo.name}
                      </div>
                      <div style={{ fontSize: 10, color: MUTED, marginTop: 2 }}>
                        {(form.photo.size / 1024).toFixed(1)} KB · Ready to attach
                      </div>
                    </div>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => setForm(f => ({ ...f, photo: null }))}
                      style={{ width: 28, height: 28, borderRadius: 8, border: 'none',
                        background: 'rgba(239,68,68,0.15)', color: '#ef4444',
                        fontSize: 14, cursor: 'pointer', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit' }}>
                      ✕
                    </motion.button>
                  </div>
                )}
              </div>

              <motion.button whileHover={{ scale: 1.02, boxShadow: `0 0 24px ${TEAL}44` }} whileTap={{ scale: 0.98 }} onClick={handleSubmit} disabled={submitting || !form.description.trim()}
                style={{ width: '100%', padding: '14px', borderRadius: 14, border: 'none', background: `linear-gradient(135deg, ${BLUE}, ${TEAL})`, color: '#fff', fontSize: 14, fontWeight: 800, cursor: submitting || !form.description.trim() ? 'not-allowed' : 'pointer', opacity: submitting || !form.description.trim() ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: "'Poppins',sans-serif", transition: 'all 0.3s ease' }}>
                {submitting ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> : <span>📤</span>}
                {submitting ? 'Submitting...' : 'Submit Complaint to BBMP'}
              </motion.button>
            </motion.div>

            {/* Map */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(20,184,166,0.15)', position: 'relative' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 500, padding: '12px 16px', background: 'linear-gradient(180deg, rgba(4,12,28,0.96) 0%, transparent 100%)', pointerEvents: 'none' }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 14, color: '#f8fafc' }}>📍 Pin Complaint Location</div>
                <div style={{ fontSize: 10, color: `${TEAL}99`, marginTop: 2 }}>Click anywhere on the map to drop a pin</div>
              </div>
              <div ref={mapRef} style={{ width: '100%', height: '100%', minHeight: 520 }} />
              {form.location && (
                <div style={{ position: 'absolute', bottom: 14, left: 14, right: 14, zIndex: 500, padding: '10px 14px', borderRadius: 12, background: 'rgba(4,12,28,0.92)', border: `1px solid ${GREEN}44`, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 14 }}>📍</span>
                  <span style={{ fontSize: 12, color: GREEN, fontWeight: 600 }}>Pinned: {form.location}</span>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* TAB: LIVE FEED */}
        {tab === 'feed' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {complaints.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 60, borderRadius: 20, background: CARD, border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: MUTED }}>No complaints yet</div>
                  <div style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>Be the first to report an issue!</div>
                </div>
              ) : complaints.map((c, i) => {
                const sc = STATUS_CONF[c.status] || STATUS_CONF['Submitted'];
                const sevCol = SEV_COLORS[c.severity] || AMBER;
                return (
                  <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    style={{ padding: '18px 22px', borderRadius: 18, background: CARD, border: `1px solid ${sc.color}18`, backdropFilter: 'blur(16px)', display: 'flex', gap: 16, alignItems: 'flex-start' }}>

                    {/* Journey indicator */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, paddingTop: 4 }}>
                      {['Submitted', 'In Review', 'Resolved'].map((stage, si) => {
                        const reached = ['Submitted', 'In Review', 'Resolved'].indexOf(c.status) >= si;
                        return (
                          <React.Fragment key={stage}>
                            <div style={{ width: 20, height: 20, borderRadius: '50%', background: reached ? `${STATUS_CONF[stage].color}25` : 'rgba(255,255,255,0.04)', border: `2px solid ${reached ? STATUS_CONF[stage].color : 'rgba(255,255,255,0.08)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8 }}>
                              {reached ? '✓' : ''}
                            </div>
                            {si < 2 && <div style={{ width: 2, height: 16, background: reached ? `${STATUS_CONF[stage].color}44` : 'rgba(255,255,255,0.06)' }} />}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 14, color: '#f8fafc' }}>{c.category}</span>
                          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 8, background: `${sevCol}15`, color: sevCol, border: `1px solid ${sevCol}33` }}>{c.severity}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 8, background: `${sc.color}15`, color: sc.color, border: `1px solid ${sc.color}33`, display: 'flex', alignItems: 'center', gap: 4 }}>
                            {sc.icon} {sc.label}
                          </span>
                          <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 11, color: MUTED, background: 'rgba(255,255,255,0.04)', padding: '3px 8px', borderRadius: 6 }}>#{c.id}</span>
                        </div>
                      </div>
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, marginBottom: 8 }}>{c.description}</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 11, color: MUTED }}>
                        {c.name && <span>👤 {c.name}</span>}
                        {c.location && <span>📍 {c.location}</span>}
                        <span>🕐 {new Date(c.timestamp).toLocaleString('en-IN', { timeStyle: 'short', dateStyle: 'short' })}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* TAB: HELPLINES */}
        {tab === 'helpline' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 18 }}>
            {[
              { name: 'BBMP Helpline', number: '1533', sub: 'Toll-free 24/7', icon: '📞', color: GREEN },
              { name: 'BBMP Marshal', number: '080-2266-0000', sub: 'Solid Waste Mgmt', icon: '🏛️', color: BLUE },
              { name: 'Sahaaya App', number: 'Mobile App', sub: 'BBMP citizen portal', icon: '📱', color: '#8b5cf6' },
              { name: 'Health Officer', number: '080-2297-7100', sub: 'Public health dept', icon: '🏥', color: RED },
              { name: 'Pollution Board', number: '080-2535-4455', sub: 'KSPCB helpline', icon: '🌿', color: TEAL },
              { name: 'SmartWaste AI', number: 'EcoBot', sub: 'In-app AI assistant', icon: '🤖', color: CYAN },
            ].map((h, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4, boxShadow: `0 12px 32px ${h.color}22` }}
                style={{ padding: '24px', borderRadius: 20, background: CARD, border: `1px solid ${h.color}22`, backdropFilter: 'blur(16px)', textAlign: 'center', cursor: 'default', transition: 'all 0.3s ease' }}>
                <div style={{ width: 56, height: 56, borderRadius: 16, background: `${h.color}15`, border: `1px solid ${h.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 14px', boxShadow: `0 0 20px ${h.color}22` }}>{h.icon}</div>
                <div style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 15, color: '#f8fafc', marginBottom: 4 }}>{h.name}</div>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 20, color: h.color, marginBottom: 4 }}>{h.number}</div>
                <div style={{ fontSize: 11, color: MUTED }}>{h.sub}</div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
