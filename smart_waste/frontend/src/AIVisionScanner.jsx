import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { loadModel, classifyFrame } from './wasteClassifier.js';
import { WASTE_CATEGORIES } from './wasteData.js';

// ── Design tokens ─────────────────────────────────────────────────────────────
const NAVY  = '#050d1e';
const CARD  = 'rgba(8,18,42,0.95)';
const GREEN = '#10b981';
const CYAN  = '#06b6d4';
const RED   = '#ef4444';
const BLUE  = '#3b82f6';
const AMBER = '#f59e0b';
const MUTED = 'rgba(255,255,255,0.45)';

const BADGE = {
  green: { bg: 'rgba(16,185,129,0.15)', border: GREEN,  text: GREEN, label: '♻️ Recyclable' },
  red:   { bg: 'rgba(239,68,68,0.15)',  border: RED,    text: RED,   label: '🚯 Non-Recyclable' },
  blue:  { bg: 'rgba(59,130,246,0.15)', border: BLUE,   text: BLUE,  label: '⚡ E-Waste' },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function Chip({ type }) {
  const c = BADGE[type];
  return (
    <span style={{ background: c.bg, border: `1.5px solid ${c.border}`, color: c.text,
      borderRadius: 20, padding: '4px 16px', fontSize: 13, fontWeight: 700, display: 'inline-block' }}>
      {c.label}
    </span>
  );
}

function Bar({ pct, color }) {
  return (
    <div style={{ height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.7, ease: 'easeOut' }}
        style={{ height: '100%', borderRadius: 99, background: color }} />
    </div>
  );
}

const MOCK_CENTERS = [
  { name: 'GreenPath Recyclers', dist: '1.2 km', types: ['Plastic', 'Metal', 'Paper'] },
  { name: 'EcoCollect Hub',      dist: '2.7 km', types: ['Glass', 'Cardboard', 'E-Waste'] },
  { name: 'CleanCity Station',   dist: '4.0 km', types: ['All types'] },
];

// ─────────────────────────────────────────────────────────────────────────────
export default function AIVisionScanner() {
  const videoRef   = useRef(null);
  const canvasRef  = useRef(null);
  const streamRef  = useRef(null);

  const [camStatus,     setCamStatus]     = useState('idle');    // idle|requesting|active|denied|error
  const [modelStatus,   setModelStatus]   = useState('idle');    // idle|loading|ready|failed
  const [activeModelType, setActiveModelType] = useState('none'); // 'custom'|'mobilenet'|'none'
  const [analyzing,     setAnalyzing]     = useState(false);
  const [snapshot,      setSnapshot]      = useState(null);      // data-URL of captured frame
  const [result,        setResult]        = useState(null);
  const [rewardPoints,  setRewardPoints]  = useState(() => +localStorage.getItem('swRewards') || 0);
  const [history,       setHistory]       = useState([]);
  const [showDebug,     setShowDebug]     = useState(false);
  const [scanMode,      setScanMode]      = useState('camera'); // 'camera'|'upload'
  const [uploadedImage, setUploadedImage] = useState(null);     // { dataUrl, imgEl }


  useEffect(() => { localStorage.setItem('swRewards', rewardPoints); }, [rewardPoints]);

  // ── Camera ──────────────────────────────────────────────────────────────────
  const startCamera = async () => {
    setCamStatus('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCamStatus('active');
    } catch (err) {
      setCamStatus(err.name === 'NotAllowedError' ? 'denied' : 'error');
    }
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    if (videoRef.current)  { videoRef.current.srcObject = null; }
    setCamStatus('idle');
    setSnapshot(null);
    setResult(null);
  }, []);

  useEffect(() => {
    if (camStatus === 'active' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camStatus]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  // ── Load AI ─────────────────────────────────────────────────────────────────
  const loadAI = async () => {
    setModelStatus('loading');
    try {
      const mType = await loadModel(s => {
        if (s === 'custom_ready') { setActiveModelType('custom'); }
        else if (s === 'ready')   { setActiveModelType(prev => prev === 'custom' ? 'custom' : 'mobilenet'); }
      });
      setActiveModelType(mType);
      setModelStatus('ready');
    } catch { setModelStatus('failed'); }
  };


  // Auto-load model when camera becomes active
  useEffect(() => {
    if (camStatus === 'active' && modelStatus === 'idle') loadAI();
  }, [camStatus]);

  // ── Snap & Analyze ──────────────────────────────────────────────────────────
  const snapAndAnalyze = useCallback(async () => {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    // 1. Capture frame
    canvas.width  = video.videoWidth  || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // 2. Save snapshot preview
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setSnapshot(dataUrl);
    setResult(null);
    setAnalyzing(true);

    // 3. Run AI
    try {
      const res = await classifyFrame(canvas);
      setResult(res);
      if (res && !res.lowConfidence) {
        setRewardPoints(p => p + res.data.rewardPoints);
        setHistory(h => [{ ...res, ts: new Date().toLocaleTimeString() }, ...h].slice(0, 10));
      }
    } catch (e) {
      console.error('Classification error:', e);
    } finally {
      setAnalyzing(false);
    }
  }, []);

  const retake = () => {
    setSnapshot(null);
    setResult(null);
  };

  // ── Computed ─────────────────────────────────────────────────────────────────
  const cat  = result?.data;
  const conf = result?.confidence ?? 0;
  const confColor = conf >= 75 ? GREEN : conf >= 50 ? AMBER : RED;
  const ready = camStatus === 'active' && modelStatus === 'ready';

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: 'calc(100vh - 68px)',
      background: `radial-gradient(ellipse at 40% 0%, rgba(16,185,129,0.08) 0%, ${NAVY} 55%)`,
      fontFamily: "'Inter', sans-serif", color: '#f8fafc', padding: '24px 20px 48px' }}>

      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 12,
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: 24, padding: '5px 18px' }}>
            <motion.span animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 3, repeat: Infinity }}>🤖</motion.span>
            <span style={{ fontSize: 11, fontWeight: 700, color: GREEN, letterSpacing: '2px', textTransform: 'uppercase' }}>
              AI Garbage Classifier
            </span>
          </div>
          <h1 style={{ margin: '0 0 6px', fontSize: 'clamp(22px, 3.5vw, 40px)', fontWeight: 900 }}>
            Waste <span style={{ color: GREEN }}>Vision</span> Scanner
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: MUTED }}>
            Snap a photo of any waste → AI classifies it instantly
          </p>
        </motion.div>

        {/* ── Reward strip ── */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
          {[
            { icon: '🏆', label: 'Eco Points', value: rewardPoints, color: AMBER },
            { icon: '🌿', label: 'CO₂ Saved', value: `${history.reduce((a, h) => a + (h.data?.carbonSaved || 0), 0).toFixed(2)} kg`, color: GREEN },
            { icon: '📸', label: 'Items Scanned', value: history.length, color: CYAN },
          ].map(s => (
            <div key={s.label} style={{ background: CARD, border: `1px solid ${s.color}22`,
              borderRadius: 14, padding: '10px 20px', display: 'flex', alignItems: 'center',
              gap: 10, backdropFilter: 'blur(12px)' }}>
              <span style={{ fontSize: 22 }}>{s.icon}</span>
              <div>
                <div style={{ fontSize: 9, color: MUTED, textTransform: 'uppercase', letterSpacing: '1px' }}>{s.label}</div>
                <div style={{ fontWeight: 800, fontSize: 18, color: s.color }}>{s.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Mode switcher ── */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 4 }}>
            {[
              { id: 'camera', icon: '📷', label: 'Live Camera' },
              { id: 'upload', icon: '🖼️', label: 'Upload Image' },
            ].map(m => (
              <button key={m.id} onClick={() => { setScanMode(m.id); setResult(null); setUploadedImage(null); setSnapshot(null); }}
                style={{ padding: '9px 24px', borderRadius: 10, border: 'none', fontFamily: 'inherit',
                  background: scanMode === m.id
                    ? `linear-gradient(135deg, rgba(16,185,129,0.25), rgba(6,182,212,0.15))`
                    : 'transparent',
                  color: scanMode === m.id ? '#fff' : MUTED,
                  fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  boxShadow: scanMode === m.id ? `0 0 16px ${GREEN}22` : 'none',
                  transition: 'all 0.2s ease' }}>
                {m.icon} {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main grid ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: 20 }}>

          {/* ── Left: Camera / Upload ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* ════ UPLOAD MODE ════ */}
            {scanMode === 'upload' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Upload drop zone */}
                {!uploadedImage ? (
                  <label htmlFor="waste-upload" style={{ cursor: 'pointer', display: 'block' }}>
                    <div style={{ borderRadius: 20, border: `2px dashed rgba(16,185,129,0.4)`,
                      background: 'rgba(16,185,129,0.03)', aspectRatio: '4/3', minHeight: 260,
                      display: 'flex', flexDirection: 'column', alignItems: 'center',
                      justifyContent: 'center', gap: 14, padding: 24, textAlign: 'center',
                      transition: 'all 0.2s ease' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(16,185,129,0.8)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(16,185,129,0.4)'}>
                      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                        <span style={{ fontSize: 64 }}>🖼️</span>
                      </motion.div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>
                          Click or drop an image here
                        </div>
                        <div style={{ fontSize: 12, color: MUTED }}>
                          JPG, PNG, WEBP · Any garbage photo for AI analysis
                        </div>
                      </div>
                      <div style={{ padding: '8px 20px', borderRadius: 10,
                        background: `linear-gradient(135deg, ${GREEN}, #059669)`,
                        fontSize: 13, fontWeight: 700, color: '#fff' }}>
                        Browse Files
                      </div>
                    </div>
                    <input id="waste-upload" type="file" accept="image/*" style={{ display: 'none' }}
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = ev => {
                          const dataUrl = ev.target.result;
                          const img = new Image();
                          img.onload = () => setUploadedImage({ dataUrl, imgEl: img });
                          img.src = dataUrl;
                        };
                        reader.readAsDataURL(file);
                        e.target.value = '';
                        // ensure model is loaded
                        if (modelStatus === 'idle') loadAI();
                      }} />
                  </label>
                ) : (
                  /* Preview of uploaded image */
                  <div style={{ borderRadius: 20, overflow: 'hidden', position: 'relative',
                    border: `2px solid ${result ? GREEN : 'rgba(255,255,255,0.12)'}`,
                    boxShadow: result ? `0 0 40px ${GREEN}22` : '0 8px 40px rgba(0,0,0,0.5)',
                    aspectRatio: '4/3', minHeight: 260, background: '#000' }}>
                    <img src={uploadedImage.dataUrl} alt="Uploaded waste"
                      style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                    {analyzing && (
                      <div style={{ position: 'absolute', inset: 0,
                        background: 'rgba(5,13,30,0.75)', backdropFilter: 'blur(4px)',
                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', gap: 14 }}>
                        <motion.div animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          style={{ width: 52, height: 52, borderRadius: '50%',
                            border: `3px solid rgba(16,185,129,0.2)`,
                            borderTop: `3px solid ${GREEN}` }} />
                        <div style={{ fontWeight: 700, fontSize: 15, color: GREEN }}>Analyzing…</div>
                      </div>
                    )}
                    {modelStatus === 'loading' && (
                      <div style={{ position: 'absolute', top: 12, right: 12,
                        background: 'rgba(0,0,0,0.75)', borderRadius: 20,
                        padding: '4px 12px', fontSize: 11, color: AMBER }}>
                        ⏳ Loading AI…
                      </div>
                    )}
                  </div>
                )}

                {/* Upload action buttons */}
                {!uploadedImage ? null : (
                  <div style={{ display: 'flex', gap: 10 }}>
                    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                      onClick={() => { setUploadedImage(null); setResult(null); }}
                      style={{ flex: 1, padding: '13px', borderRadius: 13, fontFamily: 'inherit',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1.5px solid rgba(255,255,255,0.12)',
                        color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                      🔄 Change Image
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.04, boxShadow: `0 0 40px ${GREEN}66` }}
                      whileTap={{ scale: 0.93 }}
                      onClick={async () => {
                        if (!uploadedImage?.imgEl || analyzing) return;
                        if (modelStatus === 'idle') { await loadAI(); }
                        if (modelStatus !== 'ready') return;
                        setResult(null);
                        setAnalyzing(true);
                        try {
                          const res = await classifyFrame(uploadedImage.imgEl);
                          setResult(res);
                          if (res && !res.lowConfidence) {
                            setRewardPoints(p => p + res.data.rewardPoints);
                            setHistory(h => [{ ...res, ts: new Date().toLocaleTimeString() }, ...h].slice(0, 10));
                          }
                        } catch (err) { console.error(err); }
                        setAnalyzing(false);
                      }}
                      disabled={analyzing || modelStatus !== 'ready'}
                      style={{ flex: 1.8, padding: '13px', borderRadius: 13, fontFamily: 'inherit',
                        background: analyzing || modelStatus !== 'ready'
                          ? 'rgba(255,255,255,0.06)'
                          : `linear-gradient(135deg, #8b5cf6, ${GREEN})`,
                        border: 'none', color: '#fff', fontWeight: 800, fontSize: 14,
                        cursor: analyzing || modelStatus !== 'ready' ? 'not-allowed' : 'pointer',
                        boxShadow: modelStatus === 'ready' && !analyzing ? `0 0 24px #8b5cf644` : 'none' }}>
                      {modelStatus === 'loading' ? '⏳ Loading AI…'
                        : analyzing ? '⏳ Analyzing…'
                        : '🔍 Analyze Image'}
                    </motion.button>
                  </div>
                )}
              </div>
            )}

            {/* ════ CAMERA MODE ════ */}
            {scanMode === 'camera' && (
            <React.Fragment>

            {/* Viewport */}

            <div style={{ borderRadius: 20, overflow: 'hidden', position: 'relative',
              border: `2px solid ${ready ? GREEN : 'rgba(255,255,255,0.08)'}`,
              boxShadow: ready ? `0 0 40px ${GREEN}22` : '0 8px 40px rgba(0,0,0,0.5)',
              background: '#000', aspectRatio: '4/3', minHeight: 260 }}>

              {/* Live camera (hidden when snapshot shown) */}
              <video ref={videoRef} autoPlay playsInline muted
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: snapshot ? 'none' : 'block' }} />

              {/* Captured snapshot */}
              {snapshot && (
                <img src={snapshot} alt="Captured frame"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              )}

              {/* Idle overlay */}
              {camStatus !== 'active' && !snapshot && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32, textAlign: 'center' }}>
                  <span style={{ fontSize: 56 }}>
                    {camStatus === 'denied' ? '🚫' : camStatus === 'error' ? '⚠️' : camStatus === 'requesting' ? '⏳' : '📷'}
                  </span>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>
                    {camStatus === 'idle' && 'Camera is off'}
                    {camStatus === 'requesting' && 'Requesting permission…'}
                    {camStatus === 'denied' && 'Camera Access Denied'}
                    {camStatus === 'error' && 'Camera Not Found'}
                  </div>
                  <div style={{ fontSize: 12, color: MUTED, maxWidth: 260, lineHeight: 1.6 }}>
                    {camStatus === 'idle' && 'Press "Start Camera" below'}
                    {camStatus === 'requesting' && 'Allow camera in your browser popup'}
                    {camStatus === 'denied' && 'Allow in browser settings → Retry'}
                    {camStatus === 'error' && 'No camera found or camera busy'}
                  </div>
                </div>
              )}

              {/* Analyzing spinner */}
              {analyzing && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(5,13,30,0.75)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  zIndex: 20, backdropFilter: 'blur(4px)', gap: 14 }}>
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    style={{ width: 52, height: 52, borderRadius: '50%',
                      border: `3px solid rgba(16,185,129,0.2)`,
                      borderTop: `3px solid ${GREEN}` }} />
                  <div style={{ fontWeight: 700, fontSize: 15, color: GREEN }}>Analyzing…</div>
                  <div style={{ fontSize: 12, color: MUTED }}>AI is classifying your photo</div>
                </div>
              )}

              {/* LIVE badge */}
              {camStatus === 'active' && !snapshot && (
                <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex',
                  alignItems: 'center', gap: 6, background: 'rgba(0,0,0,0.65)',
                  borderRadius: 20, padding: '4px 12px', backdropFilter: 'blur(6px)', zIndex: 10 }}>
                  <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1, repeat: Infinity }}
                    style={{ width: 8, height: 8, borderRadius: '50%', background: RED }} />
                  <span style={{ fontSize: 10, fontWeight: 800, color: '#fff', letterSpacing: '1px' }}>LIVE</span>
                </div>
              )}

              {/* Model loading badge */}
              {modelStatus === 'loading' && (
                <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.75)',
                  borderRadius: 20, padding: '4px 12px', fontSize: 11, color: AMBER, zIndex: 10 }}>
                  ⏳ Loading AI…
                </div>
              )}
              {modelStatus === 'ready' && (
                <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.8)',
                  borderRadius: 20, padding: '4px 12px', fontSize: 11, zIndex: 10,
                  color: activeModelType === 'custom' ? '#a78bfa' : GREEN,
                  border: `1px solid ${activeModelType === 'custom' ? '#a78bfa44' : `${GREEN}44`}` }}>
                  {activeModelType === 'custom' ? '🎯 Custom Model' : '🤖 MobileNet'}
                </div>
              )}
            </div>

            {/* Hidden canvas */}
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {/* ── Action buttons ── */}
            {camStatus !== 'active' ? (
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={startCamera} disabled={camStatus === 'requesting'}
                style={{ padding: '15px', borderRadius: 14, width: '100%',
                  background: camStatus === 'requesting' ? 'rgba(255,255,255,0.06)' : `linear-gradient(135deg, ${GREEN}, #059669)`,
                  border: 'none', color: '#fff', fontWeight: 700, fontSize: 15,
                  cursor: camStatus === 'requesting' ? 'not-allowed' : 'pointer',
                  boxShadow: camStatus === 'requesting' ? 'none' : `0 0 28px ${GREEN}44`,
                  fontFamily: 'inherit' }}>
                {camStatus === 'requesting' ? '⏳ Requesting…'
                  : camStatus === 'denied'  ? '🔄 Retry Camera'
                  : '📷 Start Camera'}
              </motion.button>
            ) : !snapshot ? (
              /* Snap button — big and prominent */
              <motion.button
                whileHover={{ scale: 1.04, boxShadow: `0 0 50px ${GREEN}88` }}
                whileTap={{ scale: 0.93 }}
                onClick={snapAndAnalyze}
                disabled={modelStatus !== 'ready'}
                style={{ padding: '18px', borderRadius: 16, width: '100%', fontFamily: 'inherit',
                  background: modelStatus !== 'ready'
                    ? 'rgba(255,255,255,0.06)'
                    : `linear-gradient(135deg, #8b5cf6, ${GREEN})`,
                  border: 'none', color: '#fff', fontWeight: 800, fontSize: 17,
                  cursor: modelStatus !== 'ready' ? 'not-allowed' : 'pointer',
                  letterSpacing: '0.5px',
                  boxShadow: modelStatus === 'ready' ? `0 0 36px #8b5cf644` : 'none' }}>
                {modelStatus === 'loading' ? '⏳ Loading AI Model…'
                  : modelStatus === 'ready' ? '📸 Snap & Analyze'
                  : '📸 Snap & Analyze'}
              </motion.button>
            ) : (
              /* After snapshot */
              <div style={{ display: 'flex', gap: 10 }}>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                  onClick={retake}
                  style={{ flex: 1, padding: '14px', borderRadius: 14, fontFamily: 'inherit',
                    background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.12)',
                    color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                  🔄 Retake
                </motion.button>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                  onClick={snapAndAnalyze} disabled={analyzing}
                  style={{ flex: 1.5, padding: '14px', borderRadius: 14, fontFamily: 'inherit',
                    background: analyzing ? 'rgba(255,255,255,0.06)' : `linear-gradient(135deg, #8b5cf6, ${GREEN})`,
                    border: 'none', color: '#fff', fontWeight: 700, fontSize: 14,
                    cursor: analyzing ? 'not-allowed' : 'pointer' }}>
                  {analyzing ? '⏳ Analyzing…' : '📸 Snap Again'}
                </motion.button>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                  onClick={stopCamera}
                  style={{ flex: 1, padding: '14px', borderRadius: 14, fontFamily: 'inherit',
                    background: 'rgba(239,68,68,0.12)', border: `1.5px solid ${RED}`,
                    color: RED, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                  ⏹ Stop
                </motion.button>
              </div>
            )}

            {/* How-to hint */}
            {camStatus === 'active' && modelStatus === 'ready' && !snapshot && (
              <div style={{ textAlign: 'center', fontSize: 12, color: MUTED, lineHeight: 1.8 }}>
                👆 Point camera at waste → press <strong style={{ color: '#fff' }}>Snap &amp; Analyze</strong>
                <br />
                {activeModelType === 'custom' ? (
                  <span style={{ color: '#a78bfa', fontWeight: 600 }}>🎯 Using your custom trained model — highest accuracy</span>
                ) : (
                  <span>Using MobileNet fallback · <a href="/train.html" target="_blank"
                    style={{ color: '#10b981', textDecoration: 'underline' }}>
                    Train custom model for better accuracy →
                  </a></span>
                )}
              </div>
            )}
            {/* close camera mode block */}
            </React.Fragment>
            )}
          </div>




          {/* ── Right: Result card ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <AnimatePresence mode="wait">
              {!result && !analyzing ? (
                <motion.div key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ background: CARD, borderRadius: 20, padding: '32px 24px',
                    backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.06)',
                    flex: 1, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 14, textAlign: 'center' }}>
                  <span style={{ fontSize: 56 }}>🔍</span>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>No Result Yet</div>
                  <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.7, maxWidth: 240 }}>
                    Start the camera and press <strong style={{ color: '#fff' }}>📸 Snap &amp; Analyze</strong> to classify waste
                  </div>
                  {/* Category badges mini guide */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
                    {['green','red','blue'].map(t => <Chip key={t} type={t} />)}
                  </div>
                </motion.div>
              ) : result ? (
                <motion.div key={result.rawLabel + result.confidence}
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ background: CARD, borderRadius: 20, padding: '22px 20px',
                    backdropFilter: 'blur(16px)',
                    border: `1.5px solid ${result.lowConfidence ? 'rgba(239,68,68,0.3)' : `${GREEN}44`}` }}>

                  {result.lowConfidence ? (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                      <div style={{ fontSize: 52, marginBottom: 12 }}>🤷</div>
                      <div style={{ fontWeight: 800, fontSize: 18, color: RED, marginBottom: 8 }}>
                        Unable to Identify
                      </div>
                      <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.6 }}>
                        Confidence too low ({conf}%). Try:<br />
                        • Better lighting<br />
                        • Move closer to the item<br />
                        • Hold camera steady
                      </div>
                      {/* Show what AI saw */}
                      {result.allPredictions && (
                        <div style={{ marginTop: 16, textAlign: 'left', background: 'rgba(255,255,255,0.03)',
                          borderRadius: 10, padding: '10px 14px' }}>
                          <div style={{ fontSize: 10, color: MUTED, marginBottom: 8, textTransform: 'uppercase' }}>
                            AI detected (top guesses):
                          </div>
                          {result.allPredictions.slice(0, 3).map((p, i) => (
                            <div key={i} style={{ fontSize: 11, color: MUTED, marginBottom: 4 }}>
                              {i + 1}. {p.label} — {p.prob}%
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Category header */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.5 }}
                          style={{ width: 64, height: 64, borderRadius: 18,
                            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, flexShrink: 0 }}>
                          {cat.icon}
                        </motion.div>
                        <div>
                          <div style={{ fontWeight: 900, fontSize: 21, lineHeight: 1.1, marginBottom: 8 }}>{cat.label}</div>
                          <Chip type={cat.badge} />
                        </div>
                      </div>

                      {/* Confidence */}
                      <div style={{ marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 12, color: MUTED }}>AI Confidence</span>
                          <span style={{ fontSize: 14, fontWeight: 800, color: confColor }}>{conf}%</span>
                        </div>
                        <Bar pct={conf} color={confColor} />
                        <div style={{ fontSize: 10, color: MUTED, marginTop: 4 }}>
                          Detected: <em>{result.rawLabel}</em>
                        </div>
                      </div>

                      {/* Info grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                        {[
                          { label: '💰 Scrap Price', value: cat.pricePerKg, color: AMBER },
                          { label: '🌿 CO₂ Saved/kg', value: `${cat.carbonSaved} kg`, color: GREEN },
                          { label: '🏆 Eco Points', value: `+${cat.rewardPoints} pts`, color: CYAN },
                          { label: '♻️ Recyclable', value: cat.recyclable ? 'Yes' : 'No', color: cat.recyclable ? GREEN : RED },
                        ].map(m => (
                          <div key={m.label} style={{ background: 'rgba(255,255,255,0.04)',
                            border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '10px 12px' }}>
                            <div style={{ fontSize: 10, color: MUTED, marginBottom: 4 }}>{m.label}</div>
                            <div style={{ fontSize: 14, fontWeight: 800, color: m.color }}>{m.value}</div>
                          </div>
                        ))}
                      </div>

                      {/* Recycling steps */}
                      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12,
                        padding: '12px 14px', marginBottom: 12 }}>
                        <div style={{ fontSize: 10, color: MUTED, textTransform: 'uppercase',
                          letterSpacing: '1px', fontWeight: 700, marginBottom: 10 }}>
                          ♻️ How to Recycle
                        </div>
                        {cat.instructions.map((step, i) => (
                          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 7, alignItems: 'flex-start' }}>
                            <span style={{ color: GREEN, fontWeight: 800, fontSize: 12, flexShrink: 0, marginTop: 1 }}>
                              {i + 1}.
                            </span>
                            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', lineHeight: 1.55 }}>
                              {step}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Impact */}
                      <div style={{ background: `${GREEN}0d`, borderLeft: `3px solid ${GREEN}55`,
                        borderRadius: '0 10px 10px 0', padding: '10px 14px',
                        fontSize: 12, color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, marginBottom: 12 }}>
                        🌍 {cat.impact}
                      </div>

                      {/* Debug: what AI actually saw */}
                      <button onClick={() => setShowDebug(d => !d)}
                        style={{ background: 'none', border: 'none', color: MUTED, fontSize: 11,
                          cursor: 'pointer', padding: 0, textDecoration: 'underline', fontFamily: 'inherit' }}>
                        {showDebug ? '▲ Hide' : '▼ Show'} raw AI predictions
                      </button>
                      {showDebug && result.allPredictions && (
                        <div style={{ marginTop: 8, background: 'rgba(255,255,255,0.03)',
                          borderRadius: 10, padding: '10px 14px' }}>
                          {result.allPredictions.slice(0, 5).map((p, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between',
                              fontSize: 11, color: MUTED, marginBottom: 4 }}>
                              <span>{p.label}</span>
                              <span style={{ color: '#fff' }}>{p.prob}% → {p.cat}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Nearby centers */}
            <div style={{ background: CARD, borderRadius: 18, padding: '16px 18px',
              backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: 'uppercase',
                letterSpacing: '1.2px', fontWeight: 700, marginBottom: 12 }}>
                📍 Nearby Recycling Centers
              </div>
              {MOCK_CENTERS.map((c, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '8px 0', borderBottom: i < MOCK_CENTERS.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{c.name}</div>
                    <div style={{ fontSize: 10, color: MUTED }}>{c.types.join(', ')}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: CYAN,
                    background: 'rgba(6,182,212,0.1)', borderRadius: 8, padding: '3px 10px' }}>{c.dist}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Scan history ── */}
        <AnimatePresence>
          {history.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              style={{ background: CARD, borderRadius: 18, padding: '18px 20px',
                backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: 'uppercase',
                letterSpacing: '1.2px', fontWeight: 700, marginBottom: 14 }}>📋 Scan History</div>
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
                {history.map((h, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12,
                    padding: '10px 14px', flexShrink: 0, textAlign: 'center', minWidth: 100 }}>
                    <div style={{ fontSize: 26, marginBottom: 4 }}>{h.data.icon}</div>
                    <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 2 }}>{h.data.label}</div>
                    <div style={{ fontSize: 10, color: h.confidence >= 75 ? GREEN : AMBER }}>{h.confidence}%</div>
                    <div style={{ fontSize: 9, color: MUTED, marginTop: 2 }}>{h.ts}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Category guide ── */}
        <div style={{ background: CARD, borderRadius: 18, padding: '18px 20px',
          backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: 10, color: MUTED, textTransform: 'uppercase',
            letterSpacing: '1.2px', fontWeight: 700, marginBottom: 14 }}>🗂 Waste Category Guide</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10 }}>
            {Object.values(WASTE_CATEGORIES).map(c => {
              const b = { green: GREEN, red: RED, blue: BLUE }[c.badge];
              return (
                <div key={c.id} style={{ background: `${b}0f`, border: `1px solid ${b}33`,
                  borderRadius: 12, padding: '12px', textAlign: 'center' }}>
                  <div style={{ fontSize: 26, marginBottom: 6 }}>{c.icon}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 4 }}>{c.label}</div>
                  <Chip type={c.badge} />
                </div>
              );
            })}
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: 11, color: MUTED, margin: 0 }}>
          Powered by TensorFlow.js MobileNet v2 · All processing is 100% local in your browser · No data is uploaded
        </p>
      </div>
    </div>
  );
}
