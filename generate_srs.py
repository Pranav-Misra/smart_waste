"""
generate_srs_compact.py  –  Compact 9-Page SRS for Smart Waste Management System
"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, PageBreak
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.pdfgen import canvas
import os, datetime

OUT = os.path.join(os.path.dirname(__file__), 'SRS_Smart_Waste_Management_System.pdf')

W, H = A4

# Colors
CG  = colors.HexColor('#1a472f')
CG2 = colors.HexColor('#2e7d52')
CEM = colors.HexColor('#00c87a')
CLG = colors.HexColor('#e8f5ee')
CGR = colors.HexColor('#555555')
CB  = colors.HexColor('#1a1a1a')
CWH = colors.white
CAL = colors.HexColor('#f0f9f4')
CTB = colors.HexColor('#c8e6c9')

# ── Numbered Canvas ────────────────────────────────────────────────────────────
class NC(canvas.Canvas):
    def __init__(self, *a, **k):
        canvas.Canvas.__init__(self, *a, **k)
        self._pages = []
    def showPage(self):
        self._pages.append(dict(self.__dict__))
        self._startPage()
    def save(self):
        n = len(self._pages)
        for s in self._pages:
            self.__dict__.update(s)
            p = self._pageNumber
            # Header
            self.setFillColor(CG)
            self.rect(0, H-1.1*cm, W, 1.1*cm, fill=1, stroke=0)
            self.setFillColor(CEM)
            self.rect(0, H-1.15*cm, W, 0.1*cm, fill=1, stroke=0)
            self.setFillColor(CWH)
            self.setFont('Helvetica-Bold', 8)
            self.drawString(1.5*cm, H-0.78*cm, '♻  Smart Waste Management System')
            self.setFont('Helvetica', 7.5)
            self.drawRightString(W-1.5*cm, H-0.78*cm, 'Software Requirements Specification')
            # Footer
            self.setFillColor(colors.HexColor('#f5f5f5'))
            self.rect(0, 0, W, 0.9*cm, fill=1, stroke=0)
            self.setFillColor(CG)
            self.rect(0, 0.88*cm, W, 0.06*cm, fill=1, stroke=0)
            self.setFillColor(CGR)
            self.setFont('Helvetica', 7.5)
            self.drawCentredString(W/2, 0.32*cm, f'Page  {p}  /  {n}')
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)

# ── Styles ─────────────────────────────────────────────────────────────────────
def S(name, **kw):
    return ParagraphStyle(name, **kw)

TITLE  = S('t', fontName='Helvetica-Bold', fontSize=22, textColor=CG,
           alignment=TA_CENTER, spaceAfter=4, leading=28)
SUB    = S('s', fontName='Helvetica', fontSize=10, textColor=CGR,
           alignment=TA_CENTER, spaceAfter=2, leading=14)
H1     = S('h1', fontName='Helvetica-Bold', fontSize=11, textColor=CWH,
           spaceBefore=8, spaceAfter=4, leading=15)
H2     = S('h2', fontName='Helvetica-Bold', fontSize=10, textColor=CG,
           spaceBefore=7, spaceAfter=3, leading=14)
H3     = S('h3', fontName='Helvetica-BoldOblique', fontSize=9.5, textColor=CG2,
           spaceBefore=5, spaceAfter=2, leading=13)
BODY   = S('b', fontName='Helvetica', fontSize=9, textColor=CB,
           alignment=TA_JUSTIFY, spaceAfter=4, leading=13)
BUL    = S('bl', fontName='Helvetica', fontSize=9, textColor=CB,
           leftIndent=14, spaceAfter=2, leading=13)
TH     = S('th', fontName='Helvetica-Bold', fontSize=8.5, textColor=CWH,
           leading=11, alignment=TA_LEFT)
TD     = S('td', fontName='Helvetica', fontSize=8.5, textColor=CB,
           leading=11, alignment=TA_LEFT)

def sec(text):
    t = Table([[Paragraph(f'  {text}', H1)]], colWidths=[W-4*cm])
    t.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,-1),CG),
        ('TOPPADDING',(0,0),(-1,-1),5), ('BOTTOMPADDING',(0,0),(-1,-1),5),
        ('LEFTPADDING',(0,0),(-1,-1),8), ('RIGHTPADDING',(0,0),(-1,-1),8),
    ]))
    return [Spacer(1,0.12*cm), t, Spacer(1,0.1*cm)]

def tbl(heads, rows, cws):
    data = [[Paragraph(h, TH) for h in heads]]
    for r in rows:
        data.append([Paragraph(str(c), TD) for c in r])
    t = Table(data, colWidths=cws, repeatRows=1)
    t.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,0),CG),
        ('ROWBACKGROUNDS',(0,1),(-1,-1),[CAL, CWH]),
        ('GRID',(0,0),(-1,-1),0.35,CTB),
        ('LINEBELOW',(0,0),(-1,0),1.2,CG2),
        ('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4),
        ('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6),
        ('VALIGN',(0,0),(-1,-1),'TOP'),
    ]))
    return [t, Spacer(1,0.2*cm)]

def bul(items):
    return [Paragraph(f'●  {i}', BUL) for i in items]

def sp(h=0.2):
    return [Spacer(1, h*cm)]

def hr():
    return [HRFlowable(width='100%', thickness=0.4, color=CG2,
                       spaceBefore=4, spaceAfter=4)]

# ═══════════════════════════════════════════════════════════════════════════════
# BUILD STORY
# ═══════════════════════════════════════════════════════════════════════════════
story = []

# ── PAGE 1: COVER ──────────────────────────────────────────────────────────────
# Top banner
banner = Table([['']], colWidths=[W-4*cm], rowHeights=[3.5*cm])
banner.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),CG)]))
story.append(Spacer(1,-0.5*cm))
story.append(banner)

accent = Table([['']], colWidths=[W-4*cm], rowHeights=[0.3*cm])
accent.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),CEM)]))
story.append(accent)
story.append(Spacer(1, 0.5*cm))

# Icon + title inside banner (overlay via spacing trick)
story.append(Paragraph('♻', S('ic', fontName='Helvetica-Bold', fontSize=50,
                               textColor=CWH, alignment=TA_CENTER, spaceBefore=-3.8*cm, spaceAfter=0.1*cm)))
story.append(Spacer(1, 0.4*cm))
story.append(Paragraph('Smart Waste Management System', TITLE))
story.append(Paragraph('Software Requirements Specification  |  Version 1.0  |  IEEE 830', SUB))
story.append(Spacer(1, 0.6*cm))

# Info box
irows = [
    ['Document', 'Software Requirements Specification (SRS)'],
    ['Standard',  'IEEE Std 830-1998'],
    ['Project',   'Smart Waste Management System'],
    ['Platform',  'React.js + Flask + TensorFlow.js + SQLite'],
    ['Version',   '1.0  |  ' + datetime.date.today().strftime('%d %B %Y')],
]
ib = Table([[Paragraph(f'<b>{k}</b>', S('ik',fontName='Helvetica-Bold',fontSize=9,
            textColor=CG,leading=13)),
            Paragraph(v, S('iv',fontName='Helvetica',fontSize=9,
            textColor=CB,leading=13))]
           for k,v in irows], colWidths=[3.5*cm, W-4*cm-3.5*cm])
ib.setStyle(TableStyle([
    ('ROWBACKGROUNDS',(0,0),(-1,-1),[CAL,CWH]),
    ('GRID',(0,0),(-1,-1),0.35,CTB),
    ('BOX',(0,0),(-1,-1),1.5,CG2),
    ('LINEAFTER',(0,0),(0,-1),1.5,CG2),
    ('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6),
    ('LEFTPADDING',(0,0),(-1,-1),10),('RIGHTPADDING',(0,0),(-1,-1),10),
]))
story.append(ib)
story.append(Spacer(1,0.8*cm))

# Scope summary
story.append(Paragraph(
    'This document specifies the functional requirements, non-functional requirements, '
    'external interfaces, database design, and system architecture of the Smart Waste '
    'Management System — an AI-powered web platform for waste classification, citizen '
    'complaint management, and recycler connectivity.',
    S('sc', fontName='Helvetica-Oblique', fontSize=9.5, textColor=CGR,
      alignment=TA_JUSTIFY, leading=14,
      backColor=colors.HexColor('#fff8e1'),
      borderColor=colors.HexColor('#f59e0b'), borderWidth=0.5,
      borderPadding=8)))

story.append(Spacer(1,1*cm))

# Quick index
qi = [
    ['Sec 1', 'Introduction & Scope'],
    ['Sec 2', 'System Overview'],
    ['Sec 3', 'Functional Requirements'],
    ['Sec 4', 'External Interfaces'],
    ['Sec 5', 'Non-Functional Requirements'],
    ['Sec 6', 'Database Design'],
    ['Sec 7', 'Architecture & Data Flow'],
]
qdata = [[Paragraph(f'<b>{a}</b>', S('qa',fontName='Helvetica-Bold',fontSize=8.5,
          textColor=CWH,leading=12, alignment=TA_CENTER)),
          Paragraph(b, S('qb',fontName='Helvetica',fontSize=8.5,
          textColor=CB,leading=12))]
         for a,b in qi]
qt = Table(qdata, colWidths=[2*cm, W-4*cm-2*cm])
qt.setStyle(TableStyle([
    ('BACKGROUND',(0,0),(0,-1),CG2),
    ('ROWBACKGROUNDS',(1,0),(1,-1),[CAL,CWH]),
    ('GRID',(0,0),(-1,-1),0.35,CTB),
    ('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4),
    ('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),
]))
story.append(qt)
story.append(PageBreak())

# ── PAGE 2: INTRODUCTION + SYSTEM OVERVIEW ────────────────────────────────────
story += sec('1.  INTRODUCTION')
story.append(Paragraph('<b>1.1  Purpose</b>', H2))
story.append(Paragraph(
    'This SRS defines all requirements for the Smart Waste Management System — '
    'a full-stack web application that uses AI-powered image classification to '
    'identify waste types, guides citizens on recycling, and connects them with '
    'nearby scrap collectors. The document covers functional requirements, '
    'non-functional requirements, interfaces, database design, and architecture.',
    BODY))

story.append(Paragraph('<b>1.2  Scope</b>', H2))
story.append(Paragraph('The system provides the following core capabilities:', BODY))
story += bul([
    '<b>AI Waste Scanner</b> – Classify waste from camera/photo into 7 categories using EfficientNetV2B0.',
    '<b>Citizen Complaint Portal</b> – Report waste issues with location pin, photo, and severity.',
    '<b>Recycler Marketplace</b> – Browse, compare, and contact registered scrap dealers.',
    '<b>Pickup Request</b> – Schedule doorstep waste collection from recyclers.',
    '<b>Smart Dashboard</b> – IoT-simulated bin monitoring and truck fleet tracking.',
    '<b>EcoBot Chatbot</b> – AI assistant for recycling guidance.',
    '<b>Analytics</b> – Waste trends, predictive charts, sustainability metrics.',
])
story += sp(0.15)

story.append(Paragraph('<b>1.3  Definitions</b>', H2))
story += tbl(
    ['Term', 'Definition'],
    [
        ['AI / ML',       'Artificial Intelligence / Machine Learning'],
        ['TF.js',         'TensorFlow.js – browser-based ML inference'],
        ['EfficientNetV2','High-accuracy CNN image classification model (Google)'],
        ['REST API',      'HTTP-based stateless web service interface'],
        ['SRS',           'Software Requirements Specification'],
        ['FR / NFR',      'Functional / Non-Functional Requirement'],
        ['IoT',           'Internet of Things – sensor-connected devices'],
    ],
    [3.5*cm, W-4*cm-3.5*cm]
)

story += sec('2.  SYSTEM OVERVIEW')
story.append(Paragraph('<b>2.1  Product Context</b>', H2))
story.append(Paragraph(
    'The system follows a <b>Three-Tier Architecture</b>: React.js SPA (frontend) + '
    'Python Flask REST API (backend) + SQLite database. AI inference runs '
    'client-side in the browser via TensorFlow.js (no server GPU needed).',
    BODY))

story.append(Paragraph('<b>2.2  User Classes</b>', H2))
story += tbl(
    ['User', 'Description', 'Access'],
    [
        ['Citizen',   'General public – scan waste, submit complaints, request pickup', 'Read + Submit'],
        ['Recycler',  'Scrap collectors – register profile, manage pickup requests',    'Register + Manage'],
        ['Admin',     'Municipal staff – monitor bins, trucks, manage complaints',      'Full Access'],
    ],
    [3*cm, 8.5*cm, 3*cm]
)

story.append(Paragraph('<b>2.3  Operating Environment</b>', H2))
story += tbl(
    ['Component', 'Specification'],
    [
        ['Browser',     'Chrome 100+, Firefox 100+, Edge 100+, Safari 15+'],
        ['Frontend',    'React.js 18, Vite, TensorFlow.js 4.x'],
        ['Backend',     'Python 3.11+, Flask 2.x'],
        ['Database',    'SQLite 3.x (dev) / MySQL (prod)'],
        ['Min RAM',     '4 GB (for TF.js model inference in browser)'],
        ['Camera',      'WebRTC-compatible device camera'],
        ['Deployment',  'localhost:5173 (frontend), localhost:5000 (backend API)'],
    ],
    [3.5*cm, W-4*cm-3.5*cm]
)
story.append(PageBreak())

# ── PAGE 3-4: FUNCTIONAL REQUIREMENTS ─────────────────────────────────────────
story += sec('3.  FUNCTIONAL REQUIREMENTS')

story.append(Paragraph('<b>3.1  AI Waste Classification</b>', H2))
story += tbl(
    ['ID', 'Requirement', 'Priority'],
    [
        ['FR-AI-01', 'System shall activate device camera for live waste scanning via WebRTC.',                               'High'],
        ['FR-AI-02', 'System shall accept uploaded image (JPEG/PNG, max 5 MB) for classification.',                          'High'],
        ['FR-AI-03', 'System shall classify waste into 7 categories: Plastic, Glass, Metal, Paper, Cardboard, Organic, Other.','High'],
        ['FR-AI-04', 'System shall display category name, confidence %, icon, and color code.',                               'High'],
        ['FR-AI-05', 'System shall show recycling tips and disposal instructions for each category.',                         'High'],
        ['FR-AI-06', 'System shall display current scrap market price (₹/kg) per waste type.',                               'Medium'],
        ['FR-AI-07', 'System shall show top-3 predictions with probabilities.',                                               'Medium'],
        ['FR-AI-08', 'System shall warn user when confidence < 50%.',                                                        'Medium'],
        ['FR-AI-09', 'Classification shall complete within 3 seconds on standard hardware.',                                  'High'],
    ],
    [1.8*cm, W-4*cm-5.8*cm, 2*cm]
)

story.append(Paragraph('<b>3.2  Citizen Complaint Management</b>', H2))
story += tbl(
    ['ID', 'Requirement', 'Priority'],
    [
        ['FR-CC-01', 'System shall provide complaint form: name (opt), phone (opt), category, description, severity, location, photo.',   'High'],
        ['FR-CC-02', 'System shall support 6 complaint categories: Overflowing Bin, Illegal Dumping, Missed Collection, Littering, Bad Odour, Other.','High'],
        ['FR-CC-03', 'System shall support 3 severity levels: Low, Medium, High.',                                                        'High'],
        ['FR-CC-04', 'System shall allow location pinning on interactive map (Leaflet.js + OpenStreetMap).',                               'High'],
        ['FR-CC-05', 'System shall allow optional photo attachment (max 5 MB).',                                                          'Medium'],
        ['FR-CC-06', 'System shall generate a unique Complaint ID on submission.',                                                        'High'],
        ['FR-CC-07', 'System shall display live complaint feed with status: Submitted / In Review / Resolved.',                           'High'],
        ['FR-CC-08', 'System shall show statistics: total, pending, resolved, high-severity count.',                                      'Medium'],
    ],
    [1.8*cm, W-4*cm-5.8*cm, 2*cm]
)

story.append(Paragraph('<b>3.3  Recycler Marketplace</b>', H2))
story += tbl(
    ['ID', 'Requirement', 'Priority'],
    [
        ['FR-RM-01', 'System shall allow recyclers to register: name, phone, area, photo, waste types, prices (₹/kg), description.', 'High'],
        ['FR-RM-02', 'System shall display registered recyclers as searchable cards.',                                                 'High'],
        ['FR-RM-03', 'System shall support filter by waste type accepted.',                                                           'High'],
        ['FR-RM-04', 'System shall display price comparison table across recyclers.',                                                  'High'],
        ['FR-RM-05', 'System shall provide Call, WhatsApp, and Message contact buttons per recycler.',                                'High'],
    ],
    [1.8*cm, W-4*cm-5.8*cm, 2*cm]
)

story.append(Paragraph('<b>3.4  Pickup Request System</b>', H2))
story += tbl(
    ['ID', 'Requirement', 'Priority'],
    [
        ['FR-PU-01', 'System shall allow citizens to request doorstep pickup: waste type, quantity, date/time, address.', 'High'],
        ['FR-PU-02', 'System shall track pickup status: Pending → Accepted → Completed / Cancelled.',                    'High'],
        ['FR-PU-03', 'System shall allow recyclers to accept or decline incoming requests.',                              'High'],
    ],
    [1.8*cm, W-4*cm-5.8*cm, 2*cm]
)

story.append(Paragraph('<b>3.5  Dashboard, Fleet & Chatbot</b>', H2))
story += tbl(
    ['ID', 'Requirement', 'Priority'],
    [
        ['FR-DA-01', 'Dashboard shall show real-time (simulated) smart bin fill levels with overflow alerts (>85%).',  'High'],
        ['FR-DA-02', 'Dashboard shall display truck fleet map with status: Active/Idle/Maintenance.',                  'High'],
        ['FR-DA-03', 'Analytics shall show waste collection charts, recycling rate, CO₂ saved, predictive trends.',   'Medium'],
        ['FR-EB-01', 'EcoBot chatbot shall answer waste/recycling queries with conversational responses.',             'High'],
        ['FR-EB-02', 'Chatbot shall provide quick-action suggestion buttons for common queries.',                      'Medium'],
    ],
    [1.8*cm, W-4*cm-5.8*cm, 2*cm]
)
story.append(PageBreak())

# ── PAGE 5: EXTERNAL INTERFACES ───────────────────────────────────────────────
story += sec('4.  EXTERNAL INTERFACE REQUIREMENTS')

story.append(Paragraph('<b>4.1  User Interface</b>', H2))
story += bul([
    'Single Page Application (SPA) — React.js with persistent top navbar.',
    'Responsive layout: 360px (mobile) to 2560px (4K). Dark navy theme with green accents.',
    'Animations via Framer Motion (≤ 400ms). All interactive elements ≥ 44×44px for touch.',
    'Loading spinners during API calls; user-friendly error messages on failure.',
])
story += sp(0.1)

story.append(Paragraph('<b>4.2  Hardware Interfaces</b>', H2))
story += bul([
    '<b>Camera:</b> WebRTC navigator.mediaDevices.getUserMedia() — min 640×480 resolution.',
    '<b>GPS:</b> Browser Geolocation API for complaint location coordinates.',
    '<b>Storage:</b> Browser localStorage for preferences caching.',
])
story += sp(0.1)

story.append(Paragraph('<b>4.3  Software Interfaces</b>', H2))
story += tbl(
    ['Component', 'Technology', 'Purpose'],
    [
        ['Frontend Framework', 'React.js 18 + Vite',             'UI rendering, routing, state management'],
        ['HTTP Client',        'Axios',                           'REST API calls (frontend → backend)'],
        ['Map Library',        'Leaflet.js + OpenStreetMap',      'Interactive complaint location map'],
        ['Charts',             'Recharts',                        'Analytics bar, line, pie charts'],
        ['Animations',         'Framer Motion',                   'UI transitions and micro-interactions'],
        ['AI (Custom)',        'TensorFlow.js 4.x',               'EfficientNetV2 waste classification'],
        ['AI (Fallback)',      '@tensorflow-models/mobilenet',     'MobileNetV2 fallback model'],
        ['Backend',            'Python Flask 2.x',                'REST API server + IoT simulation'],
        ['Database (Dev)',     'SQLite 3.x',                      'Lightweight relational data store'],
        ['Database (Prod)',    'MySQL / PostgreSQL',               'Production-grade relational DB'],
        ['CORS',               'Flask-CORS',                      'Cross-origin request handling'],
    ],
    [3.8*cm, 4.5*cm, W-4*cm-8.3*cm]
)

story.append(Paragraph('<b>4.4  API Endpoints</b>', H2))
story += tbl(
    ['Endpoint', 'Method', 'Description'],
    [
        ['/api/complaints',              'GET / POST',  'List all / submit new complaint'],
        ['/api/complaints/categories',   'GET',         'Fetch complaint category list'],
        ['/api/recyclers',               'GET / POST',  'List all / register new recycler'],
        ['/api/pickup-requests',         'GET / POST',  'List all / submit pickup request'],
        ['/api/bins',                    'GET',         'Fetch simulated smart bin data'],
        ['/api/trucks',                  'GET',         'Fetch truck fleet status & locations'],
        ['/api/chatbot',                 'POST',        'Send message → receive bot response'],
        ['/api/analytics',               'GET',         'Fetch waste analytics statistics'],
    ],
    [5.5*cm, 2.5*cm, W-4*cm-8*cm]
)
story.append(PageBreak())

# ── PAGE 6: NON-FUNCTIONAL REQUIREMENTS ───────────────────────────────────────
story += sec('5.  NON-FUNCTIONAL REQUIREMENTS')

story.append(Paragraph('<b>5.1  Performance</b>', H2))
story += tbl(
    ['NFR ID', 'Requirement', 'Target Metric'],
    [
        ['NFR-P-01', 'Page initial load time',             '< 3 seconds on broadband'],
        ['NFR-P-02', 'AI model load (first visit)',         '< 8 seconds (~15 MB weights)'],
        ['NFR-P-03', 'Waste classification inference',     '< 3 seconds per image on CPU'],
        ['NFR-P-04', 'API GET response time',              '< 500 ms under normal load'],
        ['NFR-P-05', 'API POST response time',             '< 1 second for form submissions'],
        ['NFR-P-06', 'Dashboard refresh interval',         'Every 3–5 seconds (IoT simulation)'],
    ],
    [2.2*cm, 7*cm, W-4*cm-9.2*cm]
)

story.append(Paragraph('<b>5.2  Security</b>', H2))
story += bul([
    'All user inputs validated on both client (React) and server (Flask) sides.',
    'Uploaded files validated for MIME type and size before processing.',
    'API accepts requests only from whitelisted origins (CORS policy).',
    'Production deployment must use HTTPS with valid SSL/TLS certificate.',
    'No sensitive personal data stored beyond operational necessity.',
])
story += sp(0.1)

story.append(Paragraph('<b>5.3  Reliability</b>', H2))
story += bul([
    'AI classification works offline once model is cached in browser.',
    'System falls back to MobileNet automatically if custom model fails to load.',
    'Meaningful error messages displayed when backend API is unreachable.',
    'Database operations are atomic — no partial writes on failure.',
])
story += sp(0.1)

story.append(Paragraph('<b>5.4  Scalability & Maintainability</b>', H2))
story += bul([
    'Frontend is stateless and CDN-deployable for global scaling.',
    'Flask backend replaceable with Gunicorn + Nginx for production.',
    'AI model swappable by replacing /public/waste_model/ files (no code changes).',
    'Modular codebase: one React file per component, one Flask blueprint per API module.',
    'SQLite replaceable with PostgreSQL/MySQL without application logic changes.',
])
story += sp(0.1)

story.append(Paragraph('<b>5.5  Usability</b>', H2))
story += tbl(
    ['NFR ID', 'Requirement'],
    [
        ['NFR-U-01', 'New user shall submit a complaint within 3 minutes without training.'],
        ['NFR-U-02', 'Scanner shall provide clear step-by-step instructions with icons.'],
        ['NFR-U-03', 'Color contrast ratios shall meet WCAG 2.1 AA accessibility standard.'],
        ['NFR-U-04', 'Every user action shall produce clear feedback: success/error/loading state.'],
    ],
    [2.2*cm, W-4*cm-2.2*cm]
)
story.append(PageBreak())

# ── PAGE 7: DATABASE DESIGN ───────────────────────────────────────────────────
story += sec('6.  DATABASE DESIGN')

story.append(Paragraph(
    'The system uses an SQLite relational database with 5 core tables. '
    'Relationships: Users → Complaints (1:N), Recyclers → PickupRequests (1:N), '
    'Bins → Trucks (N:M via zone).',
    BODY))
story += sp(0.1)

story.append(Paragraph('<b>6.1  complaints</b>', H2))
story += tbl(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
        ['id',          'INTEGER', 'PK, AUTO',        'Unique complaint ID'],
        ['category',    'TEXT',    'NOT NULL',         'Overflowing Bin / Illegal Dumping etc.'],
        ['description', 'TEXT',    'NOT NULL',         'Detailed complaint text'],
        ['severity',    'TEXT',    'DEFAULT Medium',   'Low / Medium / High'],
        ['status',      'TEXT',    'DEFAULT Submitted','Submitted / In Review / Resolved'],
        ['lat, lng',    'REAL',    'NULLABLE',         'GPS coordinates from map pin'],
        ['photo_path',  'TEXT',    'NULLABLE',         'Attached photo file path'],
        ['created_at',  'DATETIME','DEFAULT NOW',      'Submission timestamp'],
    ],
    [2.8*cm, 2*cm, 3.5*cm, W-4*cm-8.3*cm]
)

story.append(Paragraph('<b>6.2  recyclers</b>', H2))
story += tbl(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
        ['id',             'INTEGER', 'PK, AUTO',   'Unique recycler ID'],
        ['name, phone',    'TEXT',    'NOT NULL',   'Business name and contact'],
        ['area',           'TEXT',    'NOT NULL',   'Service locality / area'],
        ['types_accepted', 'TEXT',    'NOT NULL',   'JSON array of accepted waste types'],
        ['prices',         'TEXT',    'NOT NULL',   'JSON: {waste_type: ₹_per_kg}'],
        ['rating',         'REAL',    'DEFAULT 0',  'Average rating (0.0 – 5.0)'],
        ['photo_path',     'TEXT',    'NULLABLE',   'Profile photo path'],
    ],
    [2.8*cm, 2*cm, 3.5*cm, W-4*cm-8.3*cm]
)

story.append(Paragraph('<b>6.3  pickup_requests</b>', H2))
story += tbl(
    ['Column', 'Type', 'Constraint', 'Description'],
    [
        ['id',              'INTEGER', 'PK, AUTO',        'Unique request ID'],
        ['recycler_id',     'INTEGER', 'FK → recyclers',  'Target recycler'],
        ['citizen_name',    'TEXT',    'NOT NULL',         'Requesting citizen name'],
        ['waste_type',      'TEXT',    'NOT NULL',         'Waste type for pickup'],
        ['address',         'TEXT',    'NOT NULL',         'Pickup address'],
        ['preferred_date',  'TEXT',    'NULLABLE',         'Preferred date/time slot'],
        ['status',          'TEXT',    'DEFAULT Pending',  'Pending/Accepted/Completed/Cancelled'],
    ],
    [2.8*cm, 2*cm, 3.5*cm, W-4*cm-8.3*cm]
)

story.append(Paragraph('<b>6.4  smart_bins  &  classification_log</b>', H2))
story += tbl(
    ['Table', 'Key Columns', 'Purpose'],
    [
        ['smart_bins',         'bin_id, location, lat, lng, fill_level (0–100), status, zone', 'IoT-simulated bin fill monitoring'],
        ['classification_log', 'category, confidence, model_type (custom/mobilenet), timestamp', 'Audit log of every AI scan'],
    ],
    [3.5*cm, 8.5*cm, W-4*cm-12*cm]
)
story.append(PageBreak())

# ── PAGE 8: ARCHITECTURE ──────────────────────────────────────────────────────
story += sec('7.  SYSTEM ARCHITECTURE & DATA FLOW')

story.append(Paragraph('<b>7.1  Three-Tier Architecture</b>', H2))
story += tbl(
    ['Tier', 'Technology', 'Responsibility'],
    [
        ['Presentation (Client)', 'React.js + TF.js + Leaflet',   'UI, AI inference, map display'],
        ['Application (Backend)', 'Python Flask + REST APIs',      'Business logic, chatbot, IoT simulation'],
        ['Data (Database)',       'SQLite / MySQL',                 'Persistent data storage'],
        ['AI Inference Layer',    'TensorFlow.js + EfficientNetV2','Client-side image classification'],
    ],
    [4.5*cm, 5*cm, W-4*cm-9.5*cm]
)

story.append(Paragraph('<b>7.2  Component Map</b>', H2))
story += tbl(
    ['Module / File', 'Description'],
    [
        ['App.jsx',                   'Root component — navigation, routing, module switching'],
        ['AIVisionScanner.jsx',       'Camera/upload UI, scan button, result display'],
        ['wasteClassifier.js',        'TF.js model loading, image preprocessing, inference'],
        ['wasteData.js',              'Category definitions, recycling tips, scrap prices'],
        ['CitizenEngagement.jsx',     'Complaint form, Leaflet map, live complaint feed'],
        ['RecyclePickup.jsx',         'Recycler registration, marketplace, pickup request form'],
        ['SmartCityOps.jsx',          'Bin monitoring dashboard, truck fleet display'],
        ['FleetCommandCenter.jsx',    'Real-time truck tracking map and dispatch panel'],
        ['EcoBotAI.jsx',              'Chatbot UI, quick actions, message rendering'],
        ['DataIntelligence.jsx',      'Recharts analytics, predictive trend charts'],
        ['backend/app.py',            'Flask server — all REST API endpoints + IoT simulator thread'],
    ],
    [5.5*cm, W-4*cm-5.5*cm]
)

story.append(Paragraph('<b>7.3  Data Flow</b>', H2))
story.append(Paragraph('<b>AI Classification:</b>', H3))
story += bul([
    'User opens camera / uploads image → Browser canvas captures frame.',
    'TF.js preprocesses: resize → 224×224, normalize → [0,1].',
    'EfficientNetV2B0 forward pass → softmax → top class + confidence.',
    'wasteData.js returns tips and price (no API call — static client data).',
])
story.append(Paragraph('<b>Complaint Submission:</b>', H3))
story += bul([
    'User fills form → client-side validation → location pinned on map.',
    'POST /api/complaints (JSON) → Flask saves to SQLite → returns complaint_id.',
    'Frontend displays success toast with ID; complaint appears in live feed.',
])
story.append(Paragraph('<b>Recycler Pickup Flow:</b>', H3))
story += bul([
    'GET /api/recyclers → Flask queries DB → JSON array rendered as cards.',
    'User selects recycler → pickup form → POST /api/pickup-requests.',
    'Recycler views request → accepts/declines → status updated in DB.',
])
story.append(PageBreak())

# ── PAGE 9: USE CASES + CONSTRAINTS + SIGN-OFF ────────────────────────────────
story += sec('8.  USE CASES & CONSTRAINTS')

story.append(Paragraph('<b>8.1  Key Use Cases</b>', H2))
story += tbl(
    ['UC', 'Name', 'Actor', 'Summary'],
    [
        ['UC-01', 'Scan Waste Item',         'Citizen',  'Camera → AI identifies type → tips shown'],
        ['UC-02', 'Submit Complaint',        'Citizen',  'Form + map pin + photo → saved with ID'],
        ['UC-03', 'Register as Recycler',    'Recycler', 'Profile form → listed on marketplace'],
        ['UC-04', 'Search Recycler',         'Citizen',  'Filter by waste type → compare prices'],
        ['UC-05', 'Request Pickup',          'Citizen',  'Select recycler → fill pickup form → Pending'],
        ['UC-06', 'Accept Pickup',           'Recycler', 'View requests → accept → status = Accepted'],
        ['UC-07', 'Monitor Bins',            'Admin',    'Dashboard → overflow alert → dispatch truck'],
        ['UC-08', 'Chat with EcoBot',        'Citizen',  'Type query → AI responds with guidance'],
        ['UC-09', 'View Analytics',          'Admin',    'Charts: collection rate, recycling %, trends'],
    ],
    [1.5*cm, 4.5*cm, 2.5*cm, W-4*cm-8.5*cm]
)

story.append(Paragraph('<b>8.2  Design Constraints</b>', H2))
story += bul([
    'AI model runs entirely in the browser — no server GPU required.',
    'No real IoT hardware integration in v1 (bin/truck data is simulated).',
    'No user authentication in v1 — auth and RBAC planned for Phase 2.',
    'Image uploads capped at 5 MB; file type restricted to JPEG/PNG/WEBP.',
    'Database is SQLite for local/dev; replace with PostgreSQL for production.',
    'App must function in modern browsers without plugins (WebAssembly required for TF.js).',
])
story += sp(0.15)

story.append(Paragraph('<b>8.3  Future Enhancements (Out of Scope v1)</b>', H2))
story += tbl(
    ['Feature', 'Phase'],
    [
        ['User Authentication & Role-Based Access Control', 'Phase 2'],
        ['GPS-based real-time recycler map search',         'Phase 2'],
        ['Live scrap commodity market price API',           'Phase 2'],
        ['Reward / Green Points system for citizens',       'Phase 3'],
        ['Native Android / iOS mobile application',         'Phase 3'],
        ['Real IoT smart bin sensor integration',           'Phase 4'],
        ['Voice assistant / multilingual chatbot',          'Phase 4'],
    ],
    [9.5*cm, W-4*cm-9.5*cm]
)

story += sp(0.3)
story += hr()

# Requirement count summary box
summary_data = [
    [Paragraph('<b>Total Functional Requirements</b>', S('sk',fontName='Helvetica-Bold',
               fontSize=9,textColor=CG,leading=12)),
     Paragraph('26  (AI: 9 | Complaints: 8 | Recycler: 5 | Pickup: 3 | Dashboard/Bot: 5)',
               S('sv',fontName='Helvetica',fontSize=9,textColor=CB,leading=12))],
    [Paragraph('<b>Non-Functional Requirements</b>', S('sk2',fontName='Helvetica-Bold',
               fontSize=9,textColor=CG,leading=12)),
     Paragraph('14  (Performance: 6 | Security: 5 | Reliability: 4 | Usability: 4)',
               S('sv2',fontName='Helvetica',fontSize=9,textColor=CB,leading=12))],
    [Paragraph('<b>Database Tables</b>', S('sk3',fontName='Helvetica-Bold',
               fontSize=9,textColor=CG,leading=12)),
     Paragraph('5  (complaints, recyclers, pickup_requests, smart_bins, classification_log)',
               S('sv3',fontName='Helvetica',fontSize=9,textColor=CB,leading=12))],
    [Paragraph('<b>Key Use Cases</b>', S('sk4',fontName='Helvetica-Bold',
               fontSize=9,textColor=CG,leading=12)),
     Paragraph('9  use cases covering all primary user flows',
               S('sv4',fontName='Helvetica',fontSize=9,textColor=CB,leading=12))],
]
sum_tbl = Table(summary_data, colWidths=[5*cm, W-4*cm-5*cm])
sum_tbl.setStyle(TableStyle([
    ('ROWBACKGROUNDS',(0,0),(-1,-1),[CAL, CWH]),
    ('GRID',(0,0),(-1,-1),0.35,CTB),
    ('BOX',(0,0),(-1,-1),1.2,CG2),
    ('LINEAFTER',(0,0),(0,-1),1.2,CG2),
    ('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5),
    ('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),
]))
story.append(sum_tbl)

# ═══════════════════════════════════════════════════════════════════════════════
doc = SimpleDocTemplate(
    OUT,
    pagesize=A4,
    rightMargin=2*cm, leftMargin=2*cm,
    topMargin=1.6*cm, bottomMargin=1.6*cm,
    title='SRS – Smart Waste Management System',
)
doc.build(story, canvasmaker=NC)
sz = os.path.getsize(OUT)//1024
print(f'\n✅ SRS PDF generated!')
print(f'   File : {OUT}')
print(f'   Size : {sz} KB')
