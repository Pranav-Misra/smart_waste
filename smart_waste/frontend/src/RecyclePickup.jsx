import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ── Design tokens ─────────────────────────────────────────────────────────────
const NAVY   = '#050d1e';
const CARD   = 'rgba(8,18,42,0.92)';
const GREEN  = '#10b981';
const CYAN   = '#06b6d4';
const AMBER  = '#f59e0b';
const RED    = '#ef4444';
const BLUE   = '#3b82f6';
const PURPLE = '#8b5cf6';
const MUTED  = 'rgba(255,255,255,0.4)';
const TEAL   = '#14b8a6';

const WASTE_TYPES = [
  { id: 'Plastic',     icon: '🧴', color: BLUE   },
  { id: 'Paper',       icon: '📄', color: AMBER  },
  { id: 'Glass',       icon: '🫙', color: PURPLE },
  { id: 'Metal',       icon: '🥫', color: '#6b7280' },
  { id: 'Cardboard',   icon: '📦', color: '#d97706' },
  { id: 'E-Waste',     icon: '💻', color: RED    },
  { id: 'Organic',     icon: '🌿', color: GREEN  },
  { id: 'Rubber',      icon: '⚫', color: '#374151' },
];

// ── Seed recyclers ─────────────────────────────────────────────────────────────
const SEED_RECYCLERS = [
  {
    id: 1, name: 'Raju Scrap Mart', area: 'Koramangala, Bangalore',
    phone: '9876543210', rating: 4.7, reviews: 128,
    photo: null, initials: 'RS', color: GREEN,
    desc: 'Trusted scrap dealer with 15+ years of experience. Door-step pickup available within 2 hrs.',
    types: ['Plastic', 'Paper', 'Metal', 'Cardboard'],
    prices: { Plastic: 12, Paper: 7, Metal: 35, Cardboard: 5 },
    available: true, pickupFee: 0,
  },
  {
    id: 2, name: 'EcoGreen Recyclers', area: 'Indiranagar, Bangalore',
    phone: '9845021345', rating: 4.9, reviews: 312,
    photo: null, initials: 'EG', color: TEAL,
    desc: 'ISO-certified recycling facility. Specializing in e-waste and hazardous materials.',
    types: ['E-Waste', 'Metal', 'Plastic', 'Glass'],
    prices: { 'E-Waste': 80, Metal: 40, Plastic: 15, Glass: 8 },
    available: true, pickupFee: 0,
  },
  {
    id: 3, name: 'Priya Paper Depot', area: 'Jayanagar, Bangalore',
    phone: '9900112233', rating: 4.5, reviews: 87,
    photo: null, initials: 'PP', color: AMBER,
    desc: 'Specializing in paper, cardboard and organic waste composting. Regular weekly pickup.',
    types: ['Paper', 'Cardboard', 'Organic'],
    prices: { Paper: 9, Cardboard: 6, Organic: 3 },
    available: true, pickupFee: 0,
  },
  {
    id: 4, name: 'Suresh Metal Works', area: 'Rajajinagar, Bangalore',
    phone: '9711234567', rating: 4.3, reviews: 54,
    photo: null, initials: 'SM', color: '#6b7280',
    desc: 'Metal scraps, alloys, copper wire, steel purchased at best market rates.',
    types: ['Metal', 'Rubber'],
    prices: { Metal: 45, Rubber: 20 },
    available: false, pickupFee: 50,
  },
  {
    id: 5, name: 'GlassCycle Hub', area: 'Whitefield, Bangalore',
    phone: '9632147890', rating: 4.6, reviews: 201,
    photo: null, initials: 'GC', color: PURPLE,
    desc: 'Glass collection and recycling experts. Bottles, jars, windows accepted.',
    types: ['Glass', 'Plastic', 'Paper'],
    prices: { Glass: 10, Plastic: 13, Paper: 8 },
    available: true, pickupFee: 0,
  },
  {
    id: 6, name: 'E-Waste Warriors', area: 'Electronic City, Bangalore',
    phone: '9988776655', rating: 4.8, reviews: 445,
    photo: null, initials: 'EW', color: RED,
    desc: 'Government-certified e-waste disposal. Laptops, phones, TVs, batteries — data-safe destruction.',
    types: ['E-Waste', 'Metal'],
    prices: { 'E-Waste': 100, Metal: 42 },
    available: true, pickupFee: 0,
  },
];

