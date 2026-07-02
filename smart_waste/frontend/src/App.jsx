import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Truck, Trash2, AlertTriangle, Route, Activity, Camera, MapPin, Recycle, Lightbulb, Leaf, MapPinned, Clock, ChevronRight, BarChart3, CloudRain, Sun, Cloud, Zap, Thermometer, TrendingUp, Calendar, MessageSquare, Send, Bot, User, LayoutDashboard, Shield, Users, Gauge, Navigation, FileDown, Copy, Check, Phone, MessageCircle, Globe, ClipboardList, Radio, Download, ExternalLink, CheckCircle2, XCircle, AlertCircle, Eye, EyeOff, Locate } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './index.css';
import SmartWasteHome from './SmartWasteHome';
import FleetCommandCenter from './FleetCommandCenter';
import SustainabilityHub from './SustainabilityHub';
import SmartCityOps from './SmartCityOps';
import AIPredictionLab from './AIPredictionLab';
import CitizenEngagement from './CitizenEngagement';
import EcoBotAI from './EcoBotAI';
import AIVisionScanner from './AIVisionScanner';
import DataIntelligence from './DataIntelligence';
import RecyclePickup from './RecyclePickup';


// Fix for default Leaflet icon in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// =============================================
// CIVIC ALERT TICKER
// =============================================
function AlertTicker({ alerts }) {
  if (!alerts || alerts.length === 0) return null;
  const items = [...alerts, ...alerts]; // duplicate for seamless loop
  return (
    <div className="alert-ticker-wrap">
      <div className="alert-ticker-label">
        <Radio size={13} />
        LIVE ALERTS
      </div>
      <div className="alert-ticker-track">
        <div className="alert-ticker-inner">
          {items.map((alert, i) => (
            <React.Fragment key={i}>
              <span className={`ticker-item ${alert.severity}`}>
                <span className="ticker-dot"></span>
                {alert.message} &mdash; {alert.time_ago}
              </span>
              <span className="ticker-divider">|</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

// =============================================
// DASHBOARD CONTENT (with Find Nearest Bin)
// =============================================
function DashboardContent({ bins, route }) {
  const mapRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const routeLayerRef = React.useRef(null);
  const markersRef = React.useRef([]);

  // Initialize and update the map
  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([12.9716, 77.5946], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);
      
      const depotPopup = L.popup({ className: 'bin-popup' }).setContent('<h4>Depot</h4><p>Start / End Location</p>');
      L.marker([12.9700, 77.5800]).bindPopup(depotPopup).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;

    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    bins.forEach(bin => {
      const popupContent = `
        <div class="bin-popup">
          <h4>Bin ${bin.id} (${bin.type})</h4>
          <p><strong>Fill Level:</strong> ${bin.fill_level}%</p>
          <p><strong>Moisture:</strong> ${bin.moisture}%</p>
          <p><strong>Gas:</strong> ${bin.gas} ppm</p>
          <p><strong>Address:</strong> ${bin.address}</p>
        </div>
      `;
      const marker = L.marker([bin.location.lat, bin.location.lng])
        .bindPopup(popupContent)
        .addTo(map);
      markersRef.current.push(marker);
    });

    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
    }
    
    if (route.length > 1) {
      const routePositions = route.map(point => [point.location.lat, point.location.lng]);
      routeLayerRef.current = L.polyline(routePositions, {
        color: '#10b981',
        weight: 4,
        opacity: 0.7,
        dashArray: '10, 10'
      }).addTo(map);
    }

  }, [bins, route]);

  const totalBins = bins.length;
  const fullBins = bins.filter(b => b.fill_level >= 80).length;
  const hazardousBins = bins.filter(b => b.type === "Hazardous").length;

  const [locating, setLocating] = useState(false);
  const [nearestBin, setNearestBin] = useState(null);
  const [geoMsg, setGeoMsg] = useState('');

  const findNearestBin = () => {
    if (!navigator.geolocation) { setGeoMsg('Geolocation not supported.'); return; }
    setLocating(true);
    setGeoMsg('Locating you...');
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude: uLat, longitude: uLng } = pos.coords;
      let nearest = null, minDist = Infinity;
      bins.forEach(b => {
        if (b.fill_level >= 90) return; // skip full bins
        const d = Math.sqrt((b.location.lat - uLat) ** 2 + (b.location.lng - uLng) ** 2);
        if (d < minDist) { minDist = d; nearest = b; }
      });
      setNearestBin(nearest);
      setGeoMsg(nearest ? `Nearest available bin: Bin #${nearest.id} at ${nearest.address} (${nearest.fill_level}% full)` : 'All nearby bins are full.');
      if (nearest && mapInstanceRef.current) {
        mapInstanceRef.current.flyTo([nearest.location.lat, nearest.location.lng], 16, { animate: true, duration: 1.2 });
        // Add user marker
        L.circleMarker([uLat, uLng], { radius: 10, fillColor: '#3b82f6', fillOpacity: 0.9, color: 'white', weight: 2 })
          .bindPopup('<div class="bin-popup"><h4>📍 Your Location</h4></div>').addTo(mapInstanceRef.current).openPopup();
      }
      setLocating(false);
    }, () => { setGeoMsg('Could not get your location.'); setLocating(false); });
  };

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="glass-card">
          <h2 style={{marginTop: 0}}>System Overview</h2>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-icon"><Trash2 /></div>
              <div className="metric-info">
                <h3>Total</h3>
                <p>{totalBins}</p>
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon" style={{color: 'var(--warning)', background: 'rgba(245, 158, 11, 0.2)'}}>
                <AlertTriangle />
              </div>
              <div className="metric-info">
                <h3>High Priority</h3>
                <p>{fullBins}</p>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon" style={{color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.2)'}}>
                <AlertTriangle />
              </div>
              <div className="metric-info">
                <h3>Hazardous</h3>
                <p>{hazardousBins}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Find Nearest Bin */}
        <div className="glass-card" style={{padding: '16px 20px'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom: geoMsg ? '12px' : 0}}>
            <h3 style={{margin:0,fontSize:'15px'}}>Find Nearest Bin</h3>
            <button className="find-bin-btn" onClick={findNearestBin} disabled={locating}>
              {locating ? <span className="geo-pulse"></span> : <Locate size={14} />}
              {locating ? 'Locating...' : 'Use My Location'}
            </button>
          </div>
          {geoMsg && (
            <div style={{fontSize:'13px',color: nearestBin ? 'var(--success)' : 'var(--warning)',padding:'8px 12px',background:'rgba(255,255,255,0.04)',borderRadius:'8px'}}>
              {geoMsg}
            </div>
          )}
        </div>

        <div className="glass-card">
          <h2 style={{marginTop: 0, marginBottom: '16px'}}>Live Alerts</h2>
          {fullBins > 0 || hazardousBins > 0 ? (
            bins.map(bin => {
              if (bin.fill_level >= 80) {
                return (
                  <div key={`alert-${bin.id}`} className="alert-box">
                    <AlertTriangle size={20} color="var(--danger)" />
                    <div>
                      <strong>Bin {bin.id} Alert:</strong> {bin.fill_level}% Full ({bin.type})
                    </div>
                  </div>
                );
              }
              return null;
            })
          ) : (
            <div style={{color: 'var(--success)', display: 'flex', gap: '8px', alignItems: 'center'}}>
              <Truck size={20} /> All operation normal.
            </div>
          )}
        </div>

        <div className="glass-card" style={{flex: 1}}>
          <h2 style={{marginTop: 0}}>Optimized Route Plan</h2>
          {route.length > 1 ? (
             route.map((stop, index) => (
                <div key={index} className="list-item">
                  <div className="list-item-header">
                     <span style={{fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px'}}>
                       <Route size={16} /> 
                       Stop {index}: {stop.address || `Bin ${stop.id}`}
                     </span>
                     {stop.id === "depot" ? (
                       <span className="badge info">Depot</span>
                     ) : (
                       <span className="badge danger">Pickup</span>
                     )}
                  </div>
                </div>
             ))
          ) : (
            <p style={{color: 'var(--text-muted)'}}>Waiting for actionable thresholds.</p>
          )}
        </div>
      </div>

      <div className="main-content">
        <div className="glass-card map-container">
           <div ref={mapRef} style={{ height: '100%', width: '100%', zIndex: 0 }}></div>
        </div>

        <div className="glass-card">
           <h2 style={{marginTop: 0, marginBottom: '24px'}}>Bin Status Details</h2>
           <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
              {bins.map(bin => {
                let badgeClass = "badge success";
                if(bin.type === "Hazardous" || bin.fill_level >= 80) badgeClass = "badge danger";
                else if (bin.type === "Biodegradable") badgeClass = "badge warning";
                
                let fillClass = bin.fill_level >= 80 ? 'var(--danger)' : (bin.fill_level > 50 ? 'var(--warning)' : 'var(--success)');

                return (
                  <div key={`detail-${bin.id}`} className="list-item" style={{display: 'block'}}>
                     <div className="list-item-header">
                        <span style={{fontWeight: 600}}>Bin #{bin.id} - {bin.address}</span>
                        <span className={badgeClass}>{bin.type}</span>
                     </div>
                     <div className="progress-bar-bg">
                        <div 
                          className="progress-bar-fill" 
                          style={{width: `${bin.fill_level}%`, backgroundColor: fillClass}}
                        ></div>
                     </div>
                     <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)'}}>
                       <span>Fill Level: {bin.fill_level}%</span>
                       <span>Moisture: {bin.moisture}%</span>
                       <span>Gas Level: {bin.gas}ppm</span>
                     </div>
                  </div>
                )
              })}
           </div>
        </div>
      </div>
    </div>
  );
}

