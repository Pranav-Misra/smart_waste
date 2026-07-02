"""
Generate a PowerPoint presentation on the Tools & Models used
in the Smart Waste Management System.
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# ── Color Palette ──
BG_DARK    = RGBColor(0x0F, 0x17, 0x2A)   # Dark navy
BG_CARD    = RGBColor(0x1E, 0x29, 0x3B)   # Card background
ACCENT_GREEN  = RGBColor(0x10, 0xB9, 0x81)
ACCENT_BLUE   = RGBColor(0x3B, 0x82, 0xF6)
ACCENT_PURPLE = RGBColor(0x8B, 0x5C, 0xF6)
ACCENT_ORANGE = RGBColor(0xF5, 0x9E, 0x0B)
ACCENT_RED    = RGBColor(0xEF, 0x44, 0x44)
WHITE         = RGBColor(0xFF, 0xFF, 0xFF)
LIGHT_GRAY    = RGBColor(0x94, 0xA3, 0xB8)
MUTED         = RGBColor(0xCB, 0xD5, 0xE1)

prs = Presentation()
prs.slide_width  = Inches(13.333)
prs.slide_height = Inches(7.5)

# ─────────────────────────────────────────────
# Helper Functions
# ─────────────────────────────────────────────

def add_bg(slide, color=BG_DARK):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_gradient_bg(slide, color1=BG_DARK, color2=BG_CARD):
    bg = slide.background
    fill = bg.fill
    fill.gradient()
    fill.gradient_stops[0].color.rgb = color1
    fill.gradient_stops[0].position = 0.0
    fill.gradient_stops[1].color.rgb = color2
    fill.gradient_stops[1].position = 1.0

def add_textbox(slide, left, top, width, height, text, font_size=18, color=WHITE, bold=False, alignment=PP_ALIGN.LEFT, font_name="Calibri"):
    txBox = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = font_name
    p.alignment = alignment
    return txBox, tf

def add_paragraph(tf, text, font_size=16, color=MUTED, bold=False, space_before=Pt(6), space_after=Pt(2), font_name="Calibri"):
    p = tf.add_paragraph()
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = font_name
    p.space_before = space_before
    p.space_after = space_after
    return p

def add_rounded_rect(slide, left, top, width, height, fill_color=BG_CARD, border_color=None):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE,
        Inches(left), Inches(top), Inches(width), Inches(height)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    if border_color:
        shape.line.color.rgb = border_color
        shape.line.width = Pt(1.5)
    else:
        shape.line.fill.background()
    return shape

def add_accent_line(slide, left, top, width, color=ACCENT_GREEN):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(left), Inches(top), Inches(width), Inches(0.06)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    return shape


# ═══════════════════════════════════════════════
# SLIDE 1: TITLE SLIDE
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank
add_gradient_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)
add_accent_line(slide, 0, 0.08, 13.333, ACCENT_BLUE)

add_textbox(slide, 1.5, 1.5, 10, 1, "🏙️  Smart Waste Management System", 42, WHITE, True, PP_ALIGN.CENTER)
add_textbox(slide, 1.5, 2.7, 10, 0.8, "Tools, Technologies & AI Models", 30, ACCENT_GREEN, False, PP_ALIGN.CENTER)

# Subtitle card
add_rounded_rect(slide, 3.5, 4.0, 6.3, 1.8, BG_CARD, RGBColor(0x2D, 0x3A, 0x50))
add_textbox(slide, 3.8, 4.2, 5.7, 1.4,
    "A comprehensive overview of the tech stack powering\nreal-time IoT monitoring, AI waste classification,\nroute optimization & predictive analytics.",
    16, MUTED, False, PP_ALIGN.CENTER)

add_textbox(slide, 1, 6.6, 11.3, 0.5, "Shreya Sagar  •  Smart Waste Project  •  2026", 14, LIGHT_GRAY, False, PP_ALIGN.CENTER)


# ═══════════════════════════════════════════════
# SLIDE 2: TECH STACK OVERVIEW
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_BLUE)

add_textbox(slide, 0.8, 0.4, 11, 0.8, "Technology Stack Overview", 34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5, "Full-stack architecture: React frontend • Flask backend • TensorFlow AI", 16, LIGHT_GRAY)

# Frontend Card
add_rounded_rect(slide, 0.5, 1.9, 3.9, 5.0, BG_CARD, ACCENT_BLUE)
add_textbox(slide, 0.8, 2.1, 3.3, 0.5, "⚛️  Frontend", 22, ACCENT_BLUE, True)
_, tf = add_textbox(slide, 0.8, 2.7, 3.3, 4.0, "React 18 — UI framework", 14, MUTED)
add_paragraph(tf, "Vite 8 — Build tool & dev server", 14, MUTED)
add_paragraph(tf, "Leaflet.js — Interactive maps", 14, MUTED)
add_paragraph(tf, "Recharts — Data visualization", 14, MUTED)
add_paragraph(tf, "Axios — HTTP client", 14, MUTED)
add_paragraph(tf, "Lucide React — Icon library", 14, MUTED)
add_paragraph(tf, "Vanilla CSS — Custom styling", 14, MUTED)

# Backend Card
add_rounded_rect(slide, 4.7, 1.9, 3.9, 5.0, BG_CARD, ACCENT_GREEN)
add_textbox(slide, 5.0, 2.1, 3.3, 0.5, "🐍  Backend", 22, ACCENT_GREEN, True)
_, tf = add_textbox(slide, 5.0, 2.7, 3.3, 4.0, "Python 3 — Core language", 14, MUTED)
add_paragraph(tf, "Flask — REST API framework", 14, MUTED)
add_paragraph(tf, "Flask-CORS — Cross-origin support", 14, MUTED)
add_paragraph(tf, "Threading — IoT data simulation", 14, MUTED)
add_paragraph(tf, "OpenCV — Camera & image I/O", 14, MUTED)
add_paragraph(tf, "NumPy — Array computations", 14, MUTED)

# AI/ML Card
add_rounded_rect(slide, 8.9, 1.9, 3.9, 5.0, BG_CARD, ACCENT_PURPLE)
add_textbox(slide, 9.2, 2.1, 3.3, 0.5, "🤖  AI / ML", 22, ACCENT_PURPLE, True)
_, tf = add_textbox(slide, 9.2, 2.7, 3.3, 4.0, "TensorFlow / Keras — Framework", 14, MUTED)
add_paragraph(tf, "MobileNetV2 — Base CNN model", 14, MUTED)
add_paragraph(tf, "Transfer Learning — Training", 14, MUTED)
add_paragraph(tf, "ImageDataGenerator — Augmentation", 14, MUTED)
add_paragraph(tf, "OpenCV — Real-time inference", 14, MUTED)
add_paragraph(tf, "Greedy TSP — Route optimization", 14, MUTED)


# ═══════════════════════════════════════════════
# SLIDE 3: AI MODEL – MOBILENETV2
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_PURPLE)

add_textbox(slide, 0.8, 0.4, 11, 0.8, "AI Model: MobileNetV2 (Transfer Learning)", 34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5, "Lightweight CNN pre-trained on ImageNet, fine-tuned for waste classification", 16, LIGHT_GRAY)

# Architecture Card
add_rounded_rect(slide, 0.5, 1.9, 6.0, 5.0, BG_CARD, ACCENT_PURPLE)
add_textbox(slide, 0.8, 2.1, 5.4, 0.5, "📐  Model Architecture", 20, ACCENT_PURPLE, True)
_, tf = add_textbox(slide, 0.8, 2.8, 5.4, 4.0, "Base: MobileNetV2 (ImageNet weights)", 15, MUTED)
add_paragraph(tf, "→  GlobalAveragePooling2D", 15, MUTED)
add_paragraph(tf, "→  Dense(256, ReLU) + BatchNorm", 15, MUTED)
add_paragraph(tf, "→  Dropout(0.4)", 15, MUTED)
add_paragraph(tf, "→  Dense(128, ReLU) + Dropout(0.3)", 15, MUTED)
add_paragraph(tf, "→  Dense(2, Softmax)  [organic, recyclable]", 15, MUTED)
add_paragraph(tf, "", 8, MUTED)
add_paragraph(tf, "Input Shape: 224 × 224 × 3", 14, LIGHT_GRAY)
add_paragraph(tf, "Output: 2 classes — Organic, Recyclable", 14, LIGHT_GRAY)

# Training Card
add_rounded_rect(slide, 6.8, 1.9, 6.0, 5.0, BG_CARD, ACCENT_ORANGE)
add_textbox(slide, 7.1, 2.1, 5.4, 0.5, "🏋️  Training Strategy", 20, ACCENT_ORANGE, True)
_, tf = add_textbox(slide, 7.1, 2.8, 5.4, 4.0, "Two-Phase Transfer Learning:", 15, WHITE, True)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "Phase 1: Freeze base, train classification head", 14, MUTED)
add_paragraph(tf, "   • Learning Rate: 1e-3 (Adam)", 13, LIGHT_GRAY)
add_paragraph(tf, "   • 5 warm-up epochs", 13, LIGHT_GRAY)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "Phase 2: Unfreeze top-30 layers, fine-tune", 14, MUTED)
add_paragraph(tf, "   • Learning Rate: 1e-5 (Adam)", 13, LIGHT_GRAY)
add_paragraph(tf, "   • 15 epochs + EarlyStopping", 13, LIGHT_GRAY)
add_paragraph(tf, "   • ReduceLROnPlateau (factor=0.5)", 13, LIGHT_GRAY)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "Augmentation: rotation, shift, zoom, flip, brightness", 13, ACCENT_GREEN)


# ═══════════════════════════════════════════════
# SLIDE 4: COMPUTER VISION PIPELINE
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)

add_textbox(slide, 0.8, 0.4, 11, 0.8, "Computer Vision Pipeline", 34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5, "Real-time waste classification from USB camera feed to web dashboard", 16, LIGHT_GRAY)

# Pipeline Steps
steps = [
    ("📷  Camera Capture", "OpenCV VideoCapture\nUSB camera / DroidCam\n640 × 480 resolution", ACCENT_BLUE),
    ("🔄  Preprocessing", "BGR → RGB conversion\nResize to 224 × 224\nNormalize to [0, 1]", ACCENT_ORANGE),
    ("🧠  Model Inference", "MobileNetV2 prediction\nArgmax → class index\nConfidence threshold: 55%", ACCENT_PURPLE),
    ("🖥️  Visualization", "Bounding box overlay\nClass label + confidence\nFPS counter + MJPEG stream", ACCENT_GREEN),
]

for i, (title, desc, color) in enumerate(steps):
    left = 0.5 + i * 3.2
    add_rounded_rect(slide, left, 2.0, 2.9, 4.2, BG_CARD, color)
    add_textbox(slide, left + 0.2, 2.2, 2.5, 0.5, title, 17, color, True)
    lines = desc.split("\n")
    _, tf = add_textbox(slide, left + 0.2, 2.9, 2.5, 3.0, lines[0], 14, MUTED)
    for line in lines[1:]:
        add_paragraph(tf, line, 14, MUTED)

# Tools summary
add_rounded_rect(slide, 0.5, 6.4, 12.3, 0.7, BG_CARD)
add_textbox(slide, 0.8, 6.45, 11.7, 0.6,
    "Tools:  OpenCV  •  TensorFlow/Keras  •  NumPy  •  Flask MJPEG Streaming  •  DroidCam (USB Camera)",
    14, LIGHT_GRAY, False, PP_ALIGN.CENTER)


# ═══════════════════════════════════════════════
# SLIDE 5: SENSOR-BASED CLASSIFICATION + ROUTE OPTIMIZATION
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_ORANGE)

add_textbox(slide, 0.8, 0.4, 11, 0.8, "IoT Classification & Route Optimization", 34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5, "Sensor-driven waste classification + Greedy Nearest-Neighbor TSP for collection routes", 16, LIGHT_GRAY)

# Sensor Classification Card
add_rounded_rect(slide, 0.5, 1.9, 6.0, 4.8, BG_CARD, ACCENT_BLUE)
add_textbox(slide, 0.8, 2.1, 5.4, 0.5, "📡  Sensor-Based Classification", 20, ACCENT_BLUE, True)
_, tf = add_textbox(slide, 0.8, 2.8, 5.4, 3.5, "Rule-based classifier using simulated IoT data:", 14, WHITE)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "IF moisture > 60%  →  Biodegradable (wet waste)", 14, ACCENT_GREEN, True)
add_paragraph(tf, "IF gas > 400 ppm  →  Hazardous (toxic fumes)", 14, ACCENT_RED, True)
add_paragraph(tf, "ELSE  →  Recyclable (dry waste)", 14, ACCENT_BLUE, True)
add_paragraph(tf, "", 8, MUTED)
add_paragraph(tf, "Sensors: Moisture (%), Gas Level (ppm)", 13, LIGHT_GRAY)
add_paragraph(tf, "Real-time updates every 5 seconds via threading", 13, LIGHT_GRAY)

# Route Optimization Card
add_rounded_rect(slide, 6.8, 1.9, 6.0, 4.8, BG_CARD, ACCENT_GREEN)
add_textbox(slide, 7.1, 2.1, 5.4, 0.5, "🗺️  Route Optimization", 20, ACCENT_GREEN, True)
_, tf = add_textbox(slide, 7.1, 2.8, 5.4, 3.5, "Algorithm: Greedy Nearest-Neighbor TSP", 14, WHITE, True)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "1. Filter bins with fill_level ≥ 80%", 14, MUTED)
add_paragraph(tf, "2. Start from depot location", 14, MUTED)
add_paragraph(tf, "3. Visit nearest unvisited bin", 14, MUTED)
add_paragraph(tf, "4. Repeat until all bins visited", 14, MUTED)
add_paragraph(tf, "", 8, MUTED)
add_paragraph(tf, "Distance: Euclidean (prototype)", 13, LIGHT_GRAY)
add_paragraph(tf, "Displayed on Leaflet.js interactive map", 13, LIGHT_GRAY)


# ═══════════════════════════════════════════════
# SLIDE 6: PREDICTIVE ANALYTICS & CHATBOT
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_PURPLE)

add_textbox(slide, 0.8, 0.4, 11, 0.8, "Predictive Analytics & EcoBot Chatbot", 34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5, "Weather-aware waste forecasting + NLP-based conversational assistant", 16, LIGHT_GRAY)

# Predictive Analytics Card
add_rounded_rect(slide, 0.5, 1.9, 6.0, 5.0, BG_CARD, ACCENT_PURPLE)
add_textbox(slide, 0.8, 2.1, 5.4, 0.5, "📈  Predictive Waste Analytics", 20, ACCENT_PURPLE, True)
_, tf = add_textbox(slide, 0.8, 2.8, 5.4, 3.8, "Model: Moving Average + Trend Extrapolation", 14, WHITE, True)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "• 30 days of synthetic historical data", 14, MUTED)
add_paragraph(tf, "• Day-of-week patterns (weekend dip, Mon spike)", 14, MUTED)
add_paragraph(tf, "• Weather adjustment factors:", 14, MUTED)
add_paragraph(tf, "    Rainy: ×0.82  |  Stormy: ×0.65  |  Hot: ×1.12", 13, LIGHT_GRAY)
add_paragraph(tf, "• 7-day forecast with confidence scores", 14, MUTED)
add_paragraph(tf, "• Auto-calculates truck & schedule recommendations", 14, MUTED)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "Visualized via Recharts (AreaChart + BarChart)", 13, ACCENT_GREEN)

# EcoBot Card
add_rounded_rect(slide, 6.8, 1.9, 6.0, 5.0, BG_CARD, ACCENT_BLUE)
add_textbox(slide, 7.1, 2.1, 5.4, 0.5, "🤖  EcoBot Chatbot", 20, ACCENT_BLUE, True)
_, tf = add_textbox(slide, 7.1, 2.8, 5.4, 3.8, "Intent: Pattern-Matching NLP Engine", 14, WHITE, True)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "• Keyword-based intent classification", 14, MUTED)
add_paragraph(tf, "• Longest-match scoring for accuracy", 14, MUTED)
add_paragraph(tf, "• 10+ intents supported:", 14, MUTED)
add_paragraph(tf, "    Waste disposal, recycling, schedule,", 13, LIGHT_GRAY)
add_paragraph(tf, "    composting, e-waste, complaints, tips, etc.", 13, LIGHT_GRAY)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "• Rich markdown-formatted responses", 14, MUTED)
add_paragraph(tf, "• Fallback with suggested topics", 14, MUTED)
add_paragraph(tf, "", 6, MUTED)
add_paragraph(tf, "API: Flask POST /api/chatbot", 13, ACCENT_GREEN)


# ═══════════════════════════════════════════════
# SLIDE 7: VISUALIZATION & MAPPING TOOLS
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_BLUE)

add_textbox(slide, 0.8, 0.4, 11, 0.8, "Visualization & Mapping Tools", 34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5, "Interactive dashboards with real-time maps, charts, and monitoring", 16, LIGHT_GRAY)

tools = [
    ("🗺️  Leaflet.js", "Interactive Maps", [
        "OpenStreetMap tile layer",
        "Custom markers for bins & trucks",
        "Polyline routes with dash arrays",
        "Popup info windows",
        "Zoom & pan controls",
    ], ACCENT_GREEN),
    ("📊  Recharts", "Data Visualization", [
        "AreaChart — Waste trend + forecast",
        "BarChart — Category breakdown",
        "Custom tooltips & legends",
        "Gradient fills & smooth curves",
        "Responsive containers",
    ], ACCENT_BLUE),
    ("💎  Lucide React", "Icon System", [
        "30+ contextual icons used",
        "Truck, Trash, Map, Chart icons",
        "Alert & status indicators",
        "Weather condition icons",
        "Navigation & UI icons",
    ], ACCENT_PURPLE),
    ("🎨  Vanilla CSS", "Design System", [
        "Glassmorphism cards",
        "CSS custom properties (tokens)",
        "Gradient backgrounds",
        "Micro-animations & transitions",
        "Responsive grid layouts",
    ], ACCENT_ORANGE),
]

for i, (title, subtitle, items, color) in enumerate(tools):
    left = 0.5 + i * 3.2
    add_rounded_rect(slide, left, 2.0, 2.9, 4.8, BG_CARD, color)
    add_textbox(slide, left + 0.2, 2.15, 2.5, 0.4, title, 16, color, True)
    add_textbox(slide, left + 0.2, 2.55, 2.5, 0.3, subtitle, 12, LIGHT_GRAY)
    _, tf = add_textbox(slide, left + 0.2, 3.0, 2.5, 3.5, items[0], 13, MUTED)
    for item in items[1:]:
        add_paragraph(tf, item, 13, MUTED)


# ═══════════════════════════════════════════════
# SLIDE 8: SYSTEM ARCHITECTURE SUMMARY
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)

add_textbox(slide, 0.8, 0.4, 11, 0.8, "System Architecture Summary", 34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5, "End-to-end data flow from IoT sensors to user dashboard", 16, LIGHT_GRAY)

# Flow boxes
flow = [
    ("IoT Sensors\n(Simulated)", "Moisture, Gas,\nFill Level", ACCENT_BLUE),
    ("Flask Backend\n(REST API)", "Classification,\nRouting, Analytics", ACCENT_GREEN),
    ("AI / ML Models", "MobileNetV2,\nTSP, Forecasting", ACCENT_PURPLE),
    ("React Dashboard", "Maps, Charts,\nChatbot, Scanner", ACCENT_ORANGE),
]

for i, (title, desc, color) in enumerate(flow):
    left = 0.8 + i * 3.1
    add_rounded_rect(slide, left, 2.2, 2.7, 2.2, BG_CARD, color)
    add_textbox(slide, left + 0.15, 2.35, 2.4, 0.8, title, 16, color, True, PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.15, 3.3, 2.4, 0.8, desc, 13, MUTED, False, PP_ALIGN.CENTER)

# Arrow labels
for i in range(3):
    left = 3.65 + i * 3.1
    add_textbox(slide, left, 2.9, 0.5, 0.4, "→", 28, LIGHT_GRAY, True, PP_ALIGN.CENTER)

# Key features summary
add_rounded_rect(slide, 0.5, 4.8, 12.3, 2.2, BG_CARD)
add_textbox(slide, 0.8, 4.95, 11.7, 0.5, "🔑  Key Modules & Features", 20, WHITE, True)

_, tf = add_textbox(slide, 0.8, 5.5, 5.5, 1.3,
    "✅  City Analytics — Real-time IoT bin monitoring", 14, MUTED)
add_paragraph(tf, "✅  Truck Tracking — GPS fleet management on map", 14, MUTED)
add_paragraph(tf, "✅  Smart Recycling — Personalized tips + center locator", 14, MUTED)

_, tf = add_textbox(slide, 6.5, 5.5, 5.5, 1.3,
    "✅  Predictive Analytics — 7-day waste forecasting", 14, MUTED)
add_paragraph(tf, "✅  Live Scanner — CV waste classifier via camera", 14, MUTED)
add_paragraph(tf, "✅  EcoBot — Conversational assistant (10+ intents)", 14, MUTED)


# ═══════════════════════════════════════════════
# SLIDE 9: THANK YOU
# ═══════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_gradient_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)
add_accent_line(slide, 0, 0.08, 13.333, ACCENT_BLUE)

add_textbox(slide, 1.5, 2.2, 10, 1, "Thank You!", 48, WHITE, True, PP_ALIGN.CENTER)

add_rounded_rect(slide, 3.5, 3.5, 6.3, 2.0, BG_CARD, RGBColor(0x2D, 0x3A, 0x50))
add_textbox(slide, 3.8, 3.7, 5.7, 1.6,
    "Smart Waste Management System\n\nPowered by React • Flask • TensorFlow\nLeaflet.js • Recharts • OpenCV",
    16, MUTED, False, PP_ALIGN.CENTER)

add_textbox(slide, 1, 6.2, 11.3, 0.5, "Questions & Discussion", 22, ACCENT_GREEN, False, PP_ALIGN.CENTER)

# ── Save ──
output_path = r"c:\Users\Shreya Sagar\Desktop\smart_waste\SmartWaste_Tools_and_Models.pptx"
prs.save(output_path)
print(f"\n[OK] Presentation saved to: {output_path}")
print(f"     Total slides: {len(prs.slides)}")
