import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck, Navigation, Activity, Shield, AlertTriangle,
  Radio, MapPin, TrendingUp, Gauge, Wifi,
} from 'lucide-react';

// ─── THEME ────────────────────────────────────────────────────────────────────
const NAVY  = '#050d1e';
const NAVY2 = '#071426';
const CARD  = 'rgba(8,20,44,0.85)';
const BLUE  = '#2563eb';
const CYAN  = '#06b6d4';
const CYAN2 = '#22d3ee';
const GREEN = '#10b981';
const AMBER = '#f59e0b';
const RED   = '#ef4444';
const MUTED = 'rgba(255,255,255,0.35)';

// ─── STATIC DATA ──────────────────────────────────────────────────────────────
const BIN_DATA = [
  { id: 1, lat: 12.9716, lng: 77.5946, fill: 45,  type: 'Recyclable',    addr: 'M.G. Road'         },
  { id: 2, lat: 12.9780, lng: 77.5950, fill: 85,  type: 'Biodegradable', addr: 'Commercial Street' },
  { id: 3, lat: 12.9750, lng: 77.5900, fill: 92,  type: 'Hazardous',     addr: 'Cubbon Park'       },
  { id: 4, lat: 12.9800, lng: 77.5800, fill: 20,  type: 'Recyclable',    addr: 'Vidhana Soudha'    },
  { id: 5, lat: 12.9650, lng: 77.5900, fill: 88,  type: 'Biodegradable', addr: 'Richmond Circle'   },
  { id: 6, lat: 12.9600, lng: 77.5850, fill: 76,  type: 'Recyclable',    addr: 'Lalbagh West Gate' },
  { id: 7, lat: 12.9850, lng: 77.6000, fill: 95,  type: 'Hazardous',     addr: 'Ulsoor Lake'       },
];

const DEPOT_LATLNG = [12.9700, 77.5800];

const ROUTE_LATLNGS = [
  DEPOT_LATLNG,
  [12.9850, 77.6000],
  [12.9750, 77.5900],
  [12.9650, 77.5900],
  [12.9780, 77.5950],
  [12.9600, 77.5850],
  DEPOT_LATLNG,
];

// ─── ANIMATED RING ────────────────────────────────────────────────────────────
function Ring({ val, max = 100, size = 80, color = CYAN, label, unit = '%', sublabel }) {
  const r    = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const [pct, setPct] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setPct(val / max); obs.disconnect(); }
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [val, max]);

  const offset = circ - pct * circ;
  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={8} />
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={8}
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)', filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: size * 0.22, color, lineHeight: 1 }}>
            {Math.round(pct * max)}{unit}
          </span>
        </div>
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.55)', textAlign: 'center', lineHeight: 1.3 }}>
        {label}
        {sublabel && <div style={{ fontSize: 10, color: MUTED, marginTop: 2 }}>{sublabel}</div>}
      </div>
    </div>
  );
}

// ─── KPI CHIP ─────────────────────────────────────────────────────────────────
function KpiChip({ icon: Icon, label, value, sub, color = CYAN, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: 'easeOut' }}
      style={{
        padding: '14px 18px', borderRadius: 16, background: CARD,
        border: `1px solid ${color}22`, backdropFilter: 'blur(16px)',
        boxShadow: `0 4px 24px rgba(0,0,0,0.5)`,
        display: 'flex', alignItems: 'center', gap: 14,
      }}
    >
      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}15`, border: `1px solid ${color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 10, color: MUTED, textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 700 }}>{label}</div>
        <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 22, color, lineHeight: 1.1 }}>{value}</div>
        {sub && <div style={{ fontSize: 10, color: `${color}99`, marginTop: 2 }}>{sub}</div>}
      </div>
    </motion.div>
  );
}