function TruckTracking({ trucks, route }) {
  const mapRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const markersRef = React.useRef([]);
  const routeLayerRef = React.useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([12.9716, 77.5946], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;

    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    trucks.forEach(truck => {
      const popupContent = `
        <div class="bin-popup">
          <h4>${truck.id}</h4>
          <p><strong>Status:</strong> ${truck.status}</p>
          <p><strong>Fuel:</strong> ${truck.fuel.toFixed(1)}%</p>
          <p><strong>Efficiency:</strong> ${truck.efficiency}%</p>
        </div>
      `;
      // Create a custom icon for truck
      const truckIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: ${truck.status === 'Active' ? '#10b981' : '#f59e0b'}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      const marker = L.marker([truck.location.lat, truck.location.lng], {icon: truckIcon})
        .bindPopup(popupContent)
        .addTo(map);
      markersRef.current.push(marker);
    });

    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
    }
    
    if (route.length > 1) {
      const routePositions = route.map(point => [point.location.lat, point.location.lng]);
      routeLayerRef.current = L.polyline(routePositions, {
        color: '#3b82f6',
        weight: 4,
        opacity: 0.5,
      }).addTo(map);
    }

  }, [trucks, route]);

  const activeTrucks = trucks.filter(t => t.status === "Active").length;
  const avgEfficiency = trucks.length > 0 ? Math.round(trucks.reduce((acc, t) => acc + t.efficiency, 0) / trucks.length) : 0;

  return (
    <div className="dashboard-container">
      <div className="sidebar">
        <div className="glass-card">
          <h2 style={{marginTop: 0}}>Fleet Performance</h2>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-icon" style={{color: 'var(--success)', background: 'rgba(16, 185, 129, 0.2)'}}>
                <MapPin />
              </div>
              <div className="metric-info">
                <h3>Active Trucks</h3>
                <p>{activeTrucks} / {trucks.length}</p>
              </div>
            </div>
            
            <div className="metric-card">
              <div className="metric-icon" style={{color: '#3b82f6', background: 'rgba(59, 130, 246, 0.2)'}}>
                <Activity />
              </div>
              <div className="metric-info">
                <h3>Avg Efficiency</h3>
                <p>{avgEfficiency}%</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{flex: 1}}>
          <h2 style={{marginTop: 0}}>Live Fleet Status</h2>
          <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
            {trucks.map(truck => (
              <div key={truck.id} className="list-item" style={{display: 'block'}}>
                <div className="list-item-header">
                  <span style={{fontWeight: 600}}><Truck size={16} style={{marginRight: '8px', verticalAlign: 'text-bottom'}} /> {truck.id}</span>
                  <span className={truck.status === 'Active' ? 'badge success' : 'badge warning'}>{truck.status}</span>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{width: `${Math.max(0, truck.fuel)}%`, backgroundColor: truck.fuel > 20 ? 'var(--success)' : 'var(--danger)'}}></div>
                </div>
                <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)'}}>
                  <span>Fuel: {Math.max(0, truck.fuel).toFixed(1)}%</span>
                  <span>Efficiency: {truck.efficiency}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="glass-card map-container">
           <div ref={mapRef} style={{ height: '100%', width: '100%', zIndex: 0 }}></div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// CITIZEN COMPLAINT PORTAL
// =============================================
function CitizenComplaints() {
  const [form, setForm] = useState({ name:'', phone:'', category:'Overflowing Bin', description:'', location:'', severity:'Medium' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const mapRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const pinRef = React.useRef(null);

  useEffect(() => {
    axios.get('http://127.0.0.1:5000/api/complaints').then(r => setComplaints(r.data)).catch(() => {});
    axios.get('http://127.0.0.1:5000/api/complaints/categories').then(r => setCategories(r.data)).catch(() => {});
  }, [submitted]);

  // Map pin picker
  useEffect(() => {
    if (!mapRef.current) return;
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([12.9716, 77.5946], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(mapInstanceRef.current);
      mapInstanceRef.current.on('click', (e) => {
        const { lat, lng } = e.latlng;
        if (pinRef.current) mapInstanceRef.current.removeLayer(pinRef.current);
        pinRef.current = L.marker([lat, lng]).addTo(mapInstanceRef.current);
        setForm(f => ({ ...f, lat, lng, location: `${lat.toFixed(5)}, ${lng.toFixed(5)}` }));
      });
    }
    setTimeout(() => mapInstanceRef.current.invalidateSize(), 100);
  }, []);

  const handleSubmit = async () => {
    if (!form.description.trim()) return;
    setSubmitting(true);
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/complaints', form);
      setSubmitted(res.data);
      setForm({ name:'', phone:'', category:'Overflowing Bin', description:'', location:'', severity:'Medium' });
      if (pinRef.current && mapInstanceRef.current) { mapInstanceRef.current.removeLayer(pinRef.current); pinRef.current = null; }
    } catch(e) { console.error(e); }
    setSubmitting(false);
  };

  const statusIcon = { Submitted: <AlertCircle size={14} />, 'In Review': <Clock size={14} />, Resolved: <CheckCircle2 size={14} /> };
  const statusColor = { Submitted: '#f59e0b', 'In Review': '#3b82f6', Resolved: '#10b981' };

  return (
    <div className="complaint-container">
      {/* Header */}
      <div className="glass-card">
        <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'8px'}}>
          <ClipboardList size={32} color="#ef4444" />
          <div>
            <h2 style={{margin:0}}>Citizen Complaint Portal</h2>
            <p style={{color:'var(--text-muted)',margin:'4px 0 0',fontSize:'13px'}}>Report waste management issues directly to BBMP. Track your complaint status in real-time.</p>
          </div>
        </div>
        {/* Helpline strip */}
        <div className="helpline-box" style={{marginTop:'16px'}}>
          <div style={{fontSize:'12px',fontWeight:700,textTransform:'uppercase',letterSpacing:'0.5px',color:'#60a5fa',marginBottom:'4px'}}>📞 BBMP Helplines</div>
          <div style={{display:'flex',gap:'10px',flexWrap:'wrap'}}>
            <a href="tel:1533" className="helpline-item" style={{flex:1,minWidth:'140px'}}><Phone size={16} color="#10b981" /><div><div style={{fontWeight:700,fontSize:'15px'}}>1533</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>BBMP Helpline</div></div></a>
            <a href="tel:+918022660000" className="helpline-item" style={{flex:1,minWidth:'140px'}}><Phone size={16} color="#3b82f6" /><div><div style={{fontWeight:700,fontSize:'15px'}}>080-2266-0000</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>BBMP Marshal</div></div></a>
            <div className="helpline-item" style={{flex:1,minWidth:'140px',cursor:'default'}}><MessageCircle size={16} color="#8b5cf6" /><div><div style={{fontWeight:700,fontSize:'15px'}}>Sahaaya App</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>BBMP Mobile App</div></div></div>
          </div>
        </div>
      </div>

      {submitted && (
        <div className="complaint-success-banner">
          <CheckCircle2 size={28} color="#10b981" />
          <div>
            <div style={{fontWeight:700,fontSize:'16px',color:'#10b981'}}>Complaint Submitted Successfully!</div>
            <div style={{fontSize:'13px',color:'var(--text-muted)',marginTop:'4px'}}>{submitted.message}</div>
          </div>
          <div className="complaint-id-badge">#{submitted.complaint_id}</div>
        </div>
      )}

      <div className="complaint-layout">
        {/* Form */}
        <div className="glass-card">
          <h3 style={{marginTop:0,marginBottom:'20px',fontSize:'16px'}}>Submit a New Complaint</h3>
          <div className="complaint-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Your Name</label>
                <input className="form-input" placeholder="Anonymous" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone (optional)</label>
                <input className="form-input" placeholder="+91 98xxx xxxxx" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Severity</label>
              <div className="severity-btns">
                {['Low','Medium','High'].map(s => (
                  <button key={s} className={`severity-btn ${form.severity === s ? `selected-${s.toLowerCase()}` : ''}`} onClick={() => setForm(f=>({...f,severity:s}))}>
                    {s === 'Low' ? '🟢' : s === 'Medium' ? '🟡' : '🔴'} {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Describe the issue in detail..." value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
            </div>

            <div className="form-group">
              <label className="form-label">📍 Pin Location on Map (click to drop pin)</label>
              <div className="map-pin-picker" style={{position:'relative'}}>
                <div className="map-pin-hint">Click anywhere on map to drop a pin</div>
                <div ref={mapRef} style={{height:'100%',width:'100%'}}></div>
              </div>
              {form.location && <div style={{fontSize:'12px',color:'var(--success)',marginTop:'6px'}}>📍 Pinned: {form.location}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Area / Landmark (optional)</label>
              <input className="form-input" placeholder="e.g. Near MG Road Metro Station" value={form.location.includes(',') ? '' : form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))} />
            </div>

            <button className="submit-complaint-btn" onClick={handleSubmit} disabled={submitting || !form.description.trim()}>
              {submitting ? <span className="loading-spinner" style={{width:'20px',height:'20px',borderWidth:'2px'}}></span> : <Send size={18} />}
              {submitting ? 'Submitting...' : 'Submit Complaint to BBMP'}
            </button>
          </div>
        </div>

        {/* Live feed */}
        <div className="glass-card">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'16px'}}>
            <h3 style={{margin:0,fontSize:'16px'}}>Live Complaint Feed</h3>
            <span className="badge info">{complaints.length} Total</span>
          </div>
          <div className="complaint-feed">
            {complaints.length === 0 ? (
              <div className="empty-feed">
                <ClipboardList size={48} />
                <p>No complaints yet. Be the first to report an issue!</p>
              </div>
            ) : (
              complaints.map(c => (
                <div key={c.id} className={`complaint-card ${c.severity}`}>
                  <div className="complaint-card-header">
                    <div style={{fontWeight:700,fontSize:'14px'}}>{c.category}</div>
                    <div style={{display:'flex',gap:'6px',alignItems:'center'}}>
                      <span style={{color: statusColor[c.status] || '#94a3b8', display:'flex', gap:'4px', alignItems:'center', fontSize:'12px', fontWeight:600}}>
                        {statusIcon[c.status]} {c.status}
                      </span>
                      <span style={{fontFamily:'monospace',fontSize:'11px',color:'var(--text-muted)',background:'rgba(255,255,255,0.05)',padding:'2px 6px',borderRadius:'4px'}}>#{c.id}</span>
                    </div>
                  </div>
                  <p style={{margin:0,fontSize:'13px',color:'var(--text-muted)',lineHeight:1.5}}>{c.description}</p>
                  <div className="complaint-meta">
                    {c.name && <span>👤 {c.name}</span>}
                    {c.location && <span>📍 {c.location}</span>}
                    <span>🕐 {new Date(c.timestamp).toLocaleString('en-IN', {timeStyle:'short',dateStyle:'short'})}</span>
                    <span className={`badge ${c.severity === 'High' ? 'danger' : c.severity === 'Medium' ? 'warning' : 'success'}`}>{c.severity}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
// OPEN DATA PORTAL
// =============================================
function OpenDataPortal({ bins, complaints }) {
  const [copied, setCopied] = useState('');
  const BASE = 'http://127.0.0.1:5000';

  const copyUrl = (url, key) => {
    navigator.clipboard.writeText(url);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const datasets = [
    {
      key: 'bins',
      icon: <Trash2 size={26} />,
      color: '#3b82f6',
      bg: 'rgba(59,130,246,0.15)',
      title: 'Live Bin Status',
      desc: 'Real-time fill levels, waste types, moisture & gas sensor readings for all smart bins across the city.',
      endpoints: [
        { method:'GET', url:`${BASE}/api/bins`, desc:'All bins (live)' },
        { method:'GET', url:`${BASE}/api/export/bins?format=csv`, desc:'Download as CSV' },
        { method:'GET', url:`${BASE}/api/export/bins?format=json`, desc:'Download as JSON' },
      ]
    },
    {
      key: 'recycling',
      icon: <Recycle size={26} />,
      color: '#10b981',
      bg: 'rgba(16,185,129,0.15)',
      title: 'Recycling Centers',
      desc: 'Locations, operating hours, and accepted waste types for all registered recycling centers in Bangalore.',
      endpoints: [
        { method:'GET', url:`${BASE}/api/recycling/centers`, desc:'All centers (live)' },
        { method:'GET', url:`${BASE}/api/export/recycling-centers?format=csv`, desc:'Download as CSV' },
        { method:'GET', url:`${BASE}/api/export/recycling-centers?format=json`, desc:'Download as JSON' },
      ]
    },
    {
      key: 'analytics',
      icon: <BarChart3 size={26} />,
      color: '#8b5cf6',
      bg: 'rgba(139,92,246,0.15)',
      title: 'Waste Analytics (30 Days)',
      desc: 'Daily waste generation data with weather correlations, category breakdowns, and collection efficiency metrics.',
      endpoints: [
        { method:'GET', url:`${BASE}/api/analytics/forecast`, desc:'Full analytics + forecast' },
        { method:'GET', url:`${BASE}/api/export/analytics?format=csv`, desc:'Download as CSV' },
        { method:'GET', url:`${BASE}/api/export/analytics?format=json`, desc:'Download as JSON' },
      ]
    },
    {
      key: 'complaints',
      icon: <ClipboardList size={26} />,
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.15)',
      title: 'Citizen Complaints',
      desc: 'Aggregated complaint data for civic transparency — categories, locations, severity levels, and resolution status.',
      endpoints: [
        { method:'GET', url:`${BASE}/api/complaints`, desc:'All complaints (live)' },
        { method:'GET', url:`${BASE}/api/export/complaints?format=csv`, desc:'Download as CSV' },
        { method:'POST', url:`${BASE}/api/complaints`, desc:'Submit new complaint' },
      ]
    },
  ];

  const allApiRoutes = [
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

  return (
    <div className="opendata-container">
      {/* Header */}
      <div className="glass-card">
        <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'8px'}}>
          <Globe size={32} color="#10b981" />
          <div>
            <h2 style={{margin:0}}>Open Data Portal</h2>
            <p style={{color:'var(--text-muted)',margin:'4px 0 0',fontSize:'13px'}}>All SmartWaste data is freely available for researchers, developers, and civic organizations. Download or access via REST API.</p>
          </div>
        </div>
        {/* Stats ribbon */}
        <div className="stats-ribbon" style={{marginTop:'16px'}}>
          <div className="stats-ribbon-item"><div className="stats-ribbon-value">{bins.length}</div><div className="stats-ribbon-label">Live Bins</div></div>
          <div className="stats-ribbon-item"><div className="stats-ribbon-value">5</div><div className="stats-ribbon-label">Recycling Centers</div></div>
          <div className="stats-ribbon-item"><div className="stats-ribbon-value">{complaints.length}</div><div className="stats-ribbon-label">Complaints</div></div>
          <div className="stats-ribbon-item"><div className="stats-ribbon-value">13</div><div className="stats-ribbon-label">API Endpoints</div></div>
        </div>
      </div>

      {/* Dataset Cards */}
      <div className="opendata-grid">
        {datasets.map(ds => (
          <div key={ds.key} className="glass-card dataset-card">
            <div className="dataset-icon-row">
              <div className="dataset-icon" style={{background: ds.bg, color: ds.color}}>{ds.icon}</div>
              <div>
                <p className="dataset-title">{ds.title}</p>
                <p className="dataset-desc">{ds.desc}</p>
              </div>
            </div>
            <div className="download-btn-group">
              <a href={`${BASE}/api/export/${ds.key === 'bins' ? 'bins' : ds.key === 'recycling' ? 'recycling-centers' : ds.key === 'analytics' ? 'analytics' : 'complaints'}?format=csv`} target="_blank" rel="noreferrer" className="dl-btn primary-dl">
                <Download size={14} /> Download CSV
              </a>
              <a href={`${BASE}/api/export/${ds.key === 'bins' ? 'bins' : ds.key === 'recycling' ? 'recycling-centers' : ds.key === 'analytics' ? 'analytics' : 'complaints'}?format=json`} target="_blank" rel="noreferrer" className="dl-btn">
                <FileDown size={14} /> JSON
              </a>
              <a href={ds.endpoints[0].url} target="_blank" rel="noreferrer" className="dl-btn">
                <ExternalLink size={14} /> Live API
              </a>
            </div>
            {/* Endpoints */}
            <div style={{display:'flex',flexDirection:'column',gap:'6px'}}>
              {ds.endpoints.map((ep,i) => (
                <div key={i} className="endpoint-box">
                  <span className={`method-badge ${ep.method}`}>{ep.method}</span>
                  <span className="endpoint-url">{ep.url}</span>
                  <button className="copy-btn" onClick={() => copyUrl(ep.url, ep.url)} title="Copy URL">
                    {copied === ep.url ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Full API Reference */}
      <div className="glass-card">
        <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'16px'}}>
          <ExternalLink size={20} color="#8b5cf6" />
          <h3 style={{margin:0}}>Full REST API Reference</h3>
          <span style={{fontSize:'12px',color:'var(--text-muted)',marginLeft:'auto'}}>Base URL: <code style={{color:'#10b981',fontFamily:'monospace'}}>http://localhost:5000</code></span>
        </div>
        <div className="forecast-table-wrapper">
          <table className="api-table">
            <thead>
              <tr><th>Method</th><th>Endpoint</th><th>Description</th><th>Action</th></tr>
            </thead>
            <tbody>
              {allApiRoutes.map((r,i) => (
                <tr key={i}>
                  <td><span className={`method-badge ${r.method}`}>{r.method}</span></td>
                  <td><code style={{fontFamily:'monospace',fontSize:'12px',color:'#94a3b8'}}>{r.url}</code></td>
                  <td style={{color:'var(--text-muted)'}}>{r.desc}</td>
                  <td>
                    <button className="copy-btn" onClick={() => copyUrl(`http://127.0.0.1:5000${r.url}`, r.url)} style={{padding:'6px 10px',borderRadius:'6px',border:'1px solid rgba(255,255,255,0.08)',display:'flex',alignItems:'center',gap:'5px',fontSize:'12px'}}>
                      {copied === r.url ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                      {copied === r.url ? 'Copied!' : 'Copy'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SmartRecycling() {
  const [selectedType, setSelectedType] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(false);
  const mapRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const markersRef = React.useRef([]);

  const wasteTypes = [
    { id: 'plastic', label: 'Plastic', icon: '🧴', color: '#3b82f6' },
    { id: 'glass', label: 'Glass', icon: '🫙', color: '#8b5cf6' },
    { id: 'paper', label: 'Paper', icon: '📄', color: '#f59e0b' },
    { id: 'cardboard', label: 'Cardboard', icon: '📦', color: '#d97706' },
    { id: 'metal', label: 'Metal', icon: '🥫', color: '#6b7280' },
    { id: 'trash', label: 'General Trash', icon: '🗑️', color: '#ef4444' },
  ];

  const fetchRecommendation = async (type) => {
    setSelectedType(type);
    setLoading(true);
    try {
      const res = await axios.get(`http://127.0.0.1:5000/api/recycling/recommend?type=${type}`);
      setRecommendation(res.data);
      setCenters(res.data.nearby_centers || []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // Map for recycling centers
  useEffect(() => {
    if (!mapRef.current || centers.length === 0) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([12.9500, 77.6100], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;

    // Fix: Leaflet needs a resize signal when container was hidden during init
    setTimeout(() => map.invalidateSize(), 100);

    markersRef.current.forEach(m => map.removeLayer(m));
    markersRef.current = [];

    centers.forEach(center => {
      const popupContent = `
        <div class="bin-popup">
          <h4>${center.name}</h4>
          <p><strong>Address:</strong> ${center.address}</p>
          <p><strong>Hours:</strong> ${center.hours}</p>
          <p><strong>Accepts:</strong> ${center.accepts.join(', ')}</p>
        </div>
      `;
      const centerIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background: linear-gradient(135deg, #10b981, #3b82f6); width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 12px rgba(16,185,129,0.6);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      });
      const marker = L.marker([center.location.lat, center.location.lng], { icon: centerIcon })
        .bindPopup(popupContent)
        .addTo(map);
      markersRef.current.push(marker);
    });

    if (centers.length > 0) {
      const bounds = L.latLngBounds(centers.map(c => [c.location.lat, c.location.lng]));
      setTimeout(() => {
        map.invalidateSize();
        map.fitBounds(bounds, { padding: [50, 50] });
      }, 200);
    }
  }, [centers]);

  return (
    <div className="recycling-container">
      {/* Header */}
      <div className="glass-card">
        <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px'}}>
          <Recycle size={32} color="#10b981" />
          <h2 style={{margin: 0}}>Smart Recycling Recommendations</h2>
        </div>
        <p style={{color: 'var(--text-muted)', margin: 0}}>Select a waste type to get personalized recycling tips, creative reuse ideas, and find nearby recycling centers.</p>
      </div>

      {/* Waste Type Selector */}
      <div className="waste-type-grid">
        {wasteTypes.map(type => (
          <button
            key={type.id}
            className={`waste-type-btn ${selectedType === type.id ? 'selected' : ''}`}
            onClick={() => fetchRecommendation(type.id)}
            style={selectedType === type.id ? {'--btn-glow': type.color, borderColor: type.color} : {}}
          >
            <span className="waste-type-emoji">{type.icon}</span>
            <span className="waste-type-label">{type.label}</span>
            <ChevronRight size={16} className="waste-type-arrow" />
          </button>
        ))}
      </div>

      {/* Recommendation Results */}
      {loading && (
        <div className="glass-card" style={{textAlign: 'center', padding: '40px'}}>
          <div className="loading-spinner"></div>
          <p style={{color: 'var(--text-muted)', marginTop: '16px'}}>Fetching recommendations...</p>
        </div>
      )}

      {recommendation && !loading && (
        <div className="recommendation-grid">
          {/* Recycling Tips */}
          <div className="glass-card recommendation-card">
            <div className="recommendation-header">
              <div className="recommendation-icon" style={{background: 'rgba(16, 185, 129, 0.15)', color: '#10b981'}}>
                <Recycle size={24} />
              </div>
              <h3>Recycling Tips</h3>
            </div>
            <ul className="recommendation-list">
              {recommendation.tips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>

          {/* Reuse Ideas */}
          <div className="glass-card recommendation-card">
            <div className="recommendation-header">
              <div className="recommendation-icon" style={{background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b'}}>
                <Lightbulb size={24} />
              </div>
              <h3>Creative Reuse Ideas</h3>
            </div>
            <ul className="recommendation-list">
              {recommendation.reuse_ideas.map((idea, i) => (
                <li key={i}>{idea}</li>
              ))}
            </ul>
          </div>

          {/* Environmental Impact */}
          <div className="glass-card recommendation-card" style={{gridColumn: '1 / -1'}}>
            <div className="recommendation-header">
              <div className="recommendation-icon" style={{background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e'}}>
                <Leaf size={24} />
              </div>
              <h3>Environmental Impact</h3>
            </div>
            <p className="impact-text">{recommendation.environmental_impact}</p>
          </div>

          {/* Nearby Centers Map */}
          <div className="glass-card" style={{gridColumn: '1 / -1'}}>
            <div className="recommendation-header" style={{marginBottom: '16px'}}>
              <div className="recommendation-icon" style={{background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6'}}>
                <MapPinned size={24} />
              </div>
              <h3>Nearest Recycling Centers</h3>
            </div>
            <div ref={mapRef} style={{height: '350px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)'}}></div>
            <div className="centers-list">
              {centers.map((center, i) => (
                <div key={i} className="center-item">
                  <div style={{flex: 1}}>
                    <div style={{fontWeight: 600, marginBottom: '4px'}}>{center.name}</div>
                    <div style={{fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px'}}>
                      <MapPin size={13} /> {center.address}
                    </div>
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '13px'}}>
                    <Clock size={13} /> {center.hours}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!recommendation && !loading && (
        <div className="glass-card" style={{textAlign: 'center', padding: '60px 40px'}}>
          <Recycle size={64} color="rgba(16, 185, 129, 0.3)" style={{marginBottom: '16px'}} />
          <h3 style={{color: 'var(--text-muted)', fontWeight: 500}}>Select a waste type above to get started</h3>
          <p style={{color: 'var(--text-muted)', opacity: 0.6, maxWidth: '400px', margin: '8px auto 0'}}>Our AI-powered system will provide personalized recycling recommendations and locate the nearest recycling centers in Bangalore.</p>
        </div>
      )}
    </div>
  );
}

const weatherIcons = {
  "Sunny": <Sun size={16} color="#f59e0b" />,
  "Cloudy": <Cloud size={16} color="#94a3b8" />,
  "Rainy": <CloudRain size={16} color="#3b82f6" />,
  "Stormy": <Zap size={16} color="#ef4444" />,
  "Hot": <Thermometer size={16} color="#f97316" />,
};

function PredictiveAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:5000/api/analytics/forecast');
        setData(res.data);
      } catch(e) { console.error(e); }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="analytics-container">
        <div className="glass-card" style={{textAlign: 'center', padding: '60px'}}>
          <div className="loading-spinner"></div>
          <p style={{color: 'var(--text-muted)', marginTop: '16px'}}>Loading analytics data...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // Prepare chart data: historical + forecast merged
  const chartData = [
    ...data.historical.map(d => ({
      date: d.date.slice(5), // MM-DD
      day: d.day,
      actual: d.total_waste,
      recyclable: d.recyclable,
      biodegradable: d.biodegradable,
      weather: d.weather,
    })),
    ...data.forecast.map(d => ({
      date: d.date.slice(5),
      day: d.day,
      predicted: d.predicted_waste,
      weather: d.weather_forecast,
    }))
  ];

  const categoryData = data.historical.slice(-14).map(d => ({
    date: d.date.slice(5),
    Recyclable: d.recyclable,
    Biodegradable: d.biodegradable,
    Hazardous: d.hazardous,
    General: d.general,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{background: 'rgba(15,23,42,0.95)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '13px'}}>
          <p style={{margin: '0 0 6px', fontWeight: 600, color: '#f8fafc'}}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{margin: '2px 0', color: p.color}}>{p.name}: {p.value} tons</p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="analytics-container">
      {/* Header */}
      <div className="glass-card">
        <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px'}}>
          <BarChart3 size={32} color="#8b5cf6" />
          <h2 style={{margin: 0}}>Predictive Waste Analytics</h2>
        </div>
        <p style={{color: 'var(--text-muted)', margin: 0}}>AI-powered waste generation forecasting with weather-based predictions and collection schedule optimization.</p>
      </div>

      {/* Summary Metrics */}
      <div className="analytics-metrics">
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6'}}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="analytics-metric-label">30-Day Total</div>
            <div className="analytics-metric-value">{data.summary.total_30_days} tons</div>
          </div>
        </div>
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6'}}>
            <Calendar size={24} />
          </div>
          <div>
            <div className="analytics-metric-label">Daily Average</div>
            <div className="analytics-metric-value">{data.summary.avg_daily} tons</div>
          </div>
        </div>
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(16, 185, 129, 0.15)', color: '#10b981'}}>
            <Recycle size={24} />
          </div>
          <div>
            <div className="analytics-metric-label">Recycling Rate</div>
            <div className="analytics-metric-value">{data.summary.recycling_rate}%</div>
          </div>
        </div>
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444'}}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <div className="analytics-metric-label">Peak Day</div>
            <div className="analytics-metric-value">{data.summary.peak_waste} tons</div>
          </div>
        </div>
      </div>

      {/* Main Chart: Historical + Forecast */}
      <div className="glass-card">
        <h3 style={{marginTop: 0, marginBottom: '20px'}}>Waste Generation Trend & 7-Day Forecast</h3>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={chartData} margin={{top: 10, right: 20, left: 0, bottom: 0}}>
            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area type="monotone" dataKey="actual" name="Actual (tons)" stroke="#10b981" fill="url(#colorActual)" strokeWidth={2} />
            <Area type="monotone" dataKey="predicted" name="Forecast (tons)" stroke="#8b5cf6" fill="url(#colorPredicted)" strokeWidth={2} strokeDasharray="6 3" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="analytics-two-col">
        {/* Category Breakdown Chart */}
        <div className="glass-card">
          <h3 style={{marginTop: 0, marginBottom: '20px'}}>Waste by Category (Last 14 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData} margin={{top: 10, right: 20, left: 0, bottom: 0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="Recyclable" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Biodegradable" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Hazardous" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="General" fill="#6b7280" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Weather Impact */}
        <div className="glass-card">
          <h3 style={{marginTop: 0, marginBottom: '20px'}}>Weather Impact Analysis</h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
            {Object.entries(data.summary.weather_impact).map(([weather, avg]) => {
              const maxVal = Math.max(...Object.values(data.summary.weather_impact));
              const pct = (avg / maxVal) * 100;
              const colors = { Sunny: '#f59e0b', Cloudy: '#94a3b8', Rainy: '#3b82f6', Stormy: '#ef4444', Hot: '#f97316' };
              return (
                <div key={weather} className="weather-impact-row">
                  <div className="weather-impact-label">
                    {weatherIcons[weather]} {weather}
                  </div>
                  <div className="progress-bar-bg" style={{flex: 1, marginTop: 0}}>
                    <div className="progress-bar-fill" style={{width: `${pct}%`, backgroundColor: colors[weather] || '#8b5cf6'}}></div>
                  </div>
                  <span style={{minWidth: '65px', textAlign: 'right', fontSize: '14px', fontWeight: 600}}>{avg} t/day</span>
                </div>
              );
            })}
          </div>
          <div style={{marginTop: '24px', padding: '16px', background: 'rgba(139, 92, 246, 0.06)', borderRadius: '10px', borderLeft: '4px solid #8b5cf6'}}>
            <p style={{margin: 0, fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6}}>
              <strong style={{color: '#8b5cf6'}}>Insight:</strong> Rainy and stormy days see 15-35% less waste generation due to reduced outdoor activity, while hot days increase waste by ~12% from higher beverage consumption.
            </p>
          </div>
        </div>
      </div>

      {/* Forecast Table */}
      <div className="glass-card">
        <h3 style={{marginTop: 0, marginBottom: '20px'}}>7-Day Collection Schedule Forecast</h3>
        <div className="forecast-table-wrapper">
          <table className="forecast-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Day</th>
                <th>Weather</th>
                <th>Predicted Waste</th>
                <th>Confidence</th>
                <th>Trucks Needed</th>
                <th>Best Collection Time</th>
              </tr>
            </thead>
            <tbody>
              {data.forecast.map((f, i) => (
                <tr key={i}>
                  <td>{f.date}</td>
                  <td style={{fontWeight: 600}}>{f.day}</td>
                  <td><span style={{display: 'flex', alignItems: 'center', gap: '6px'}}>{weatherIcons[f.weather_forecast]} {f.weather_forecast}</span></td>
                  <td style={{fontWeight: 700, color: '#8b5cf6'}}>{f.predicted_waste} tons</td>
                  <td>
                    <span className={`badge ${f.confidence >= 85 ? 'success' : f.confidence >= 75 ? 'warning' : 'danger'}`}>
                      {f.confidence}%
                    </span>
                  </td>
                  <td style={{fontWeight: 600}}>{f.recommended_trucks}</td>
                  <td>{f.optimal_collection_time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EcoBot() {
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hello! 👋 I'm **EcoBot**, your Smart Waste Management assistant. Ask me anything about waste disposal, recycling, collection schedules, or eco-tips!" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = React.useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;

    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await axios.post('http://127.0.0.1:5000/api/chatbot', { message: msg });
      // Simulate a small typing delay
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'bot', text: res.data.response }]);
        setIsTyping(false);
      }, 600);
    } catch (err) {
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'bot', text: '❌ Sorry, I could not connect to the server. Please make sure the backend is running.' }]);
        setIsTyping(false);
      }, 400);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const quickActions = [
    "How to recycle plastic?",
    "Collection schedule",
    "Nearest recycling center",
    "Eco tips",
    "Report an issue",
    "What is SmartWaste?"
  ];

  // Simple markdown-style rendering
  const renderText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-layout">
        {/* Sidebar */}
        <div className="chatbot-sidebar glass-card">
          <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px'}}>
            <Bot size={28} color="#10b981" />
            <div>
              <h3 style={{margin: 0, fontSize: '18px'}}>EcoBot</h3>
              <span style={{fontSize: '12px', color: 'var(--success)'}}>● Online</span>
            </div>
          </div>
          <p style={{color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.6, marginBottom: '20px'}}>
            I can help you with waste disposal, recycling tips, collection schedules, and environmental questions.
          </p>
          <h4 style={{margin: '0 0 12px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)'}}>Quick Actions</h4>
          <div className="quick-actions">
            {quickActions.map((action, i) => (
              <button key={i} className="quick-action-btn" onClick={() => sendMessage(action)}>
                {action}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="chatbot-main glass-card">
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-message ${msg.role}`}>
                <div className="chat-avatar">
                  {msg.role === 'bot' ? <Bot size={18} /> : <User size={18} />}
                </div>
                <div className="chat-bubble" dangerouslySetInnerHTML={{ __html: renderText(msg.text) }} />
              </div>
            ))}
            {isTyping && (
              <div className="chat-message bot">
                <div className="chat-avatar"><Bot size={18} /></div>
                <div className="chat-bubble typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="chat-input-area">
            <input
              type="text"
              className="chat-input"
              placeholder="Ask EcoBot a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
            />
            <button className="chat-send-btn" onClick={() => sendMessage()} disabled={isTyping || !input.trim()}>
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MunicipalDashboard({ alertsFeed, setAlertsFeed }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [publicView, setPublicView] = useState(false);
  const mapRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const layersRef = React.useRef([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:5000/api/municipal/dashboard');
        setData(res.data);
        if (setAlertsFeed && res.data.alerts) setAlertsFeed(res.data.alerts);
      } catch(e) { console.error(e); }
      setLoading(false);
    };
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Heatmap visualization
  useEffect(() => {
    if (!mapRef.current || !data) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([12.9600, 77.5900], 12);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; CartoDB'
      }).addTo(mapInstanceRef.current);
    }

    const map = mapInstanceRef.current;
    setTimeout(() => map.invalidateSize(), 100);

    layersRef.current.forEach(l => map.removeLayer(l));
    layersRef.current = [];

    // Draw heatmap circles
    data.heatmap.forEach(pt => {
      const color = pt.intensity > 0.7 ? '#ef4444' : (pt.intensity > 0.4 ? '#f59e0b' : '#10b981');
      const circle = L.circleMarker([pt.lat, pt.lng], {
        radius: pt.intensity * 18 + 6,
        fillColor: color,
        fillOpacity: 0.35,
        stroke: false,
      }).addTo(map);
      layersRef.current.push(circle);
    });

    // Draw zone centers
    data.zones.forEach(zone => {
      const statusColor = zone.status === 'Critical' ? '#ef4444' : (zone.status === 'Warning' ? '#f59e0b' : '#10b981');
      const zoneMarker = L.circleMarker([zone.center.lat, zone.center.lng], {
        radius: 10,
        fillColor: statusColor,
        fillOpacity: 0.9,
        color: 'white',
        weight: 2,
      }).bindPopup(`<div class="bin-popup"><h4>${zone.name}</h4><p><strong>Status:</strong> ${zone.status}</p><p><strong>Bins:</strong> ${zone.active_bins}/${zone.total_bins}</p><p><strong>Avg Fill:</strong> ${zone.avg_fill_level}%</p></div>`)
      .addTo(map);
      layersRef.current.push(zoneMarker);
    });
  }, [data]);

  if (loading) {
    return (
      <div className="analytics-container">
        <div className="glass-card" style={{textAlign: 'center', padding: '60px'}}>
          <div className="loading-spinner"></div>
          <p style={{color: 'var(--text-muted)', marginTop: '16px'}}>Loading municipal data...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const kpis = data.kpis;
  const statusColors = { Critical: 'danger', Warning: 'warning', Normal: 'success' };

  return (
    <div className="analytics-container">
      {/* Header */}
      <div className="glass-card">
        <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap:'wrap'}}>
          <LayoutDashboard size={32} color="#f59e0b" />
          <div style={{flex:1}}>
            <h2 style={{margin: 0}}>Municipal Waste Dashboard</h2>
            <p style={{color: 'var(--text-muted)', margin: '4px 0 0', fontSize: '13px'}}>BBMP Centralized Monitoring System — Real-time city-wide waste management overview</p>
          </div>
          {/* Public / Internal toggle */}
          <div className="view-toggle-wrap">
            <button className={`view-toggle-btn ${!publicView ? 'active' : ''}`} onClick={() => setPublicView(false)}>
              <Eye size={14} /> Internal
            </button>
            <button className={`view-toggle-btn ${publicView ? 'active' : ''}`} onClick={() => setPublicView(true)}>
              <Globe size={14} /> Public View
            </button>
          </div>
        </div>
        {publicView && (
          <div style={{background:'rgba(16,185,129,0.08)',border:'1px solid rgba(16,185,129,0.2)',borderRadius:'10px',padding:'10px 16px',fontSize:'13px',color:'var(--text-muted)',marginTop:'12px'}}>
            🌍 <strong style={{color:'#10b981'}}>Public View:</strong> Showing citizen-friendly data only. Internal operational metrics are hidden.
          </div>
        )}
      </div>

      {/* City KPIs */}
      <div className="municipal-kpis">
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6'}}><Trash2 size={24} /></div>
          <div>
            <div className="analytics-metric-label">Total Bins</div>
            <div className="analytics-metric-value">{kpis.total_bins}</div>
            <div style={{fontSize: '11px', color: 'var(--success)'}}>{kpis.active_bins} active</div>
          </div>
        </div>
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(16, 185, 129, 0.15)', color: '#10b981'}}><TrendingUp size={24} /></div>
          <div>
            <div className="analytics-metric-label">Waste Today</div>
            <div className="analytics-metric-value">{kpis.waste_today} T</div>
            <div style={{fontSize: '11px', color: 'var(--text-muted)'}}>tons collected</div>
          </div>
        </div>
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6'}}><Gauge size={24} /></div>
          <div>
            <div className="analytics-metric-label">Efficiency</div>
            <div className="analytics-metric-value">{kpis.avg_efficiency}%</div>
            <div style={{fontSize: '11px', color: 'var(--text-muted)'}}>collection rate</div>
          </div>
        </div>
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b'}}><AlertTriangle size={24} /></div>
          <div>
            <div className="analytics-metric-label">Critical Zones</div>
            <div className="analytics-metric-value">{kpis.critical_zones_count}</div>
            <div style={{fontSize: '11px', color: kpis.critical_zones_count > 0 ? 'var(--danger)' : 'var(--success)'}}>{kpis.critical_zones_count > 0 ? 'needs attention' : 'all clear'}</div>
          </div>
        </div>
        <div className="glass-card analytics-metric-card">
          <div className="recommendation-icon" style={{background: 'rgba(34, 197, 94, 0.15)', color: '#22c55e'}}><Users size={24} /></div>
          <div>
            <div className="analytics-metric-label">Satisfaction</div>
            <div className="analytics-metric-value">{kpis.citizen_satisfaction}%</div>
            <div style={{fontSize: '11px', color: 'var(--text-muted)'}}>citizen rating</div>
          </div>
        </div>
      </div>

      {/* Map + Alerts */}
      <div className="municipal-grid">
        <div className="glass-card" style={{padding: 0, overflow: 'hidden'}}>
          <div style={{padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
            <h3 style={{margin: 0, fontSize: '16px'}}>City Waste Heatmap</h3>
            <div style={{display: 'flex', gap: '16px', marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)'}}>
              <span style={{display: 'flex', alignItems: 'center', gap: '4px'}}><span style={{width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block'}}></span> Low</span>
              <span style={{display: 'flex', alignItems: 'center', gap: '4px'}}><span style={{width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', display: 'inline-block'}}></span> Medium</span>
              <span style={{display: 'flex', alignItems: 'center', gap: '4px'}}><span style={{width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block'}}></span> High</span>
            </div>
          </div>
          <div ref={mapRef} style={{height: '400px', width: '100%'}}></div>
        </div>

        <div className="glass-card" style={{display: 'flex', flexDirection: 'column'}}>
          <h3 style={{margin: '0 0 16px', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px'}}>
            <Shield size={18} color="#ef4444" /> Live Alerts
          </h3>
          <div style={{flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px'}}>
            {data.alerts.map((alert, i) => (
              <div key={i} className={`municipal-alert ${alert.severity}`}>
                <div style={{flex: 1}}>
                  <div style={{fontSize: '13px', fontWeight: 500}}>{alert.message}</div>
                  <div style={{fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px'}}>{alert.time_ago}</div>
                </div>
                <span className={`badge ${alert.severity}`} style={{fontSize: '10px'}}>{alert.severity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Zone Analytics + Weekly Trend */}
      <div className="analytics-two-col">
        <div className="glass-card">
          <h3 style={{marginTop: 0, marginBottom: '16px'}}>Zone Performance</h3>
          <div className="forecast-table-wrapper">
            <table className="forecast-table">
              <thead>
                <tr>
                  <th>Zone</th>
                  <th>Bins</th>
                  <th>Avg Fill</th>
                  <th>Critical</th>
                  <th>Waste (T)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.zones.map(zone => (
                  <tr key={zone.id}>
                    <td><span style={{display: 'flex', alignItems: 'center', gap: '8px'}}><span style={{width: 10, height: 10, borderRadius: '50%', background: zone.color, display: 'inline-block'}}></span> {zone.name}</span></td>
                    <td>{zone.active_bins}/{zone.total_bins}</td>
                    <td>
                      <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                        <div className="progress-bar-bg" style={{width: '60px', marginTop: 0}}>
                          <div className="progress-bar-fill" style={{width: `${zone.avg_fill_level}%`, backgroundColor: zone.avg_fill_level > 75 ? 'var(--danger)' : zone.avg_fill_level > 55 ? 'var(--warning)' : 'var(--success)'}}></div>
                        </div>
                        <span style={{fontSize: '12px'}}>{zone.avg_fill_level}%</span>
                      </div>
                    </td>
                    <td style={{color: zone.critical_bins > 5 ? 'var(--danger)' : 'var(--text-muted)', fontWeight: 600}}>{zone.critical_bins}</td>
                    <td>{zone.waste_collected_today}</td>
                    <td><span className={`badge ${statusColors[zone.status]}`}>{zone.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-card">
          <h3 style={{marginTop: 0, marginBottom: '16px'}}>Weekly Collection Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.weekly_trend} margin={{top: 10, right: 10, left: 0, bottom: 0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', fontSize: '13px', color: '#f8fafc'}} />
              <Bar dataKey="waste" name="Collected (T)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="target" name="Target (T)" fill="rgba(255,255,255,0.1)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function LiveScanner() {
  return (
    <div className="scanner-container">
      <div className="glass-card">
        <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px'}}>
            <Camera size={32} color="#3b82f6" />
            <h2 style={{margin: 0}}>Real-Time AI Waste Classifier</h2>
        </div>
        <p style={{color: 'var(--text-muted)', marginBottom: '24px'}}>
          Connecting directly to your local hardware AI module. Make sure your USB camera is plugged in 
          and your trained neural-network model (`smart_waste_model.h5`) lies in the `backend/cv_module/` directory.
        </p>
        <img 
          src="http://127.0.0.1:5000/api/video_feed" 
          className="video-frame" 
          alt="Live Video Feed Stream"
          onError={(e) => {
            e.target.style.display = 'none';
            document.getElementById('stream-error').style.display = 'block';
          }}
        />
        <div id="stream-error" style={{display: 'none', textAlign: 'center', padding: '40px', background: 'rgba(255,0,0,0.1)', borderRadius: '12px', marginTop: '20px'}}>
             <AlertTriangle size={48} color="var(--danger)" style={{marginBottom: '16px'}} />
             <h3 style={{margin: 0, color: 'var(--danger)'}}>Live Stream Disconnected</h3>
             <p style={{color: 'var(--text-muted)'}}>Unable to load the MJPEG stream from the Flask endpoint. Ensure the Python backend is running the `video_feed` generator and your USB Camera port is accessible.</p>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [bins, setBins] = useState([]);
  const [route, setRoute] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showHome, setShowHome] = useState(true);
  
  const fetchAPI = async () => {
    try {
      const binRes = await axios.get('http://127.0.0.1:5000/api/bins');
      setBins(binRes.data);
      
      const routeRes = await axios.get('http://127.0.0.1:5000/api/route');
      setRoute(routeRes.data);

      try {
        const truckRes = await axios.get('http://127.0.0.1:5000/api/trucks');
        setTrucks(truckRes.data);
      } catch(e) {}

      try {
        const compRes = await axios.get('http://127.0.0.1:5000/api/complaints');
        setComplaints(compRes.data);
      } catch(e) {}
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAPI();
    const interval = setInterval(fetchAPI, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {showHome && (
        <SmartWasteHome onEnterDashboard={() => setShowHome(false)} />
      )}
      {!showHome && (
        <>
          {/* ═══ PREMIUM NAVBAR ═══ */}
          <nav style={{
            position:'sticky', top:0, zIndex:900,
            background:'linear-gradient(135deg, rgba(8,15,32,0.97) 0%, rgba(6,28,34,0.97) 100%)',
            backdropFilter:'blur(24px) saturate(180%)',
            borderBottom:'1px solid rgba(255,255,255,0.06)',
            boxShadow:'0 4px 32px rgba(0,0,0,0.5), 0 1px 0 rgba(16,185,129,0.08)',
            padding:'0 20px',
          }}>
            {/* Top row: Brand + Grouped nav */}
            <div style={{ display:'flex', alignItems:'center', height:64, gap:0, maxWidth:1800, margin:'0 auto' }}>

              {/* ── Brand ── */}
              <div onClick={() => setShowHome(true)} style={{ display:'flex', alignItems:'center', gap:12, cursor:'pointer', marginRight:32, flexShrink:0 }}>
                <div style={{
                  width:40, height:40, borderRadius:12,
                  background:'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(6,182,212,0.15))',
                  border:'1px solid rgba(16,185,129,0.3)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  boxShadow:'0 0 20px rgba(16,185,129,0.15)',
                }}>
                  <Truck size={22} color="#ffffff" strokeWidth={2} />
                </div>
                <div>
                  <div style={{ fontFamily:"'Space Grotesk','Inter',sans-serif", fontWeight:800, fontSize:17, color:'#ffffff', letterSpacing:'-0.3px', lineHeight:1.1 }}>SmartWaste</div>
                  <div style={{ fontSize:9, color:'rgba(16,185,129,0.7)', fontWeight:600, letterSpacing:'1.5px', textTransform:'uppercase' }}>City Platform</div>
                </div>
              </div>

              {/* ── Thin vertical divider ── */}
              <div style={{ width:1, height:28, background:'linear-gradient(180deg, transparent, rgba(255,255,255,0.12), transparent)', marginRight:24, flexShrink:0 }} />

              {/* ── Grouped Navigation ── */}
              <div style={{ display:'flex', alignItems:'center', gap:6, flex:1, overflowX:'auto', paddingRight:8 }}>

                {/* ▸ OPERATIONS HUB */}
                <div style={{ display:'flex', alignItems:'center', gap:2, padding:'4px 6px', borderRadius:14, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize:8, fontWeight:800, color:'rgba(255,255,255,0.25)', letterSpacing:'1.5px', textTransform:'uppercase', padding:'0 8px 0 6px', whiteSpace:'nowrap' }}>OPS</span>
                  {[
                    { id:'dashboard', icon:<Activity size={15} strokeWidth={1.8} />, label:'City Analytics' },
                    { id:'tracking',  icon:<MapPin size={15} strokeWidth={1.8} />,   label:'Fleet Command' },
                    { id:'municipal', icon:<LayoutDashboard size={15} strokeWidth={1.8} />, label:'City Ops' },
                  ].map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)}
                      style={{
                        display:'flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:10,
                        border: activeTab===t.id ? '1px solid rgba(16,185,129,0.35)' : '1px solid transparent',
                        background: activeTab===t.id ? 'linear-gradient(135deg, rgba(16,185,129,0.12), rgba(6,182,212,0.08))' : 'transparent',
                        color: activeTab===t.id ? '#a7f3d0' : 'rgba(255,255,255,0.5)',
                        fontSize:12, fontWeight: activeTab===t.id ? 700 : 500,
                        cursor:'pointer', transition:'all 0.25s ease', whiteSpace:'nowrap',
                        fontFamily:"'Inter',sans-serif",
                        boxShadow: activeTab===t.id ? '0 0 12px rgba(16,185,129,0.1)' : 'none',
                      }}>
                      {t.icon} {t.label}
                    </button>
                  ))}
                </div>

                {/* Dot separator */}
                <div style={{ width:3, height:3, borderRadius:'50%', background:'rgba(255,255,255,0.15)', flexShrink:0, margin:'0 4px' }} />

                {/* ▸ AGENT MATRIX (AI tools) */}
                <div style={{ display:'flex', alignItems:'center', gap:2, padding:'4px 6px', borderRadius:14, background:'linear-gradient(135deg, rgba(139,92,246,0.06), rgba(6,182,212,0.04))', border:'1px solid rgba(139,92,246,0.12)' }}>
                  <span style={{ fontSize:8, fontWeight:800, color:'rgba(139,92,246,0.5)', letterSpacing:'1.5px', textTransform:'uppercase', padding:'0 8px 0 6px', whiteSpace:'nowrap', display:'flex', alignItems:'center', gap:4 }}>
                    <span style={{ width:5, height:5, borderRadius:'50%', background:'#8b5cf6', boxShadow:'0 0 8px rgba(139,92,246,0.6)', display:'inline-block' }}></span>
                    AI
                  </span>
                  {[
                    { id:'analytics',  icon:<BarChart3 size={15} strokeWidth={1.8} />,      label:'Predictions' },
                    { id:'chatbot',    icon:<MessageSquare size={15} strokeWidth={1.8} />,   label:'EcoBot AI',   glow:true },
                    { id:'scanner',    icon:<Camera size={15} strokeWidth={1.8} />,           label:'AI Vision' },
                    { id:'recycling',  icon:<Recycle size={15} strokeWidth={1.8} />,          label:'Sustainability' },
                  ].map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)}
                      style={{
                        display:'flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:10,
                        border: activeTab===t.id ? '1px solid rgba(139,92,246,0.4)' : '1px solid transparent',
                        background: activeTab===t.id ? 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(6,182,212,0.08))' : 'transparent',
                        color: activeTab===t.id ? '#c4b5fd' : 'rgba(255,255,255,0.5)',
                        fontSize:12, fontWeight: activeTab===t.id ? 700 : 500,
                        cursor:'pointer', transition:'all 0.25s ease', whiteSpace:'nowrap',
                        fontFamily:"'Inter',sans-serif",
                        boxShadow: activeTab===t.id ? '0 0 14px rgba(139,92,246,0.12)' : 'none',
                      }}>
                      {t.icon}
                      <span>{t.label}</span>
                      {t.glow && (
                        <span style={{ width:5, height:5, borderRadius:'50%', background:'#10b981', boxShadow:'0 0 8px rgba(16,185,129,0.6)', display:'inline-block', marginLeft:2 }}></span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Dot separator */}
                <div style={{ width:3, height:3, borderRadius:'50%', background:'rgba(255,255,255,0.15)', flexShrink:0, margin:'0 4px' }} />

                {/* ▸ PUBLIC INSIGHTS */}
                <div style={{ display:'flex', alignItems:'center', gap:2, padding:'4px 6px', borderRadius:14, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize:8, fontWeight:800, color:'rgba(255,255,255,0.25)', letterSpacing:'1.5px', textTransform:'uppercase', padding:'0 8px 0 6px', whiteSpace:'nowrap' }}>PUBLIC</span>
                  {[
                    { id:'complaints',    icon:<ClipboardList size={15} strokeWidth={1.8} />, label:'Citizens',       badge:complaints.length },
                    { id:'opendata',      icon:<Globe size={15} strokeWidth={1.8} />,          label:'Open Data' },
                    { id:'recyclepickup', icon:<Recycle size={15} strokeWidth={1.8} />,        label:'♻️ Pickup' },
                  ].map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)}
                      style={{
                        display:'flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:10, position:'relative',
                        border: activeTab===t.id ? '1px solid rgba(37,99,235,0.4)' : '1px solid transparent',
                        background: activeTab===t.id ? 'linear-gradient(135deg, rgba(37,99,235,0.12), rgba(20,184,166,0.06))' : 'transparent',
                        color: activeTab===t.id ? '#93c5fd' : 'rgba(255,255,255,0.5)',
                        fontSize:12, fontWeight: activeTab===t.id ? 700 : 500,
                        cursor:'pointer', transition:'all 0.25s ease', whiteSpace:'nowrap',
                        fontFamily:"'Inter',sans-serif",
                        boxShadow: activeTab===t.id ? '0 0 12px rgba(37,99,235,0.1)' : 'none',
                      }}>
                      {t.icon} {t.label}
                      {t.badge > 0 && (
                        <span style={{ minWidth:16, height:16, borderRadius:8, background:'linear-gradient(135deg, #ef4444, #f97316)', color:'#fff', fontSize:9, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', padding:'0 4px', boxShadow:'0 0 8px rgba(239,68,68,0.4)' }}>{t.badge}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* ── Right: Status + Home ── */}
              <div style={{ display:'flex', alignItems:'center', gap:12, marginLeft:16, flexShrink:0 }}>
                {/* Live status */}
                <div style={{ display:'flex', alignItems:'center', gap:6, padding:'5px 14px', borderRadius:10, background:'rgba(16,185,129,0.06)', border:'1px solid rgba(16,185,129,0.15)' }}>
                  <div style={{ width:6, height:6, borderRadius:'50%', background:'#10b981', boxShadow:'0 0 8px rgba(16,185,129,0.6)', animation:'pulse-glow 2s ease-in-out infinite' }} />
                  <span style={{ fontSize:10, fontWeight:700, color:'rgba(16,185,129,0.8)', letterSpacing:'0.5px' }}>LIVE</span>
                </div>
                {/* Home button */}
                <button onClick={() => setShowHome(true)}
                  style={{ display:'flex', alignItems:'center', gap:5, padding:'7px 14px', borderRadius:10, border:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)', color:'rgba(255,255,255,0.4)', fontSize:11, fontWeight:600, cursor:'pointer', transition:'all 0.25s ease', fontFamily:"'Inter',sans-serif" }}>
                  ← Home
                </button>
              </div>
            </div>
          </nav>

          {/* Civic Alert Ticker */}
          <AlertTicker alerts={alerts} />

          {activeTab === 'dashboard' && <DashboardContent bins={bins} route={route} />}
          {activeTab === 'tracking' && <FleetCommandCenter trucks={trucks} route={route} />}
          {activeTab === 'recycling' && <SustainabilityHub />}
          {activeTab === 'municipal' && <SmartCityOps alertsFeed={alerts} setAlertsFeed={setAlerts} />}
          {activeTab === 'analytics' && <AIPredictionLab />}
          {activeTab === 'chatbot' && <EcoBotAI />}
          {activeTab === 'complaints' && <CitizenEngagement />}
          {activeTab === 'opendata' && <DataIntelligence bins={bins} complaints={complaints} />}
          {activeTab === 'scanner' && <AIVisionScanner />}
          {activeTab === 'recyclepickup' && <RecyclePickup />}

          {/* Antigravity Floating Bubbles */}
          <div className="bubbles-bg" aria-hidden="true">
            {Array.from({length: 15}).map((_, i) => (
              <span key={i} className="bubble" style={{
                '--size': `${12 + Math.random() * 45}px`,
                '--left': `${Math.random() * 100}%`,
                '--delay': `${Math.random() * 12}s`,
                '--duration': `${8 + Math.random() * 14}s`,
                '--color': i % 2 === 0
                  ? `rgba(16, 185, 129, ${0.15 + Math.random() * 0.25})`
                  : `rgba(59, 130, 246, ${0.15 + Math.random() * 0.25})`,
                '--sway': `${15 + Math.random() * 40}px`,
              }}></span>
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default App;