function StarRating({ rating }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
      {[1,2,3,4,5].map(s => (
        <span key={s} style={{ fontSize: 12, color: s <= Math.round(rating) ? AMBER : 'rgba(255,255,255,0.12)' }}>★</span>
      ))}
      <span style={{ fontSize: 11, color: MUTED, marginLeft: 2 }}>{rating}</span>
    </div>
  );
}

function Avatar({ r }) {
  if (r.photo) {
    return <img src={r.photo} alt={r.name}
      style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover',
        border: `2px solid ${r.color}55` }} />;
  }
  return (
    <div style={{ width: 64, height: 64, borderRadius: '50%',
      background: `linear-gradient(135deg, ${r.color}33, ${r.color}11)`,
      border: `2px solid ${r.color}55`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 800, fontSize: 22, color: r.color }}>
      {r.initials}
    </div>
  );
}

function ContactModal({ recycler, onClose, pickup }) {
  const [pickupForm, setPickupForm] = useState({ name: '', phone: '', address: '', wasteType: recycler.types[0], qty: '', date: '', note: '' });
  const [sent, setSent] = useState(false);

  const whatsappMsg = encodeURIComponent(
    pickup
      ? `Hi ${recycler.name}! I'd like to schedule a doorstep pickup.\nWaste Type: ${pickupForm.wasteType}\nQuantity: ${pickupForm.qty} kg\nAddress: ${pickupForm.address}\nDate: ${pickupForm.date}`
      : `Hi ${recycler.name}! I found your profile on SmartWaste. I have scrap to sell. Can you help?`
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ scale: 0.92, y: 30 }} animate={{ scale: 1, y: 0 }}
        style={{ width: '100%', maxWidth: 480, background: 'rgba(8,15,36,0.98)',
          border: `1px solid ${recycler.color}33`, borderRadius: 24,
          padding: '28px 28px 24px', boxShadow: `0 24px 80px rgba(0,0,0,0.6)` }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <Avatar r={recycler} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 17 }}>{recycler.name}</div>
            <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>📍 {recycler.area}</div>
            <StarRating rating={recycler.rating} />
          </div>
          <button onClick={onClose} style={{ width: 30, height: 30, borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)',
            color: MUTED, fontSize: 16, cursor: 'pointer', display: 'flex',
            alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>

        {/* Contact buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 20 }}>
          {[
            { icon: '📞', label: 'Call', href: `tel:${recycler.phone}`, color: GREEN },
            { icon: '💬', label: 'WhatsApp', href: `https://wa.me/91${recycler.phone}?text=${whatsappMsg}`, color: '#25D366' },
            { icon: '✉️', label: 'SMS', href: `sms:${recycler.phone}`, color: BLUE },
          ].map(b => (
            <a key={b.label} href={b.href} target="_blank" rel="noreferrer"
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '12px 8px', borderRadius: 12,
                background: `${b.color}12`, border: `1.5px solid ${b.color}33`,
                textDecoration: 'none', color: b.color, fontWeight: 700, fontSize: 12,
                transition: 'all 0.2s' }}>
              <span style={{ fontSize: 22 }}>{b.icon}</span>
              {b.label}
            </a>
          ))}
        </div>

        {/* Pickup form */}
        {pickup && (
          sent ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 10 }}>✅</div>
              <div style={{ fontWeight: 800, fontSize: 18, color: GREEN }}>Pickup Requested!</div>
              <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>
                {recycler.name} will contact you shortly on {pickupForm.phone}
              </div>
            </motion.div>
          ) : (
            <>
              <div style={{ fontSize: 10, color: MUTED, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: 12 }}>
                📦 Request Doorstep Pickup
              </div>
              {[
                { label: 'Your Name', key: 'name', placeholder: 'Enter your name', type: 'text' },
                { label: 'Phone', key: 'phone', placeholder: '+91 XXXXX XXXXX', type: 'tel' },
                { label: 'Address', key: 'address', placeholder: 'Full address for pickup', type: 'text' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 10 }}>
                  <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: 'block', marginBottom: 4 }}>{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder} value={pickupForm[f.key]}
                    onChange={e => setPickupForm(p => ({ ...p, [f.key]: e.target.value }))}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, boxSizing: 'border-box',
                      border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)',
                      color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: 'block', marginBottom: 4 }}>Waste Type</label>
                  <select value={pickupForm.wasteType}
                    onChange={e => setPickupForm(p => ({ ...p, wasteType: e.target.value }))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 10,
                      border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(8,15,36,0.9)',
                      color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit' }}>
                    {recycler.types.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: 'block', marginBottom: 4 }}>Est. Quantity (kg)</label>
                  <input type="number" placeholder="e.g. 5" value={pickupForm.qty}
                    onChange={e => setPickupForm(p => ({ ...p, qty: e.target.value }))}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, boxSizing: 'border-box',
                      border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)',
                      color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: 'block', marginBottom: 4 }}>Preferred Date</label>
                <input type="date" value={pickupForm.date}
                  onChange={e => setPickupForm(p => ({ ...p, date: e.target.value }))}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, boxSizing: 'border-box',
                    border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)',
                    color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit',
                    colorScheme: 'dark' }} />
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={() => { if (pickupForm.name && pickupForm.phone && pickupForm.address) setSent(true); }}
                disabled={!pickupForm.name || !pickupForm.phone || !pickupForm.address}
                style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none',
                  background: `linear-gradient(135deg, ${GREEN}, ${TEAL})`,
                  color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer',
                  opacity: (!pickupForm.name || !pickupForm.phone || !pickupForm.address) ? 0.5 : 1,
                  fontFamily: 'inherit' }}>
                🚛 Confirm Pickup Request
              </motion.button>
            </>
          )
        )}
      </motion.div>
    </motion.div>
  );
}