// ─── TRUCK CARD ───────────────────────────────────────────────────────────────
function TruckCard({ truck, isSelected, onClick }) {
  const isActive = truck.status === 'Active';
  const color    = isActive ? CYAN : AMBER;
  const fuel     = Math.max(0, truck.fuel);
  const fuelCol  = fuel > 40 ? GREEN : fuel > 20 ? AMBER : RED;

  return (
    <motion.div onClick={onClick} whileHover={{ scale: 1.02, x: 4 }} whileTap={{ scale: 0.98 }}
      style={{
        padding: '16px 18px', borderRadius: 16, cursor: 'pointer',
        background: isSelected ? `linear-gradient(135deg, ${color}18, ${color}08)` : 'rgba(255,255,255,0.02)',
        border: `1px solid ${isSelected ? color + '55' : 'rgba(255,255,255,0.06)'}`,
        boxShadow: isSelected ? `0 0 20px ${color}22` : 'none',
        transition: 'all 0.25s ease',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', width: 32, height: 32 }}>
            <motion.div
              style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `1.5px solid ${color}`, opacity: isActive ? 0.4 : 0 }}
              animate={isActive ? { scale: [1, 1.8, 1], opacity: [0.4, 0, 0.4] } : {}}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `${color}22`, border: `1.5px solid ${color}55`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Truck size={14} color={color} />
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 14, color: '#f8fafc' }}>{truck.id}</div>
            <div style={{ fontSize: 10, color: MUTED }}>Driver: {truck.driver || 'Auto-Routed'}</div>
          </div>
        </div>
        <div style={{ padding: '3px 10px', borderRadius: 20, background: `${color}15`, border: `1px solid ${color}33`, fontSize: 10, fontWeight: 700, color, display: 'flex', alignItems: 'center', gap: 4 }}>
          {isActive && <motion.div style={{ width: 5, height: 5, borderRadius: '50%', background: color }} animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />}
          {truck.status}
        </div>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
        {[
          { label: 'Fuel',       val: `${fuel.toFixed(0)}%`,             color: fuelCol },
          { label: 'Efficiency', val: `${truck.efficiency}%`,            color: GREEN   },
          { label: 'Speed',      val: isActive ? `${truck.speed || 28} km/h` : '—', color: CYAN },
        ].map(m => (
          <div key={m.label} style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: 9, color: MUTED, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.8px' }}>{m.label}</div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 14, color: m.color }}>{m.val}</div>
          </div>
        ))}
      </div>

      {/* Fuel bar */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 9, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.8px' }}>Fuel Level</span>
          <span style={{ fontSize: 9, color: fuelCol, fontWeight: 700 }}>{fuel.toFixed(1)}%</span>
        </div>
        <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${fuel}%` }} transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ height: '100%', borderRadius: 2, background: `linear-gradient(90deg, ${fuelCol}88, ${fuelCol})`, boxShadow: `0 0 8px ${fuelCol}66` }} />
        </div>
      </div>

      {/* Collection progress */}
      {isActive && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 9, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.8px' }}>Collection Progress</span>
            <span style={{ fontSize: 9, color: CYAN, fontWeight: 700 }}>{truck.collected || 3}/{truck.totalStops || 6} stops</span>
          </div>
          <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${((truck.collected || 3) / (truck.totalStops || 6)) * 100}%` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
              style={{ height: '100%', borderRadius: 2, background: `linear-gradient(90deg, ${CYAN}88, ${CYAN2})`, boxShadow: `0 0 8px ${CYAN}66` }} />
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ─── REAL LEAFLET MAP ─────────────────────────────────────────────────────────
function FleetMap({ trucks, selectedTruck, onSelectTruck }) {
  const mapRef  = useRef(null);
  const mapObj  = useRef(null);
  const truckMk = useRef({});

  // Init map
  useEffect(() => {
    if (mapObj.current || !mapRef.current) return;
    const L = window.L;
    if (!L) return;

    const map = L.map(mapRef.current, {
      center: [12.968, 77.592],
      zoom: 14,
      zoomControl: false,
      attributionControl: true,
    });

    // CartoDB Dark Matter — real Bangalore streets, dark themed
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors © <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);
    mapObj.current = map;

    // ── Depot ───────────────────────────────────────────────────────────────
    const depotIcon = L.divIcon({
      className: '',
      iconSize: [48, 48], iconAnchor: [24, 24],
      html: `<div style="width:48px;height:48px;border-radius:50%;background:rgba(37,99,235,0.18);border:2.5px solid #2563eb;box-shadow:0 0 20px #2563eb66;display:flex;align-items:center;justify-content:center;font-size:22px;">🏭</div>`,
    });
    L.marker(DEPOT_LATLNG, { icon: depotIcon })
      .bindPopup(`<div style="font-family:'Space Grotesk',sans-serif;padding:4px 2px;">
        <div style="font-weight:800;font-size:14px;margin-bottom:4px;">🏭 Truck Depot</div>
        <div style="font-size:12px;color:#475569;">Garbage Truck Yard · Bangalore</div>
        <div style="font-size:11px;color:#2563eb;margin-top:6px;font-weight:700;">Route starting point</div>
      </div>`)
      .addTo(map);

    // ── Collection route ─────────────────────────────────────────────────────
    // Soft glow underneath
    L.polyline(ROUTE_LATLNGS, { color: '#22d3ee', weight: 10, opacity: 0.08 }).addTo(map);
    // Main solid line
    L.polyline(ROUTE_LATLNGS, { color: '#06b6d4', weight: 3,  opacity: 0.9  }).addTo(map);
    // Dashed animated overlay
    L.polyline(ROUTE_LATLNGS, { color: '#22d3ee', weight: 2,  opacity: 0.65, dashArray: '10 8' }).addTo(map);

    // Numbered route stop badges (cyan circles)
    ROUTE_LATLNGS.slice(1, -1).forEach((ll, i) => {
      L.marker(ll, {
        icon: L.divIcon({
          className: '',
          iconSize: [22, 22], iconAnchor: [11, 11],
          html: `<div style="width:22px;height:22px;border-radius:50%;background:#06b6d4;color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;font-family:'Space Grotesk',sans-serif;box-shadow:0 0 8px #06b6d488;border:1.5px solid rgba(255,255,255,0.35);">${i + 1}</div>`,
        }),
        zIndexOffset: -5,
      }).addTo(map);
    });

    // ── Bin markers ──────────────────────────────────────────────────────────
    BIN_DATA.forEach(bin => {
      const col   = bin.fill >= 90 ? '#ef4444' : bin.fill >= 80 ? '#f59e0b' : bin.fill >= 60 ? '#06b6d4' : '#10b981';
      const emoji = bin.fill >= 90 ? '🔴' : bin.fill >= 80 ? '🟡' : '🟢';
      const pulse = bin.fill >= 80
        ? `<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:42px;height:42px;border-radius:50%;border:2px solid ${col};opacity:0.4;animation:mpulse 1.8s ease-out infinite;"></div>`
        : '';

      const binIcon = L.divIcon({
        className: '',
        iconSize: [32, 32], iconAnchor: [16, 28],
        html: `
          <div style="position:relative;width:32px;height:44px;">
            ${pulse}
            <div style="position:absolute;top:0;left:0;right:0;bottom:12px;border-radius:8px;background:${col}22;border:2px solid ${col};box-shadow:0 0 12px ${col}66;display:flex;align-items:center;justify-content:center;font-size:14px;">🗑️</div>
            <div style="position:absolute;bottom:0;left:50%;transform:translateX(-50%);background:rgba(4,12,28,0.95);border:1px solid ${col}88;border-radius:5px;padding:1px 5px;white-space:nowrap;font-family:'Space Grotesk',sans-serif;font-size:9px;font-weight:800;color:${col};">${bin.fill}%</div>
          </div>`,
      });

      L.marker([bin.lat, bin.lng], { icon: binIcon })
        .bindPopup(`
          <div style="font-family:'Space Grotesk',sans-serif;min-width:170px;">
            <div style="font-weight:800;font-size:14px;margin-bottom:6px;">${emoji} Bin #${bin.id}</div>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">📍 ${bin.addr}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:11px;color:#64748b;">Fill Level</span>
              <span style="font-weight:800;color:${col};font-size:14px;">${bin.fill}%</span>
            </div>
            <div style="height:8px;background:#e2e8f0;border-radius:4px;overflow:hidden;margin-bottom:8px;">
              <div style="height:100%;width:${bin.fill}%;background:${col};border-radius:4px;"></div>
            </div>
            <div>
              <span style="background:${col}22;color:${col};padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;">${bin.type}</span>
            </div>
          </div>`)
        .addTo(map);
    });

    // Pulse keyframe + popup styles
    const st = document.createElement('style');
    st.id = 'fmap-styles';
    st.textContent = `
      @keyframes mpulse {
        0%   { transform:translate(-50%,-50%) scale(1); opacity:0.5; }
        100% { transform:translate(-50%,-50%) scale(2.4); opacity:0; }
      }
      @keyframes mspin {
        from { transform:translate(-50%,-50%) rotate(0deg); }
        to   { transform:translate(-50%,-50%) rotate(360deg); }
      }
      .leaflet-popup-content-wrapper {
        background:#fff !important; border-radius:14px !important;
        box-shadow:0 8px 36px rgba(0,0,0,0.16) !important;
        border:1px solid #e2e8f0 !important; padding:0 !important;
      }
      .leaflet-popup-content { margin:14px 16px !important; }
      .leaflet-popup-tip { background:#fff !important; }
      .leaflet-popup-close-button { color:#64748b !important; font-size:18px !important; top:8px !important; right:10px !important; }
      .leaflet-control-attribution { font-size:9px !important; background:rgba(4,12,28,0.6) !important; color:#64748b !important; }
      .leaflet-control-attribution a { color:#06b6d4 !important; }
      .leaflet-control-zoom a {
        background:rgba(4,12,28,0.9) !important; border-color:rgba(6,182,212,0.3) !important;
        color:#06b6d4 !important; font-weight:800 !important;
      }
      .leaflet-control-zoom a:hover { background:rgba(6,182,212,0.15) !important; }
    `;
    document.head.appendChild(st);

    return () => {
      map.remove();
      mapObj.current = null;
      truckMk.current = {};
      const el = document.getElementById('fmap-styles');
      if (el) el.remove();
    };
  }, []);

  // Update truck markers when data changes
  useEffect(() => {
    const L   = window.L;
    const map = mapObj.current;
    if (!L || !map) return;

    trucks.forEach((truck, i) => {
      const isActive = truck.status === 'Active';
      const isSel    = selectedTruck?.id === truck.id;
      const col      = isActive ? '#06b6d4' : '#f59e0b';
      const lat      = truck.location?.lat ?? (12.970 + i * 0.006);
      const lng      = truck.location?.lng ?? (77.594 + i * 0.005);
      const fuel     = Math.max(0, truck.fuel ?? 0);
      const fuelCol  = fuel > 40 ? '#10b981' : fuel > 20 ? '#f59e0b' : '#ef4444';

      const html = `
        <div style="position:relative;width:42px;height:42px;">
          ${isActive ? `<div style="position:absolute;top:50%;left:50%;width:56px;height:56px;border-radius:50%;border:2px solid ${col};opacity:0.45;animation:mpulse 2s ease-out infinite;"></div>` : ''}
          ${isSel    ? `<div style="position:absolute;top:50%;left:50%;width:62px;height:62px;border-radius:50%;border:2.5px dashed ${col};opacity:0.8;animation:mspin 3s linear infinite;"></div>` : ''}
          <div style="width:42px;height:42px;border-radius:50%;background:${col}28;border:2.5px solid ${col};box-shadow:0 0 20px ${col}88;display:flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer;">🚛</div>
          <div style="position:absolute;top:-30px;left:50%;transform:translateX(-50%);background:rgba(4,12,28,0.96);border:1.5px solid ${col}99;border-radius:8px;padding:3px 8px;white-space:nowrap;font-family:'Space Grotesk',sans-serif;font-size:11px;font-weight:800;color:${col};box-shadow:0 2px 8px rgba(0,0,0,0.5);">${truck.id}</div>
        </div>`;

      const icon = L.divIcon({ className: '', iconSize: [42, 42], iconAnchor: [21, 21], html });

      const popup = `
        <div style="font-family:'Space Grotesk',sans-serif;min-width:190px;">
          <div style="font-weight:800;font-size:15px;margin-bottom:4px;">🚛 ${truck.id}</div>
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">👤 ${truck.driver || 'Auto-assigned'}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
            <div style="background:#f8fafc;padding:8px;border-radius:10px;text-align:center;">
              <div style="font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:2px;">Status</div>
              <div style="font-weight:800;font-size:12px;color:${isActive ? '#10b981' : '#f59e0b'};">${isActive ? '🟢 Active' : '🟡 Maintenance'}</div>
            </div>
            <div style="background:#f8fafc;padding:8px;border-radius:10px;text-align:center;">
              <div style="font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:2px;">Fuel</div>
              <div style="font-weight:800;font-size:13px;color:${fuelCol};">${fuel.toFixed(0)}%</div>
            </div>
            <div style="background:#f8fafc;padding:8px;border-radius:10px;text-align:center;">
              <div style="font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:2px;">Efficiency</div>
              <div style="font-weight:800;font-size:13px;color:#10b981;">${truck.efficiency}%</div>
            </div>
            <div style="background:#f8fafc;padding:8px;border-radius:10px;text-align:center;">
              <div style="font-size:9px;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:2px;">Speed</div>
              <div style="font-weight:800;font-size:13px;color:#2563eb;">${isActive ? (truck.speed || 28) : 0} km/h</div>
            </div>
          </div>
          <div style="height:7px;background:#e2e8f0;border-radius:4px;overflow:hidden;margin-bottom:4px;">
            <div style="height:100%;width:${fuel}%;background:${fuelCol};border-radius:4px;"></div>
          </div>
          <div style="font-size:10px;color:#64748b;">Fuel: ${fuel.toFixed(1)}% remaining</div>
        </div>`;

      if (truckMk.current[truck.id]) {
        truckMk.current[truck.id].setLatLng([lat, lng]).setIcon(icon);
      } else {
        const mk = L.marker([lat, lng], { icon, zIndexOffset: 1000 })
          .bindPopup(popup)
          .on('click', () => onSelectTruck && onSelectTruck(truck))
          .addTo(map);
        truckMk.current[truck.id] = mk;
      }
    });
  }, [trucks, selectedTruck]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

      {/* ── Bin count badges top-left ─────────────────────────────────────── */}
      <div style={{ position: 'absolute', top: 52, left: 10, zIndex: 500, display: 'flex', gap: 7 }}>
        {[
          { emoji: '🔴', count: BIN_DATA.filter(b => b.fill >= 90).length, label: 'Critical', col: RED   },
          { emoji: '🟡', count: BIN_DATA.filter(b => b.fill >= 80 && b.fill < 90).length, label: 'Warning', col: AMBER },
          { emoji: '🟢', count: BIN_DATA.filter(b => b.fill <  80).length, label: 'Normal',  col: GREEN },
        ].map(s => (
          <div key={s.label} style={{
            background: 'rgba(4,12,28,0.88)', backdropFilter: 'blur(12px)',
            border: `1px solid ${s.col}44`, borderRadius: 10, padding: '6px 11px',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span style={{ fontSize: 13 }}>{s.emoji}</span>
            <div>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 14, color: s.col, lineHeight: 1 }}>{s.count}</div>
              <div style={{ fontSize: 9, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.7px', marginTop: 1 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Legend bottom-left ───────────────────────────────────────────── */}
      <div style={{
        position: 'absolute', bottom: 54, left: 10, zIndex: 500,
        background: 'rgba(4,12,28,0.88)', backdropFilter: 'blur(12px)',
        border: '1px solid rgba(6,182,212,0.18)', borderRadius: 12,
        padding: '11px 14px',
      }}>
        <div style={{ fontSize: 10, fontWeight: 800, color: CYAN, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 9 }}>Map Legend</div>
        {[
          { icon: '🚛',  col: CYAN,  label: 'Active Truck'       },
          { icon: '🚛',  col: AMBER, label: 'Maintenance Truck'   },
          { icon: '🏭',  col: BLUE,  label: 'Truck Depot'         },
          { icon: 'line',col: CYAN,  label: 'Collection Route'    },
          { icon: '①',   col: CYAN,  label: 'Route Stop Number'   },
          { icon: '🗑️',  col: RED,   label: 'Critical Bin (≥ 90%)'},
          { icon: '🗑️',  col: AMBER, label: 'Warning Bin (≥ 80%)' },
          { icon: '🗑️',  col: GREEN, label: 'Normal Bin (< 80%)'  },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 7 }}>
            {l.icon === 'line'
              ? <span style={{ display: 'inline-block', width: 18, height: 2.5, background: l.col, borderRadius: 2, boxShadow: `0 0 4px ${l.col}`, flexShrink: 0 }} />
              : <span style={{ fontSize: 13, lineHeight: 1, flexShrink: 0 }}>{l.icon}</span>
            }
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.62)', fontWeight: 500 }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────
export default function FleetCommandCenter({ trucks: rawTrucks = [], route = [] }) {
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [tab,           setTab          ] = useState('live');
  const [pingCount,     setPingCount    ] = useState(0);

  // Augment trucks with extra UI fields
  const trucks = rawTrucks.map((t, i) => ({
    ...t,
    driver:      ['Raj Kumar', 'Priya Sharma', 'Maintenance'][i] || 'Auto',
    speed:       t.status === 'Active' ? (20 + Math.round((t.efficiency || 0) / 4)) : 0,
    collected:   t.status === 'Active' ? [3, 4, 0][i] || 0 : 0,
    totalStops:  6,
    health:      t.status === 'Active' ? [94, 87, 0][i] || 0 : 0,
    odometer:    [12840, 9320, 7150][i] || 0,
    lastService: ['12 days ago', '5 days ago', 'In service'][i] || '—',
    tyreHealth:  [91, 78, 0][i] || 0,
    engineTemp:  t.status === 'Active' ? [82, 79, 0][i] : 0,
  }));

  const activeTrucks   = trucks.filter(t => t.status === 'Active');
  const avgEfficiency  = activeTrucks.length ? Math.round(activeTrucks.reduce((a, t) => a + t.efficiency, 0) / activeTrucks.length) : 0;
  const totalCollected = activeTrucks.reduce((a, t) => a + (t.collected || 0), 0);
  const totalStops     = activeTrucks.reduce((a, t) => a + (t.totalStops || 0), 0);
  const avgFuel        = activeTrucks.length ? Math.round(activeTrucks.reduce((a, t) => a + Math.max(0, t.fuel), 0) / activeTrucks.length) : 0;

  // Rotating AI insight ticker
  useEffect(() => {
    const id = setInterval(() => setPingCount(c => c + 1), 3500);
    return () => clearInterval(id);
  }, []);

  const fuelHistory = Array.from({ length: 20 }, (_, i) => Math.max(5, 85 - i * 1.5 + Math.sin(i) * 3));

  return (
    <div style={{
      minHeight: 'calc(100vh - 68px)',
      background: `radial-gradient(ellipse at 20% 10%, rgba(37,99,235,0.08) 0%, ${NAVY} 50%, ${NAVY2} 100%)`,
      fontFamily: "'Inter', -apple-system, sans-serif",
      color: '#f8fafc',
      padding: '16px 24px 24px',
      position: 'relative', overflow: 'hidden',
    }}>

      {/* Background glows */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-15%', left: '-10%', width: '50vw', height: '50vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.07) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: 0, right: '-5%', width: '40vw', height: '40vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)', filter: 'blur(50px)' }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1600, margin: '0 auto' }}>

        {/* ── HEADER ── */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 20, padding: '14px 20px', borderRadius: 16,
            background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.1)', backdropFilter: 'blur(20px)',
          }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg, rgba(37,99,235,0.4), rgba(6,182,212,0.3))', border: '1px solid rgba(6,182,212,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 20px rgba(6,182,212,0.3)' }}>
              <Navigation size={20} color={CYAN} />
            </div>
            <div>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 18, color: '#f8fafc' }}>Fleet Command Center</div>
              <div style={{ fontSize: 11, color: MUTED, marginTop: 1 }}>SmartWaste · Bangalore City Operations · All Zones Active</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {[{ label: 'GPS LOCK', ok: true }, { label: 'DISPATCH', ok: true }, { label: 'AI ROUTE', ok: true }].map(s => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <motion.div style={{ width: 6, height: 6, borderRadius: '50%', background: s.ok ? GREEN : RED }}
                  animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
                <span style={{ fontSize: 9, fontWeight: 700, color: s.ok ? GREEN : RED, letterSpacing: '1px' }}>{s.label}</span>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 20, background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.25)', fontSize: 11, fontWeight: 700, color: CYAN }}>
              <Wifi size={12} color={CYAN} /> Live · {trucks.length} Vehicles
            </div>
          </div>
        </motion.div>

        {/* ── KPI ROW ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 20 }}>
          <KpiChip icon={Truck}     label="Fleet Active"   value={`${activeTrucks.length}/${trucks.length}`}  sub={`${trucks.length - activeTrucks.length} in maintenance`} color={CYAN}                    delay={0}    />
          <KpiChip icon={Activity}  label="Avg Efficiency" value={`${avgEfficiency}%`}                        sub="Fleet average"                                            color={GREEN}                   delay={0.07} />
          <KpiChip icon={MapPin}    label="Stops Cleared"  value={`${totalCollected}/${totalStops}`}          sub="Today's route"                                            color={BLUE}                    delay={0.14} />
          <KpiChip icon={Gauge}     label="Avg Fuel"       value={`${avgFuel}%`}                              sub="Across active fleet"                                      color={avgFuel < 30 ? RED : AMBER} delay={0.21} />
          <KpiChip icon={TrendingUp} label="Route Saving"  value="18%"                                        sub="vs manual routing"                                        color="#a78bfa"                 delay={0.28} />
        </div>

        {/* ── MAP + SIDE PANEL ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 18, marginBottom: 18 }}>

          {/* MAP */}
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15, duration: 0.6 }}
            style={{
              borderRadius: 20, overflow: 'hidden',
              border: '1px solid rgba(6,182,212,0.15)',
              boxShadow: '0 8px 40px rgba(0,0,0,0.6)',
              position: 'relative', height: 530,
            }}>

            {/* Title bar */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 500, padding: '12px 16px', background: 'linear-gradient(180deg, rgba(4,12,28,0.95) 0%, transparent 100%)', pointerEvents: 'none' }}>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 15, color: '#f8fafc' }}>
                🏙️ Bangalore Live Fleet Map
              </div>
              <div style={{ fontSize: 10, color: `${CYAN}99`, marginTop: 2 }}>
                Real streets · {BIN_DATA.length} bins monitored · Click any marker for details
              </div>
            </div>

            <FleetMap
              trucks={trucks}
              selectedTruck={selectedTruck}
              onSelectTruck={t => setSelectedTruck(s => s?.id === t.id ? null : t)}
            />

            {/* AI ticker */}
            <motion.div key={pingCount} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              style={{
                position: 'absolute', bottom: 10, left: 10, right: 10, zIndex: 500,
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 14px', borderRadius: 12,
                background: 'rgba(4,12,28,0.92)', backdropFilter: 'blur(12px)',
                border: `1px solid ${CYAN}25`, pointerEvents: 'none',
              }}>
              <motion.div style={{ width: 7, height: 7, borderRadius: '50%', background: CYAN, flexShrink: 0 }}
                animate={{ scale: [1, 1.6, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
              <span style={{ fontSize: 11, color: CYAN, fontWeight: 600 }}>
                {[
                  '🤖 AI: Route optimized — saving 18% fuel vs manual dispatch',
                  '⚡ TRK-002 approaching Ulsoor Lake (Bin #7 at 95% full)',
                  '🛣️ Alternate route suggested — avoid Commercial Street congestion',
                  '✅ TRK-001 completed M.G. Road zone — 3 bins cleared',
                  '⚠️ TRK-003 maintenance alert — scheduled for 6:00 AM tomorrow',
                ][pingCount % 5]}
              </span>
            </motion.div>
          </motion.div>

          {/* SIDE PANEL */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 4, border: '1px solid rgba(255,255,255,0.06)' }}>
              {[{ id: 'live', label: '⚡ Live' }, { id: 'analytics', label: '📊 Analytics' }, { id: 'health', label: '🛡️ Health' }].map(t => (
                <button key={t.id} onClick={() => setTab(t.id)} style={{
                  flex: 1, padding: '8px 6px', borderRadius: 9, border: 'none',
                  background: tab === t.id ? `linear-gradient(135deg, rgba(37,99,235,0.25), rgba(6,182,212,0.15))` : 'transparent',
                  color: tab === t.id ? CYAN : MUTED,
                  fontSize: 11, fontWeight: 700, cursor: 'pointer',
                  transition: 'all 0.25s ease',
                }}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* LIVE tab */}
            {tab === 'live' && (
              <AnimatePresence mode="wait">
                <motion.div key="live" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', maxHeight: 430 }}>
                  {trucks.map(truck => (
                    <TruckCard key={truck.id} truck={truck}
                      isSelected={selectedTruck?.id === truck.id}
                      onClick={() => setSelectedTruck(s => s?.id === truck.id ? null : truck)} />
                  ))}
                  <div style={{ padding: '14px 16px', borderRadius: 14, background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.15)', flexShrink: 0 }}>
                    <div style={{ fontSize: 10, color: MUTED, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 10, fontWeight: 700 }}>Dispatch Overview</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      {[
                        { label: 'Bins Remaining', val: `${BIN_DATA.filter(b => b.fill >= 80).length - totalCollected}`, col: AMBER },
                        { label: 'Est. Completion', val: '14:35',   col: GREEN },
                        { label: 'Fuel Cost Today', val: '₹ 2,840', col: CYAN  },
                        { label: 'CO₂ Saved',       val: '12 kg',   col: GREEN },
                      ].map(s => (
                        <div key={s.label} style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.03)' }}>
                          <div style={{ fontSize: 9, color: MUTED, marginBottom: 2 }}>{s.label}</div>
                          <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 16, color: s.col }}>{s.val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}

            {/* ANALYTICS tab */}
            {tab === 'analytics' && (
              <AnimatePresence mode="wait">
                <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ padding: '18px', borderRadius: 16, background: CARD, border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
                    <div style={{ fontSize: 11, color: MUTED, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: 16 }}>Collection Metrics</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, justifyItems: 'center' }}>
                      <Ring val={totalCollected > 0 ? Math.round((totalCollected / totalStops) * 100) : 50} size={78} color={CYAN}  label="Stops Done"     unit="%" />
                      <Ring val={avgEfficiency}                                                               size={78} color={GREEN} label="Avg Efficiency" unit="%" />
                      <Ring val={avgFuel}                                                                     size={78} color={avgFuel < 30 ? RED : AMBER} label="Fleet Fuel" unit="%" />
                    </div>
                  </div>

                  <div style={{ padding: '16px 18px', borderRadius: 16, background: CARD, border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
                    <div style={{ fontSize: 11, color: MUTED, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: 12 }}>Fuel Trend · TRK-001</div>
                    <div style={{ height: 70, position: 'relative' }}>
                      <svg width="100%" height="70" viewBox="0 0 200 70" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={CYAN} stopOpacity="0.3" />
                            <stop offset="100%" stopColor={CYAN} stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={`M 0,70 ${fuelHistory.map((v, i) => `L ${i * 10.5},${70 - v * 0.78}`).join(' ')} L ${(fuelHistory.length-1)*10.5},70 Z`} fill="url(#fg)" />
                        <path d={fuelHistory.map((v, i) => `${i===0?'M':'L'} ${i*10.5},${70-v*0.78}`).join(' ')} stroke={CYAN} strokeWidth="2" fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 3px ${CYAN})` }} />
                        <circle cx={(fuelHistory.length-1)*10.5} cy={70-fuelHistory[fuelHistory.length-1]*0.78} r={3} fill={CYAN} />
                      </svg>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                      <span style={{ fontSize: 10, color: MUTED }}>20 min ago</span>
                      <span style={{ fontSize: 10, color: CYAN, fontWeight: 700 }}>Now: {Math.round(fuelHistory[fuelHistory.length-1])}%</span>
                    </div>
                  </div>

                  <div style={{ padding: '16px 18px', borderRadius: 16, background: CARD, border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
                    <div style={{ fontSize: 11, color: MUTED, textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: 12 }}>Driver Performance</div>
                    {trucks.map((t, i) => (
                      <div key={t.id} style={{ marginBottom: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{t.id} · {t.driver}</span>
                          <span style={{ fontSize: 11, color: t.status === 'Active' ? GREEN : AMBER, fontWeight: 700 }}>{t.efficiency}%</span>
                        </div>
                        <div style={{ height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                          <motion.div initial={{ width: 0 }} animate={{ width: `${t.efficiency}%` }} transition={{ duration: 1, delay: i * 0.15 }}
                            style={{ height: '100%', borderRadius: 3, background: `linear-gradient(90deg, ${t.status==='Active'?GREEN:AMBER}88, ${t.status==='Active'?GREEN:AMBER})` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            )}

            {/* HEALTH tab */}
            {tab === 'health' && (
              <AnimatePresence mode="wait">
                <motion.div key="health" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {trucks.map((t, ti) => (
                    <div key={t.id} style={{ padding: '16px 18px', borderRadius: 16, background: CARD, border: `1px solid ${t.status==='Active'?'rgba(6,182,212,0.12)':'rgba(245,158,11,0.15)'}`, backdropFilter: 'blur(16px)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Truck size={15} color={t.status==='Active'?CYAN:AMBER} />
                          <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 14, color: '#f8fafc' }}>{t.id}</span>
                        </div>
                        <span style={{ fontSize: 10, fontWeight: 700, color: t.health > 80 ? GREEN : t.health > 50 ? AMBER : RED }}>
                          Health {t.health}%
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        {[
                          { label: 'Odometer',    val: `${t.odometer.toLocaleString()} km`, icon: '🛣️'                                                                       },
                          { label: 'Last Service',val: t.lastService,                        icon: '🔧'                                                                       },
                          { label: 'Engine Temp', val: t.engineTemp > 0 ? `${t.engineTemp}°C` : 'OFF', icon: '🌡️', col: t.engineTemp > 90 ? RED : t.engineTemp > 0 ? GREEN : MUTED },
                          { label: 'Tyre Health', val: t.tyreHealth > 0 ? `${t.tyreHealth}%` : '—',  icon: '⚙️', col: t.tyreHealth > 70 ? GREEN : t.tyreHealth > 40 ? AMBER : RED },
                        ].map(m => (
                          <div key={m.label} style={{ padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.03)' }}>
                            <div style={{ fontSize: 9, color: MUTED, marginBottom: 3 }}>{m.icon} {m.label}</div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: m.col || 'rgba(255,255,255,0.75)' }}>{m.val}</div>
                          </div>
                        ))}
                      </div>
                      {t.status !== 'Active' && (
                        <motion.div animate={{ opacity: [1, 0.7, 1] }} transition={{ duration: 2, repeat: Infinity }}
                          style={{ marginTop: 10, padding: '8px 12px', borderRadius: 10, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', fontSize: 11, color: AMBER, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <AlertTriangle size={12} /> In scheduled maintenance · ETA: 6 AM tomorrow
                        </motion.div>
                      )}
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </motion.div>
        </div>

        {/* ── BOTTOM ROW ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>

          {/* Route Timeline */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.5 }}
            style={{ padding: '20px 22px', borderRadius: 18, background: CARD, border: '1px solid rgba(6,182,212,0.12)', backdropFilter: 'blur(20px)', boxShadow: '0 4px 30px rgba(0,0,0,0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Navigation size={16} color={CYAN} />
                <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 14, color: '#f8fafc' }}>Optimized Collection Route</span>
              </div>
              <div style={{ fontSize: 10, color: GREEN, fontWeight: 700, background: 'rgba(16,185,129,0.1)', padding: '3px 8px', borderRadius: 6, border: '1px solid rgba(16,185,129,0.2)' }}>✓ AI Optimized</div>
            </div>

            {/* Depot start */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', paddingBottom: 10 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(37,99,235,0.2)', border: '2px solid #2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>🏭</div>
                <div style={{ width: 1, height: 24, background: 'rgba(6,182,212,0.3)', marginTop: 2 }} />
              </div>
              <div style={{ paddingTop: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#f8fafc' }}>Depot Start</div>
                <div style={{ fontSize: 10, color: MUTED }}>Garbage Truck Yard · 06:00 AM</div>
              </div>
            </div>

            {/* Stops */}
            {[
              { id: 7, fill: 95, addr: 'Ulsoor Lake',       type: 'Hazardous',    done: false },
              { id: 3, fill: 92, addr: 'Cubbon Park',       type: 'Hazardous',    done: false },
              { id: 5, fill: 88, addr: 'Richmond Circle',   type: 'Biodegradable',done: true  },
              { id: 2, fill: 85, addr: 'Commercial Street', type: 'Biodegradable',done: true  },
              { id: 6, fill: 76, addr: 'Lalbagh West Gate', type: 'Recyclable',   done: true  },
            ].map((stop, i, arr) => {
              const col = stop.fill >= 90 ? RED : stop.fill >= 80 ? AMBER : GREEN;
              return (
                <div key={stop.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', paddingBottom: i < arr.length - 1 ? 10 : 0 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: stop.done ? `${GREEN}20` : `${col}15`, border: `2px solid ${stop.done ? GREEN : col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: stop.done ? GREEN : col }}>
                      {stop.done ? '✓' : i + 1}
                    </div>
                    {i < arr.length - 1 && <div style={{ width: 1, height: 24, background: 'rgba(6,182,212,0.2)', marginTop: 2 }} />}
                  </div>
                  <div style={{ paddingTop: 4, flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: stop.done ? 'rgba(255,255,255,0.4)' : '#f8fafc', textDecoration: stop.done ? 'line-through' : 'none' }}>
                        Bin #{stop.id} · {stop.addr}
                      </div>
                      <div style={{ fontSize: 10, color: MUTED }}>{stop.type}</div>
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: stop.done ? GREEN : col }}>{stop.fill}%</div>
                  </div>
                </div>
              );
            })}

            {/* Return */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', paddingTop: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(37,99,235,0.2)', border: '2px solid #2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>🏭</div>
              <div style={{ paddingTop: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>Return to Depot</div>
                <div style={{ fontSize: 10, color: MUTED }}>Est. 14:35 PM</div>
              </div>
            </div>
          </motion.div>

          {/* Alerts + Health */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.42, duration: 0.5 }}
            style={{ padding: '20px 22px', borderRadius: 18, background: CARD, border: '1px solid rgba(37,99,235,0.12)', backdropFilter: 'blur(20px)', boxShadow: '0 4px 30px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Health rings */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Shield size={16} color={BLUE} />
                <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 14, color: '#f8fafc' }}>Fleet Health Monitor</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, justifyItems: 'center' }}>
                {trucks.map(t => (
                  <Ring key={t.id} val={t.health} size={78} color={t.health > 80 ? GREEN : t.health > 50 ? AMBER : RED} label={t.id} unit="%" sublabel={t.status} />
                ))}
              </div>
            </div>

            {/* Alerts */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <Radio size={13} color={RED} />
                <span style={{ fontSize: 11, fontWeight: 700, color: RED, textTransform: 'uppercase', letterSpacing: '1px' }}>Live Alerts</span>
                <motion.div style={{ width: 6, height: 6, borderRadius: '50%', background: RED }} animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }} />
              </div>
              {[
                { msg: 'TRK-002 approaching Ulsoor Lake — Bin #7 at 95%', sev: 'high', t: 'Just now' },
                { msg: 'Hazardous gas elevated — Cubbon Park bin #3',     sev: 'high', t: '4m ago'   },
                { msg: 'TRK-001 cleared M.G. Road zone successfully',     sev: 'ok',   t: '9m ago'   },
                { msg: 'TRK-003 maintenance window starts 6 AM',          sev: 'warn', t: '22m ago'  },
              ].map((alert, i) => {
                const col = alert.sev === 'high' ? RED : alert.sev === 'warn' ? AMBER : GREEN;
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.08 }}
                    style={{ padding: '9px 12px', borderRadius: 10, borderLeft: `3px solid ${col}`, background: `${col}08`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', lineHeight: 1.4, flex: 1 }}>{alert.msg}</span>
                    <span style={{ fontSize: 9, color: MUTED, whiteSpace: 'nowrap', marginLeft: 8, marginTop: 1 }}>{alert.t}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