function RegisterModal({ onClose, onRegister }) {
  const [form, setForm] = useState({
    name: '', phone: '', area: '', desc: '',
    types: [], prices: {},
    photo: null, initials: '', color: GREEN,
  });
  const [step, setStep] = useState(1); // 1: info, 2: waste types & prices, 3: done
  const fileRef = useRef(null);

  const COLORS = [GREEN, TEAL, CYAN, BLUE, PURPLE, AMBER, RED, '#f97316'];

  const toggleType = (t) => {
    setForm(f => {
      const types = f.types.includes(t) ? f.types.filter(x => x !== t) : [...f.types, t];
      const prices = { ...f.prices };
      if (!types.includes(t)) delete prices[t];
      return { ...f, types, prices };
    });
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setForm(f => ({ ...f, photo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const canNext1 = form.name.trim() && form.phone.trim().length === 10 && form.area.trim();
  const canNext2 = form.types.length > 0 && form.types.every(t => form.prices[t] > 0);

  const submit = () => {
    const newRec = {
      ...form,
      id: Date.now(),
      rating: 5.0, reviews: 0,
      available: true, pickupFee: 0,
      initials: form.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
    };
    onRegister(newRec);
    setStep(3);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20 }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ scale: 0.9, y: 40 }} animate={{ scale: 1, y: 0 }}
        style={{ width: '100%', maxWidth: 520, background: 'rgba(6,12,30,0.99)',
          border: '1px solid rgba(16,185,129,0.25)', borderRadius: 24,
          padding: '28px', boxShadow: '0 32px 100px rgba(0,0,0,0.7)',
          maxHeight: '90vh', overflowY: 'auto' }}>

        {/* Progress */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
          {[1, 2].map(s => (
            <div key={s} style={{ flex: 1, height: 3, borderRadius: 99,
              background: step >= s ? `linear-gradient(90deg, ${GREEN}, ${TEAL})` : 'rgba(255,255,255,0.08)' }} />
          ))}
        </div>

        {step === 3 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{ fontSize: 64, marginBottom: 14 }}>🎉</div>
            <div style={{ fontWeight: 900, fontSize: 22, color: GREEN, marginBottom: 8 }}>
              You're Registered!
            </div>
            <div style={{ fontSize: 14, color: MUTED, lineHeight: 1.7, marginBottom: 24 }}>
              Your profile is now live on SmartWaste.<br />
              Citizens in your area can now find and contact you!
            </div>
            <motion.button whileHover={{ scale: 1.03 }} onClick={onClose}
              style={{ padding: '12px 32px', borderRadius: 12, border: 'none',
                background: `linear-gradient(135deg, ${GREEN}, ${TEAL})`,
                color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>
              View My Profile ↗
            </motion.button>
          </motion.div>
        ) : (
          <>
            <div style={{ fontWeight: 900, fontSize: 20, marginBottom: 4 }}>
              {step === 1 ? '👤 Register as Recycler' : '♻️ Waste Types & Pricing'}
            </div>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 22 }}>
              {step === 1 ? 'Tell us about yourself and your service area' : 'Select what you accept and set your buying prices'}
            </div>

            {step === 1 && (
              <>
                {/* Photo */}
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 20 }}>
                  <div onClick={() => fileRef.current?.click()} style={{ cursor: 'pointer' }}>
                    {form.photo ? (
                      <img src={form.photo} alt="profile"
                        style={{ width: 72, height: 72, borderRadius: '50%', objectFit: 'cover',
                          border: `2px solid ${form.color}` }} />
                    ) : (
                      <div style={{ width: 72, height: 72, borderRadius: '50%',
                        background: `${form.color}22`, border: `2px dashed ${form.color}66`,
                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', gap: 2 }}>
                        <span style={{ fontSize: 22 }}>📷</span>
                        <span style={{ fontSize: 9, color: MUTED }}>Add Photo</span>
                      </div>
                    )}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: MUTED, marginBottom: 6, fontWeight: 600 }}>Profile Color</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {COLORS.map(c => (
                        <div key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                          style={{ width: 20, height: 20, borderRadius: '50%', background: c,
                            cursor: 'pointer', border: form.color === c ? '2px solid #fff' : '2px solid transparent',
                            boxSizing: 'border-box' }} />
                      ))}
                    </div>
                  </div>
                </div>

                {[
                  { label: 'Full Name / Business Name *', key: 'name', placeholder: 'e.g. Raju Scrap Mart' },
                  { label: 'Phone Number *', key: 'phone', placeholder: '10-digit mobile number' },
                  { label: 'Service Area / Address *', key: 'area', placeholder: 'e.g. Koramangala, Bangalore' },
                ].map(f => (
                  <div key={f.key} style={{ marginBottom: 12 }}>
                    <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: 'block', marginBottom: 4 }}>{f.label}</label>
                    <input placeholder={f.placeholder} value={form[f.key]}
                      onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                      style={{ width: '100%', padding: '11px 14px', borderRadius: 10, boxSizing: 'border-box',
                        border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)',
                        color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                  </div>
                ))}
                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: 11, color: MUTED, fontWeight: 600, display: 'block', marginBottom: 4 }}>About Your Service</label>
                  <textarea placeholder="Briefly describe your service, experience, and areas you cover..."
                    value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))}
                    style={{ width: '100%', padding: '11px 14px', borderRadius: 10, boxSizing: 'border-box',
                      border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)',
                      color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit',
                      minHeight: 80, resize: 'vertical' }} />
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
                  {WASTE_TYPES.map(wt => (
                    <motion.div key={wt.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      onClick={() => toggleType(wt.id)}
                      style={{ padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                        border: `1.5px solid ${form.types.includes(wt.id) ? wt.color : 'rgba(255,255,255,0.06)'}`,
                        background: form.types.includes(wt.id) ? `${wt.color}12` : 'rgba(255,255,255,0.02)',
                        display: 'flex', alignItems: 'center', gap: 8,
                        transition: 'all 0.2s' }}>
                      <span style={{ fontSize: 18 }}>{wt.icon}</span>
                      <span style={{ fontSize: 13, fontWeight: 600,
                        color: form.types.includes(wt.id) ? '#fff' : MUTED }}>{wt.id}</span>
                      {form.types.includes(wt.id) && (
                        <span style={{ marginLeft: 'auto', color: wt.color, fontSize: 14 }}>✓</span>
                      )}
                    </motion.div>
                  ))}
                </div>

                {form.types.length > 0 && (
                  <>
                    <div style={{ fontSize: 11, color: MUTED, fontWeight: 700, marginBottom: 10,
                      textTransform: 'uppercase', letterSpacing: '1px' }}>
                      💰 Set Buying Prices (₹/kg)
                    </div>
                    {form.types.map(t => {
                      const wt = WASTE_TYPES.find(w => w.id === t);
                      return (
                        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                          <span style={{ fontSize: 16 }}>{wt?.icon}</span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#f8fafc', minWidth: 90 }}>{t}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
                            <span style={{ color: GREEN, fontWeight: 700 }}>₹</span>
                            <input type="number" min="1" placeholder="0"
                              value={form.prices[t] || ''}
                              onChange={e => setForm(f => ({ ...f, prices: { ...f.prices, [t]: +e.target.value } }))}
                              style={{ flex: 1, padding: '9px 12px', borderRadius: 9,
                                border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)',
                                color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit' }} />
                            <span style={{ fontSize: 11, color: MUTED }}>/kg</span>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              {step > 1 && (
                <button onClick={() => setStep(s => s - 1)}
                  style={{ flex: 1, padding: '12px', borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.04)',
                    color: '#f8fafc', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>
                  ← Back
                </button>
              )}
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={step === 1 ? () => setStep(2) : submit}
                disabled={step === 1 ? !canNext1 : !canNext2}
                style={{ flex: 2, padding: '12px', borderRadius: 12, border: 'none',
                  background: (step === 1 ? canNext1 : canNext2)
                    ? `linear-gradient(135deg, ${GREEN}, ${TEAL})`
                    : 'rgba(255,255,255,0.06)',
                  color: '#fff', fontWeight: 800, fontSize: 14,
                  cursor: (step === 1 ? canNext1 : canNext2) ? 'pointer' : 'not-allowed',
                  fontFamily: 'inherit' }}>
                {step === 1 ? 'Next →' : '🎉 Register Now'}
              </motion.button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

function RecyclerCard({ recycler, onContact, onPickup }) {
  const maxPrice = recycler.types.length > 0
    ? Math.max(...recycler.types.map(t => recycler.prices[t] || 0))
    : 0;
  const topType = recycler.types.find(t => recycler.prices[t] === maxPrice) || recycler.types[0];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: `0 20px 60px rgba(0,0,0,0.4)` }}
      style={{ background: CARD, borderRadius: 20,
        border: `1px solid ${recycler.color}22`,
        backdropFilter: 'blur(20px)', overflow: 'hidden',
        transition: 'box-shadow 0.3s ease', display: 'flex', flexDirection: 'column' }}>

      {/* Color bar */}
      <div style={{ height: 3, background: `linear-gradient(90deg, ${recycler.color}, ${recycler.color}44)` }} />

      <div style={{ padding: '20px 20px 16px' }}>
        {/* Header row */}
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 12 }}>
          <Avatar r={recycler} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.2, marginBottom: 4,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {recycler.name}
            </div>
            <div style={{ fontSize: 11, color: MUTED, marginBottom: 5 }}>📍 {recycler.area}</div>
            <StarRating rating={recycler.rating} />
            <div style={{ fontSize: 10, color: MUTED, marginTop: 1 }}>{recycler.reviews} reviews</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4,
              padding: '3px 9px', borderRadius: 8,
              background: recycler.available ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.1)',
              border: `1px solid ${recycler.available ? GREEN : RED}33` }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%',
                background: recycler.available ? GREEN : RED }} />
              <span style={{ fontSize: 10, fontWeight: 700,
                color: recycler.available ? GREEN : RED }}>
                {recycler.available ? 'Available' : 'Busy'}
              </span>
            </div>
            {maxPrice > 0 && (
              <div style={{ fontSize: 12, fontWeight: 800, color: GREEN }}>
                Up to ₹{maxPrice}/kg
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6,
          margin: '0 0 12px', display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {recycler.desc}
        </p>

        {/* Waste type tags */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
          {recycler.types.map(t => {
            const wt = WASTE_TYPES.find(w => w.id === t);
            return (
              <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 4,
                padding: '3px 9px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                background: `${wt?.color || MUTED}14`,
                border: `1px solid ${wt?.color || MUTED}33`,
                color: wt?.color || '#fff' }}>
                {wt?.icon} {t}
              </span>
            );
          })}
        </div>

        {/* Price grid */}
        {recycler.types.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(recycler.types.length, 3)}, 1fr)`,
            gap: 6, marginBottom: 14, padding: '10px 12px',
            background: 'rgba(255,255,255,0.02)', borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.04)' }}>
            {recycler.types.slice(0, 3).map(t => (
              <div key={t} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 9, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{t}</div>
                <div style={{ fontWeight: 800, fontSize: 14, color: GREEN }}>₹{recycler.prices[t] || '–'}</div>
                <div style={{ fontSize: 9, color: MUTED }}>/kg</div>
              </div>
            ))}
          </div>
        )}

        {recycler.pickupFee > 0 && (
          <div style={{ fontSize: 11, color: AMBER, marginBottom: 10 }}>
            ⚡ Pickup fee: ₹{recycler.pickupFee}
          </div>
        )}
        {recycler.pickupFee === 0 && (
          <div style={{ fontSize: 11, color: GREEN, marginBottom: 10 }}>
            ✅ Free doorstep pickup
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div style={{ padding: '0 16px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 'auto' }}>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
          onClick={() => onContact(recycler)}
          style={{ padding: '10px', borderRadius: 10, border: `1.5px solid rgba(6,182,212,0.35)`,
            background: 'rgba(6,182,212,0.07)', color: CYAN, fontWeight: 700, fontSize: 12,
            cursor: 'pointer', fontFamily: 'inherit', display: 'flex',
            alignItems: 'center', justifyContent: 'center', gap: 5 }}>
          📞 Contact
        </motion.button>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
          onClick={() => onPickup(recycler)}
          disabled={!recycler.available}
          style={{ padding: '10px', borderRadius: 10, border: 'none',
            background: recycler.available
              ? `linear-gradient(135deg, ${GREEN}, ${TEAL})`
              : 'rgba(255,255,255,0.06)',
            color: '#fff', fontWeight: 700, fontSize: 12,
            cursor: recycler.available ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit', display: 'flex',
            alignItems: 'center', justifyContent: 'center', gap: 5,
            opacity: recycler.available ? 1 : 0.5 }}>
          🚛 Pickup
        </motion.button>
      </div>
    </motion.div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function RecyclePickup() {
  const [recyclers, setRecyclers] = useState(SEED_RECYCLERS);
  const [filterType, setFilterType] = useState('All');
  const [sortBy, setSortBy] = useState('rating');  // 'rating'|'price'|'name'
  const [search, setSearch] = useState('');
  const [contactModal, setContactModal] = useState(null);    // { recycler, pickup: bool }
  const [showRegister, setShowRegister] = useState(false);

  // Filter & sort
  const filtered = recyclers
    .filter(r => {
      const matchType = filterType === 'All' || r.types.includes(filterType);
      const matchSearch = !search || r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.area.toLowerCase().includes(search.toLowerCase());
      return matchType && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'price') {
        const aMax = Math.max(...a.types.map(t => a.prices[t] || 0));
        const bMax = Math.max(...b.types.map(t => b.prices[t] || 0));
        return bMax - aMax;
      }
      return a.name.localeCompare(b.name);
    });

  return (
    <div style={{ minHeight: 'calc(100vh - 68px)',
      background: `radial-gradient(ellipse at 20% 10%, rgba(16,185,129,0.07) 0%, ${NAVY} 50%, #0a1628 100%)`,
      fontFamily: "'Inter',sans-serif", color: '#f8fafc',
      padding: '20px 24px 40px', position: 'relative', overflow: 'hidden' }}>

      {/* BG glows */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-10%', right: '5%', width: '50vw', height: '50vw',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)',
          filter: 'blur(60px)' }} />
        <div style={{ position: 'absolute', bottom: '-10%', left: '5%', width: '40vw', height: '40vw',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.04) 0%, transparent 70%)',
          filter: 'blur(50px)' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1300, margin: '0 auto' }}>

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 10,
              background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: 24, padding: '5px 18px' }}>
              <span style={{ fontSize: 16 }}>♻️</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, letterSpacing: '2px', textTransform: 'uppercase' }}>
                Recycle Pickup Marketplace
              </span>
            </div>
            <h1 style={{ margin: '0 0 6px', fontSize: 'clamp(22px,3.5vw,40px)', fontWeight: 900, lineHeight: 1.1 }}>
              Find <span style={{ color: GREEN }}>Scrap Collectors</span> Near You
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: MUTED, maxWidth: 480 }}>
              Connect with verified recyclers, compare prices, and schedule doorstep pickup — all in one place.
            </p>
          </div>
          <motion.button whileHover={{ scale: 1.04, boxShadow: `0 0 32px ${GREEN}55` }}
            whileTap={{ scale: 0.96 }} onClick={() => setShowRegister(true)}
            style={{ padding: '13px 24px', borderRadius: 14, border: 'none',
              background: `linear-gradient(135deg, ${GREEN}, ${TEAL})`,
              color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer',
              fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 8,
              boxShadow: `0 0 20px ${GREEN}33` }}>
            + Register as Recycler
          </motion.button>
        </motion.div>

        {/* ── Stats strip ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
          {[
            { icon: '👷', label: 'Registered Recyclers', value: recyclers.length, color: GREEN },
            { icon: '✅', label: 'Available Now', value: recyclers.filter(r => r.available).length, color: TEAL },
            { icon: '📦', label: 'Waste Types', value: WASTE_TYPES.length, color: CYAN },
            { icon: '🚛', label: 'Free Pickup', value: recyclers.filter(r => r.pickupFee === 0).length, color: AMBER },
          ].map(s => (
            <div key={s.label} style={{ background: CARD, border: `1px solid ${s.color}22`,
              borderRadius: 14, padding: '14px 16px', backdropFilter: 'blur(16px)',
              display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10,
                background: `${s.color}15`, border: `1px solid ${s.color}33`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: 8, color: MUTED, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }}>{s.label}</div>
                <div style={{ fontWeight: 800, fontSize: 22, color: s.color, lineHeight: 1.1 }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search & Filter bar ── */}
        <div style={{ background: CARD, border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 18, padding: '16px 20px', backdropFilter: 'blur(16px)', marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Search */}
            <div style={{ flex: '1 1 220px', position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                fontSize: 16 }}>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by name or area..."
                style={{ width: '100%', padding: '10px 14px 10px 38px', borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)',
                  color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit',
                  boxSizing: 'border-box' }} />
            </div>

            {/* Sort */}
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              style={{ padding: '10px 14px', borderRadius: 10, flex: '0 0 auto',
                border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(8,15,36,0.9)',
                color: '#f8fafc', fontSize: 13, outline: 'none', fontFamily: 'inherit', cursor: 'pointer' }}>
              <option value="rating">⭐ Best Rated</option>
              <option value="price">💰 Highest Price</option>
              <option value="name">🔤 Name A–Z</option>
            </select>

            <span style={{ fontSize: 12, color: MUTED }}>{filtered.length} recyclers found</span>
          </div>

          {/* Waste type filter pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
            {['All', ...WASTE_TYPES.map(w => w.id)].map(t => {
              const wt = WASTE_TYPES.find(w => w.id === t);
              const active = filterType === t;
              return (
                <motion.button key={t} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setFilterType(t)}
                  style={{ display: 'flex', alignItems: 'center', gap: 5,
                    padding: '6px 14px', borderRadius: 20, border: 'none', fontFamily: 'inherit',
                    background: active
                      ? `linear-gradient(135deg, ${wt?.color || GREEN}, ${wt?.color || GREEN}88)`
                      : 'rgba(255,255,255,0.05)',
                    color: active ? '#fff' : MUTED, fontSize: 12, fontWeight: active ? 700 : 500,
                    cursor: 'pointer', boxShadow: active ? `0 0 12px ${wt?.color || GREEN}44` : 'none' }}>
                  {wt?.icon || '🗂️'} {t}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* ── Recycler cards grid ── */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', background: CARD,
            borderRadius: 20, border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>♻️</div>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>No recyclers found</div>
            <div style={{ fontSize: 13, color: MUTED }}>Try changing your search or filter</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 18 }}>
            {filtered.map(r => (
              <RecyclerCard key={r.id} recycler={r}
                onContact={rec => setContactModal({ recycler: rec, pickup: false })}
                onPickup={rec => setContactModal({ recycler: rec, pickup: true })} />
            ))}
          </div>
        )}

        {/* ── Price comparison table ── */}
        <div style={{ marginTop: 32, background: CARD, borderRadius: 20,
          border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)',
          padding: '22px 24px' }}>
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4 }}>💰 Price Comparison</div>
          <div style={{ fontSize: 12, color: MUTED, marginBottom: 18 }}>Best buying rates across all registered recyclers</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '8px 12px', color: MUTED, fontWeight: 700,
                    fontSize: 10, textTransform: 'uppercase', letterSpacing: '1px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Waste Type</th>
                  {recyclers.slice(0, 4).map(r => (
                    <th key={r.id} style={{ textAlign: 'center', padding: '8px 10px', color: MUTED, fontWeight: 700,
                      fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.5px',
                      borderBottom: '1px solid rgba(255,255,255,0.06)', whiteSpace: 'nowrap' }}>
                      {r.name.split(' ')[0]}
                    </th>
                  ))}
                  <th style={{ textAlign: 'center', padding: '8px 10px', color: GREEN, fontWeight: 700,
                    fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.5px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Best Rate</th>
                </tr>
              </thead>
              <tbody>
                {WASTE_TYPES.map((wt, i) => {
                  const prices = recyclers.map(r => r.prices[wt.id] || 0);
                  const best = Math.max(...prices);
                  return (
                    <tr key={wt.id} style={{ background: i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent' }}>
                      <td style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 16 }}>{wt.icon}</span>
                        <span style={{ fontWeight: 600, color: '#f8fafc' }}>{wt.id}</span>
                      </td>
                      {recyclers.slice(0, 4).map(r => (
                        <td key={r.id} style={{ textAlign: 'center', padding: '10px 10px',
                          color: r.prices[wt.id] === best && best > 0 ? GREEN : r.prices[wt.id] ? '#f8fafc' : MUTED,
                          fontWeight: r.prices[wt.id] === best && best > 0 ? 800 : 400 }}>
                          {r.prices[wt.id] ? `₹${r.prices[wt.id]}` : '—'}
                        </td>
                      ))}
                      <td style={{ textAlign: 'center', padding: '10px 10px',
                        fontWeight: 800, color: GREEN, fontSize: 15 }}>
                        {best > 0 ? `₹${best}/kg` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Modals ── */}
      <AnimatePresence>
        {contactModal && (
          <ContactModal recycler={contactModal.recycler} pickup={contactModal.pickup}
            onClose={() => setContactModal(null)} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showRegister && (
          <RegisterModal
            onClose={() => setShowRegister(false)}
            onRegister={newRec => setRecyclers(r => [{ ...newRec }, ...r])} />
        )}
      </AnimatePresence>
    </div>
  );
}
