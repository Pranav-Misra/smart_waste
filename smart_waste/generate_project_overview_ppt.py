"""
Generate a PowerPoint presentation:
  "Smart Waste Management System — Why We Built It, How It Helps, and What Makes It Outstanding"

Covers:
  1. Title
  2. The Problem — Why Waste Management Needs Innovation
  3. Why We Chose This Project
  4. Our Solution — System Overview
  5. How It Is Useful — For Cities
  6. How It Is Useful — For Citizens & Environment
  7. Key Features That Make It Stand Out
  8. AI & Technology Edge
  9. Real-World Impact & Statistics
  10. Comparison with Traditional Systems
  11. Future Scope
  12. Thank You
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# ── Color Palette ──
BG_DARK       = RGBColor(0x0F, 0x17, 0x2A)
BG_CARD       = RGBColor(0x1E, 0x29, 0x3B)
BG_CARD_ALT   = RGBColor(0x16, 0x20, 0x33)
ACCENT_GREEN  = RGBColor(0x10, 0xB9, 0x81)
ACCENT_BLUE   = RGBColor(0x3B, 0x82, 0xF6)
ACCENT_PURPLE = RGBColor(0x8B, 0x5C, 0xF6)
ACCENT_ORANGE = RGBColor(0xF5, 0x9E, 0x0B)
ACCENT_RED    = RGBColor(0xEF, 0x44, 0x44)
ACCENT_TEAL   = RGBColor(0x14, 0xB8, 0xA6)
ACCENT_CYAN   = RGBColor(0x06, 0xB6, 0xD4)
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
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_gradient_bg(slide, color1=BG_DARK, color2=BG_CARD):
    fill = slide.background.fill
    fill.gradient()
    fill.gradient_stops[0].color.rgb = color1
    fill.gradient_stops[0].position = 0.0
    fill.gradient_stops[1].color.rgb = color2
    fill.gradient_stops[1].position = 1.0

def add_textbox(slide, left, top, width, height, text,
                font_size=18, color=WHITE, bold=False,
                alignment=PP_ALIGN.LEFT, font_name="Calibri"):
    txBox = slide.shapes.add_textbox(
        Inches(left), Inches(top), Inches(width), Inches(height)
    )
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

def add_paragraph(tf, text, font_size=16, color=MUTED, bold=False,
                  space_before=Pt(6), space_after=Pt(2), font_name="Calibri"):
    p = tf.add_paragraph()
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = font_name
    p.space_before = space_before
    p.space_after = space_after
    return p

def add_rounded_rect(slide, left, top, width, height,
                     fill_color=BG_CARD, border_color=None):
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

def add_circle(slide, left, top, size, fill_color):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.OVAL,
        Inches(left), Inches(top), Inches(size), Inches(size)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = fill_color
    shape.line.fill.background()
    return shape

def slide_number_badge(slide, num, total=12):
    add_textbox(slide, 12.2, 7.0, 1.0, 0.4,
                f"{num} / {total}", 11, LIGHT_GRAY, False, PP_ALIGN.RIGHT)


# ═══════════════════════════════════════════════════════
# SLIDE 1 — TITLE
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_gradient_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)
add_accent_line(slide, 0, 0.08, 13.333, ACCENT_BLUE)

add_textbox(slide, 1.5, 1.2, 10, 1,
            "🏙️  Smart Waste Management System",
            44, WHITE, True, PP_ALIGN.CENTER)
add_textbox(slide, 1.5, 2.5, 10, 0.8,
            "Why We Built It  •  How It Helps  •  What Makes It Outstanding",
            26, ACCENT_GREEN, False, PP_ALIGN.CENTER)

# Subtitle card
add_rounded_rect(slide, 2.8, 3.8, 7.7, 2.2, BG_CARD, RGBColor(0x2D, 0x3A, 0x50))
add_textbox(slide, 3.2, 4.0, 6.9, 0.6,
            "An AI-powered, IoT-integrated platform for smarter,",
            17, MUTED, False, PP_ALIGN.CENTER)
add_textbox(slide, 3.2, 4.5, 6.9, 0.6,
            "cleaner, and more sustainable cities.",
            17, MUTED, False, PP_ALIGN.CENTER)

# Feature pills
pills = [
    ("🤖 AI Classification", ACCENT_PURPLE),
    ("📡 IoT Sensors", ACCENT_BLUE),
    ("🗺️ Route Optimization", ACCENT_GREEN),
    ("📊 Predictive Analytics", ACCENT_ORANGE),
]
for i, (label, color) in enumerate(pills):
    x = 3.0 + i * 2.0
    add_rounded_rect(slide, x, 5.2, 1.85, 0.45, BG_CARD_ALT, color)
    add_textbox(slide, x + 0.05, 5.22, 1.75, 0.4, label, 10, color, True, PP_ALIGN.CENTER)

add_textbox(slide, 1, 6.6, 11.3, 0.5,
            "Shreya Sagar  •  Smart Waste Project  •  2026",
            14, LIGHT_GRAY, False, PP_ALIGN.CENTER)
slide_number_badge(slide, 1)


# ═══════════════════════════════════════════════════════
# SLIDE 2 — THE PROBLEM
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_RED)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "⚠️  The Problem — Why Waste Management Needs Innovation",
            32, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "Urban waste is growing faster than our ability to manage it",
            16, LIGHT_GRAY)

# Stat cards row
stats = [
    ("2.01 Billion", "Tonnes of municipal solid\nwaste generated globally\nper year (World Bank)", "🌍", ACCENT_RED),
    ("40%", "Of waste in developing\ncountries is improperly\nmanaged or dumped", "🚮", ACCENT_ORANGE),
    ("70%", "Of waste collection\ntrucks run inefficient,\nnon-optimized routes", "🚛", ACCENT_BLUE),
    ("₹1,500 Cr+", "Annual cost for Indian\nmunicipalities on\nwaste management", "💰", ACCENT_PURPLE),
]

for i, (big, desc, emoji, color) in enumerate(stats):
    left = 0.5 + i * 3.2
    add_rounded_rect(slide, left, 1.9, 2.9, 3.0, BG_CARD, color)
    add_textbox(slide, left + 0.2, 2.1, 2.5, 0.5, emoji, 28, color, False, PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.2, 2.7, 2.5, 0.6, big, 24, WHITE, True, PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.2, 3.5, 2.5, 1.2, desc, 13, MUTED, False, PP_ALIGN.CENTER)

# Pain points
add_rounded_rect(slide, 0.5, 5.2, 12.3, 1.9, BG_CARD)
add_textbox(slide, 0.8, 5.3, 11.7, 0.5, "🔴  Key Pain Points in Current Systems", 18, WHITE, True)
_, tf = add_textbox(slide, 0.8, 5.9, 5.5, 1.0,
    "•  No real-time visibility into bin fill levels", 14, MUTED)
add_paragraph(tf, "•  Manual, fixed-schedule collection causes overflow", 14, MUTED)
add_paragraph(tf, "•  No data-driven forecasting of waste generation", 14, MUTED)

_, tf = add_textbox(slide, 6.8, 5.9, 5.5, 1.0,
    "•  Citizens lack information on proper disposal", 14, MUTED)
add_paragraph(tf, "•  Hazardous waste mixed with general waste", 14, MUTED)
add_paragraph(tf, "•  High fuel costs due to unoptimized routes", 14, MUTED)

slide_number_badge(slide, 2)


# ═══════════════════════════════════════════════════════
# SLIDE 3 — WHY WE CHOSE THIS PROJECT
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_TEAL)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "💡  Why We Chose This Project",
            34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "Combining real-world impact with cutting-edge technology",
            16, LIGHT_GRAY)

reasons = [
    ("🌱", "Real-World Impact",
     "Waste management directly affects public\nhealth, environment, and quality of life.\nOur solution addresses a tangible urban\nchallenge affecting millions.",
     ACCENT_GREEN),
    ("🧠", "AI + IoT Convergence",
     "Combines Computer Vision (MobileNetV2),\nIoT sensor simulation, predictive analytics,\nand NLP — showcasing multi-domain\nAI integration skills.",
     ACCENT_PURPLE),
    ("📈", "Scalable & Future-Ready",
     "Built with modern full-stack architecture\n(React + Flask + TensorFlow) that can\nscale from prototype to production\nfor any smart city deployment.",
     ACCENT_BLUE),
    ("🎓", "Academic + Industry Value",
     "Covers key CSE concepts: ML, full-stack\nweb dev, data visualization, RESTful APIs,\nalgorithm design (TSP) — all in a\nmeaningful, demonstrable project.",
     ACCENT_ORANGE),
]

for i, (emoji, title, desc, color) in enumerate(reasons):
    left = 0.5 + i * 3.2
    add_rounded_rect(slide, left, 1.9, 2.9, 4.8, BG_CARD, color)
    add_textbox(slide, left + 0.2, 2.1, 2.5, 0.5, emoji, 32, color, False, PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.2, 2.7, 2.5, 0.5, title, 18, WHITE, True, PP_ALIGN.CENTER)
    add_accent_line(slide, left + 0.5, 3.3, 1.9, color)
    add_textbox(slide, left + 0.2, 3.5, 2.5, 3.0, desc, 13, MUTED, False, PP_ALIGN.CENTER)

slide_number_badge(slide, 3)


# ═══════════════════════════════════════════════════════
# SLIDE 4 — OUR SOLUTION OVERVIEW
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "🚀  Our Solution — System at a Glance",
            34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "A unified platform with 6 intelligent modules for end-to-end waste management",
            16, LIGHT_GRAY)

modules = [
    ("🏙️", "City Analytics", "Real-time IoT bin monitoring\nwith live fill levels, moisture\n& gas sensor data", ACCENT_BLUE),
    ("🚛", "Fleet Tracker", "GPS-based live truck tracking\nwith status, fuel monitoring\n& route visualization", ACCENT_GREEN),
    ("♻️", "Smart Recycling", "Personalized recycling tips,\ncreative reuse ideas &\nnearby center locator", ACCENT_TEAL),
    ("📊", "Predictive Analytics", "7-day waste forecast with\nweather impact analysis &\ntruck scheduling", ACCENT_PURPLE),
    ("📷", "Live AI Scanner", "Real-time MobileNetV2\nwaste classification from\ncamera feed", ACCENT_ORANGE),
    ("🤖", "EcoBot Chat", "NLP chatbot with 10+\nintents for waste disposal\nguidance & eco-tips", ACCENT_CYAN),
]

for i, (emoji, title, desc, color) in enumerate(modules):
    col = i % 3
    row = i // 3
    left = 0.5 + col * 4.2
    top = 1.9 + row * 2.6
    add_rounded_rect(slide, left, top, 3.9, 2.3, BG_CARD, color)
    add_textbox(slide, left + 0.2, top + 0.15, 0.5, 0.5, emoji, 24, color, False)
    add_textbox(slide, left + 0.7, top + 0.18, 2.8, 0.4, title, 18, WHITE, True)
    add_textbox(slide, left + 0.2, top + 0.7, 3.5, 1.5, desc, 13, MUTED)

slide_number_badge(slide, 4)


# ═══════════════════════════════════════════════════════
# SLIDE 5 — HOW IT IS USEFUL (CITIES & MUNICIPALITIES)
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_BLUE)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "🏛️  How It Is Useful — For Cities & Municipalities",
            32, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "Transforming waste operations from reactive to intelligent",
            16, LIGHT_GRAY)

benefits_city = [
    ("💰", "Cost Reduction",
     "Optimized collection routes reduce fuel\nconsumption by up to 30%. No more\nunnecessary trips to half-empty bins.",
     ACCENT_GREEN),
    ("📡", "Real-Time Monitoring",
     "Live IoT dashboard with sensor data\n(fill level, moisture, gas) replaces\nmanual inspections across the city.",
     ACCENT_BLUE),
    ("⚡", "Faster Response",
     "Automatic alerts when bins exceed 80%\nor hazardous gases detected — enabling\nimmediate dispatch & action.",
     ACCENT_ORANGE),
]

for i, (emoji, title, desc, color) in enumerate(benefits_city):
    left = 0.5 + i * 4.2
    add_rounded_rect(slide, left, 1.9, 3.9, 2.8, BG_CARD, color)
    add_textbox(slide, left + 0.2, 2.05, 0.5, 0.5, emoji, 26, color)
    add_textbox(slide, left + 0.7, 2.1, 3.0, 0.4, title, 19, WHITE, True)
    add_textbox(slide, left + 0.2, 2.7, 3.5, 1.8, desc, 14, MUTED)

benefits_ops = [
    ("🗺️", "Smart Route Planning",
     "Greedy Nearest-Neighbor TSP algorithm\nfinds optimal collection paths — prioritizing\nonly bins that actually need emptying.",
     ACCENT_PURPLE),
    ("📈", "Predictive Scheduling",
     "AI forecasts next 7 days of waste\ngeneration with weather adjustments,\nauto-recommending trucks & timing.",
     ACCENT_TEAL),
    ("🛡️", "Hazard Detection",
     "Automatic classification of hazardous\nwaste via gas sensors prevents mixing\nwith general waste — protecting workers.",
     ACCENT_RED),
]

for i, (emoji, title, desc, color) in enumerate(benefits_ops):
    left = 0.5 + i * 4.2
    add_rounded_rect(slide, left, 5.0, 3.9, 2.2, BG_CARD, color)
    add_textbox(slide, left + 0.2, 5.1, 0.5, 0.5, emoji, 24, color)
    add_textbox(slide, left + 0.7, 5.15, 3.0, 0.4, title, 17, WHITE, True)
    add_textbox(slide, left + 0.2, 5.65, 3.5, 1.4, desc, 13, MUTED)

slide_number_badge(slide, 5)


# ═══════════════════════════════════════════════════════
# SLIDE 6 — HOW IT IS USEFUL (CITIZENS & ENVIRONMENT)
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "🌍  How It Is Useful — For Citizens & the Environment",
            32, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "Empowering individuals to make greener choices every day",
            16, LIGHT_GRAY)

# Left column — Citizen benefits
add_rounded_rect(slide, 0.5, 1.9, 6.0, 5.0, BG_CARD, ACCENT_GREEN)
add_textbox(slide, 0.8, 2.1, 5.4, 0.5, "👤  For Citizens", 22, ACCENT_GREEN, True)
_, tf = add_textbox(slide, 0.8, 2.8, 5.4, 4.0,
    "📷  Instant Waste Classification", 15, WHITE, True)
add_paragraph(tf, "    Point your camera — AI tells you if it's organic or recyclable", 13, MUTED)
add_paragraph(tf, "", 8)
add_paragraph(tf, "♻️  Personalized Recycling Tips", 15, WHITE, True)
add_paragraph(tf, "    Get step-by-step guidance for plastic, glass, paper, metal, etc.", 13, MUTED)
add_paragraph(tf, "", 8)
add_paragraph(tf, "🗺️  Find Recycling Centers", 15, WHITE, True)
add_paragraph(tf, "    Interactive map shows nearest centers with hours & accepted items", 13, MUTED)
add_paragraph(tf, "", 8)
add_paragraph(tf, "🤖  24/7 EcoBot Assistant", 15, WHITE, True)
add_paragraph(tf, "    Chat anytime for disposal guidance, composting tips, & eco-facts", 13, MUTED)

# Right column — Environmental impact
add_rounded_rect(slide, 6.8, 1.9, 6.0, 5.0, BG_CARD, ACCENT_TEAL)
add_textbox(slide, 7.1, 2.1, 5.4, 0.5, "🌿  For the Environment", 22, ACCENT_TEAL, True)
_, tf = add_textbox(slide, 7.1, 2.8, 5.4, 4.0,
    "🔽  Reduced Landfill Waste", 15, WHITE, True)
add_paragraph(tf, "    Better sorting = more recycling = less in landfills", 13, MUTED)
add_paragraph(tf, "", 8)
add_paragraph(tf, "🚗  Lower Carbon Emissions", 15, WHITE, True)
add_paragraph(tf, "    Optimized routes mean fewer truck-miles & less fuel burned", 13, MUTED)
add_paragraph(tf, "", 8)
add_paragraph(tf, "⚠️  Hazardous Waste Containment", 15, WHITE, True)
add_paragraph(tf, "    Early detection prevents toxic contamination of soil & water", 13, MUTED)
add_paragraph(tf, "", 8)
add_paragraph(tf, "📊  Data-Driven Green Policies", 15, WHITE, True)
add_paragraph(tf, "    Analytics enable evidence-based sustainability planning", 13, MUTED)

slide_number_badge(slide, 6)


# ═══════════════════════════════════════════════════════
# SLIDE 7 — WHAT MAKES IT STAND OUT
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_PURPLE)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "⭐  What Makes Our System Stand Out",
            34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "Beyond a typical project — here's what makes it exceptional",
            16, LIGHT_GRAY)

standout = [
    ("1", "Multi-AI Integration",
     "Not just one AI model — we combine\nComputer Vision (MobileNetV2), NLP\n(EcoBot), Predictive Analytics, and\nRule-Based IoT classification in a\nsingle unified platform.",
     ACCENT_PURPLE),
    ("2", "Real-Time Everything",
     "Live sensor data every 5 seconds,\nlive camera classification, live truck\ntracking, live route updates — not\nbatch processing, but true\nreal-time intelligence.",
     ACCENT_GREEN),
    ("3", "Beautiful, Production-Ready UI",
     "Glassmorphism design, smooth\nanimations, interactive maps, and\nresponsive charts — this isn't a\nprototype, it looks and feels\nlike a real product.",
     ACCENT_BLUE),
    ("4", "End-to-End Solution",
     "From IoT sensors → backend\nprocessing → AI inference → route\noptimization → user dashboard —\ncomplete data pipeline, not just\na standalone feature.",
     ACCENT_ORANGE),
]

for i, (num, title, desc, color) in enumerate(standout):
    left = 0.5 + i * 3.2
    add_rounded_rect(slide, left, 1.9, 2.9, 5.0, BG_CARD, color)
    # Number circle
    add_circle(slide, left + 1.05, 2.1, 0.7, color)
    add_textbox(slide, left + 1.05, 2.15, 0.7, 0.6, num, 22, WHITE, True, PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.2, 3.0, 2.5, 0.5, title, 17, WHITE, True, PP_ALIGN.CENTER)
    add_accent_line(slide, left + 0.5, 3.55, 1.9, color)
    add_textbox(slide, left + 0.2, 3.7, 2.5, 3.0, desc, 13, MUTED, False, PP_ALIGN.CENTER)

slide_number_badge(slide, 7)


# ═══════════════════════════════════════════════════════
# SLIDE 8 — AI & TECHNOLOGY EDGE
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_CYAN)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "🧠  AI & Technology Edge",
            34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "The intelligent technologies powering our competitive advantage",
            16, LIGHT_GRAY)

# MobileNetV2 card (left)
add_rounded_rect(slide, 0.5, 1.9, 4.0, 5.0, BG_CARD, ACCENT_PURPLE)
add_textbox(slide, 0.8, 2.1, 3.4, 0.5, "📷  Computer Vision", 20, ACCENT_PURPLE, True)
_, tf = add_textbox(slide, 0.8, 2.7, 3.4, 4.0,
    "Model: MobileNetV2", 14, WHITE, True)
add_paragraph(tf, "• Pre-trained on ImageNet", 13, MUTED)
add_paragraph(tf, "• Transfer Learning (2-phase)", 13, MUTED)
add_paragraph(tf, "• Fine-tuned for waste classes", 13, MUTED)
add_paragraph(tf, "• Real-time camera inference", 13, MUTED)
add_paragraph(tf, "", 6)
add_paragraph(tf, "Why MobileNetV2?", 14, ACCENT_PURPLE, True)
add_paragraph(tf, "• Lightweight — runs on edge", 13, MUTED)
add_paragraph(tf, "• Fast — real-time on CPU", 13, MUTED)
add_paragraph(tf, "• Accurate — inverted residuals", 13, MUTED)

# IoT + Classification card (center)
add_rounded_rect(slide, 4.7, 1.9, 4.0, 5.0, BG_CARD, ACCENT_BLUE)
add_textbox(slide, 5.0, 2.1, 3.4, 0.5, "📡  IoT Intelligence", 20, ACCENT_BLUE, True)
_, tf = add_textbox(slide, 5.0, 2.7, 3.4, 4.0,
    "Simulated Smart Sensors:", 14, WHITE, True)
add_paragraph(tf, "• Moisture sensor (% humidity)", 13, MUTED)
add_paragraph(tf, "• Gas sensor (ppm levels)", 13, MUTED)
add_paragraph(tf, "• Fill level (ultrasonic sim)", 13, MUTED)
add_paragraph(tf, "• Multi-threaded 5s updates", 13, MUTED)
add_paragraph(tf, "", 6)
add_paragraph(tf, "Smart Classification Rules:", 14, ACCENT_BLUE, True)
add_paragraph(tf, "• Moisture > 60% → Biodegradable", 13, ACCENT_GREEN)
add_paragraph(tf, "• Gas > 400 ppm → Hazardous", 13, ACCENT_RED)
add_paragraph(tf, "• Otherwise → Recyclable", 13, ACCENT_BLUE)

# Route + Analytics card (right)
add_rounded_rect(slide, 8.9, 1.9, 4.0, 5.0, BG_CARD, ACCENT_ORANGE)
add_textbox(slide, 9.2, 2.1, 3.4, 0.5, "🧮  Smart Algorithms", 20, ACCENT_ORANGE, True)
_, tf = add_textbox(slide, 9.2, 2.7, 3.4, 4.0,
    "Route Optimization:", 14, WHITE, True)
add_paragraph(tf, "• Greedy Nearest-Neighbor TSP", 13, MUTED)
add_paragraph(tf, "• Only visits bins ≥ 80% full", 13, MUTED)
add_paragraph(tf, "• Euclidean distance metric", 13, MUTED)
add_paragraph(tf, "", 6)
add_paragraph(tf, "Predictive Analytics:", 14, ACCENT_ORANGE, True)
add_paragraph(tf, "• Moving avg + trend extrapolation", 13, MUTED)
add_paragraph(tf, "• Day-of-week pattern analysis", 13, MUTED)
add_paragraph(tf, "• Weather adjustment factors", 13, MUTED)
add_paragraph(tf, "• 7-day forecast + scheduling", 13, MUTED)

slide_number_badge(slide, 8)


# ═══════════════════════════════════════════════════════
# SLIDE 9 — REAL-WORLD IMPACT
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "📊  Projected Real-World Impact",
            34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "What a smart waste system like ours can achieve when deployed at city scale",
            16, LIGHT_GRAY)

impacts = [
    ("30%", "Fuel Savings", "Optimized routes reduce\nunnecessary truck trips\nand fuel consumption", ACCENT_GREEN),
    ("50%", "Fewer Overflows", "Real-time monitoring\nprevents bin overflow\nbefore it happens", ACCENT_BLUE),
    ("25%", "Higher Recycling", "AI classification +\nrecycling tips increase\nwaste diversion rates", ACCENT_TEAL),
    ("40%", "Faster Response", "Automated alerts cut\nresponse time to\nhazardous situations", ACCENT_ORANGE),
]

for i, (pct, title, desc, color) in enumerate(impacts):
    left = 0.5 + i * 3.2
    add_rounded_rect(slide, left, 1.9, 2.9, 3.4, BG_CARD, color)
    add_textbox(slide, left + 0.2, 2.1, 2.5, 0.8, pct, 42, color, True, PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.2, 3.0, 2.5, 0.4, title, 18, WHITE, True, PP_ALIGN.CENTER)
    add_accent_line(slide, left + 0.5, 3.5, 1.9, color)
    add_textbox(slide, left + 0.2, 3.65, 2.5, 1.4, desc, 13, MUTED, False, PP_ALIGN.CENTER)

# SDG alignment card
add_rounded_rect(slide, 0.5, 5.6, 12.3, 1.5, BG_CARD, ACCENT_TEAL)
add_textbox(slide, 0.8, 5.7, 11.7, 0.5, "🎯  UN Sustainable Development Goals Alignment", 18, WHITE, True)
_, tf = add_textbox(slide, 0.8, 6.2, 11.7, 0.8,
    "SDG 11: Sustainable Cities  •  SDG 12: Responsible Consumption  •  SDG 13: Climate Action  •  SDG 9: Industry & Innovation",
    15, ACCENT_TEAL, False, PP_ALIGN.CENTER)

slide_number_badge(slide, 9)


# ═══════════════════════════════════════════════════════
# SLIDE 10 — COMPARISON WITH TRADITIONAL SYSTEMS
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_ORANGE)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "⚖️  Traditional vs. Our Smart System",
            34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "A clear comparison showing the quantum leap in waste management capabilities",
            16, LIGHT_GRAY)

# Table header
add_rounded_rect(slide, 0.5, 1.9, 4.0, 0.6, ACCENT_ORANGE)
add_textbox(slide, 0.6, 1.93, 3.8, 0.5, "Feature", 16, WHITE, True, PP_ALIGN.CENTER)
add_rounded_rect(slide, 4.5, 1.9, 4.2, 0.6, RGBColor(0x6B, 0x72, 0x80))
add_textbox(slide, 4.6, 1.93, 4.0, 0.5, "❌  Traditional System", 14, WHITE, True, PP_ALIGN.CENTER)
add_rounded_rect(slide, 8.7, 1.9, 4.1, 0.6, ACCENT_GREEN)
add_textbox(slide, 8.8, 1.93, 3.9, 0.5, "✅  Our Smart System", 14, WHITE, True, PP_ALIGN.CENTER)

rows = [
    ("Monitoring", "Manual inspection", "Real-time IoT sensors"),
    ("Collection Schedule", "Fixed daily/weekly", "AI-predicted, on-demand"),
    ("Route Planning", "Driver's judgment", "TSP-optimized routes"),
    ("Waste Classification", "Visual guess by worker", "MobileNetV2 AI + sensors"),
    ("Hazard Detection", "After-the-fact reports", "Instant gas-level alerts"),
    ("Citizen Engagement", "None / complaints only", "EcoBot + recycling tips"),
    ("Analytics", "Monthly manual reports", "Real-time dashboards"),
    ("Forecasting", "None", "7-day weather-aware predictions"),
]

for i, (feature, trad, smart) in enumerate(rows):
    top = 2.6 + i * 0.55
    bg = BG_CARD if i % 2 == 0 else BG_CARD_ALT
    add_rounded_rect(slide, 0.5, top, 4.0, 0.5, bg)
    add_textbox(slide, 0.7, top + 0.05, 3.6, 0.4, feature, 13, WHITE, True, PP_ALIGN.LEFT)
    add_rounded_rect(slide, 4.5, top, 4.2, 0.5, bg)
    add_textbox(slide, 4.7, top + 0.05, 3.8, 0.4, trad, 12, LIGHT_GRAY, False, PP_ALIGN.CENTER)
    add_rounded_rect(slide, 8.7, top, 4.1, 0.5, bg)
    add_textbox(slide, 8.9, top + 0.05, 3.7, 0.4, smart, 12, ACCENT_GREEN, True, PP_ALIGN.CENTER)

slide_number_badge(slide, 10)


# ═══════════════════════════════════════════════════════
# SLIDE 11 — FUTURE SCOPE
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_PURPLE)

add_textbox(slide, 0.8, 0.4, 11, 0.8,
            "🔮  Future Scope & Enhancements",
            34, WHITE, True)
add_textbox(slide, 0.8, 1.1, 11, 0.5,
            "Where this project can go from the current implementation",
            16, LIGHT_GRAY)

futures = [
    ("🔧", "Hardware IoT", "Phase 1",
     "Integrate real Arduino / Raspberry Pi\nsensors instead of simulated data.\nAdd LoRaWAN for long-range connectivity.",
     ACCENT_BLUE),
    ("📱", "Mobile App", "Phase 2",
     "Cross-platform React Native app\nfor citizens to scan waste, find\ncenters, and report issues on the go.",
     ACCENT_GREEN),
    ("🧠", "Advanced ML", "Phase 3",
     "LSTM / Prophet for time-series\nprediction. YOLO for multi-object\ndetection in waste streams.",
     ACCENT_PURPLE),
    ("☁️", "Cloud Deployment", "Phase 4",
     "Deploy on AWS/GCP with real\ndatabase (PostgreSQL), user auth,\nand multi-city support.",
     ACCENT_ORANGE),
]

for i, (emoji, title, phase, desc, color) in enumerate(futures):
    left = 0.5 + i * 3.2
    add_rounded_rect(slide, left, 1.9, 2.9, 4.0, BG_CARD, color)
    add_textbox(slide, left + 0.2, 2.05, 2.5, 0.4, emoji, 28, color, False, PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.2, 2.5, 2.5, 0.4, title, 18, WHITE, True, PP_ALIGN.CENTER)
    add_rounded_rect(slide, left + 0.8, 3.0, 1.3, 0.35, color)
    add_textbox(slide, left + 0.8, 3.02, 1.3, 0.3, phase, 11, WHITE, True, PP_ALIGN.CENTER)
    add_textbox(slide, left + 0.2, 3.5, 2.5, 2.2, desc, 13, MUTED, False, PP_ALIGN.CENTER)

# Bottom vision card
add_rounded_rect(slide, 0.5, 6.1, 12.3, 1.0, BG_CARD, ACCENT_PURPLE)
add_textbox(slide, 0.8, 6.2, 11.7, 0.8,
    "🌟  Vision: From a college project to a deployable Smart City module that can serve any municipality in India and beyond.",
    15, ACCENT_PURPLE, False, PP_ALIGN.CENTER)

slide_number_badge(slide, 11)


# ═══════════════════════════════════════════════════════
# SLIDE 12 — THANK YOU
# ═══════════════════════════════════════════════════════
slide = prs.slides.add_slide(prs.slide_layouts[6])
add_gradient_bg(slide)
add_accent_line(slide, 0, 0, 13.333, ACCENT_GREEN)
add_accent_line(slide, 0, 0.08, 13.333, ACCENT_BLUE)

add_textbox(slide, 1.5, 1.5, 10, 1,
            "Thank You!", 52, WHITE, True, PP_ALIGN.CENTER)
add_textbox(slide, 1.5, 2.7, 10, 0.8,
            "Smart Waste Management System",
            28, ACCENT_GREEN, False, PP_ALIGN.CENTER)

# Summary card
add_rounded_rect(slide, 2.5, 3.8, 8.3, 2.5, BG_CARD, RGBColor(0x2D, 0x3A, 0x50))
_, tf = add_textbox(slide, 2.9, 4.0, 7.5, 0.5,
    "🌱  Why?  — Solving a critical urban challenge with technology", 15, MUTED)
add_paragraph(tf, "", 6)
add_paragraph(tf, "🚀  How?  — AI + IoT + Full-Stack Web for end-to-end solution", 15, MUTED)
add_paragraph(tf, "", 6)
add_paragraph(tf, "⭐  What?  — Multi-AI, real-time, production-grade, scalable system", 15, MUTED)

# Tech stack footer
add_textbox(slide, 1, 6.7, 11.3, 0.5,
    "Powered by   React  •  Flask  •  TensorFlow  •  MobileNetV2  •  Leaflet.js  •  Recharts  •  OpenCV",
    14, LIGHT_GRAY, False, PP_ALIGN.CENTER)

add_textbox(slide, 4, 7.1, 5.3, 0.4,
            "Questions & Discussion",
            22, ACCENT_GREEN, False, PP_ALIGN.CENTER)

slide_number_badge(slide, 12)


# ── Save ──
output_path = r"c:\Users\Shreya Sagar\Desktop\smart_waste\SmartWaste_Project_Overview.pptx"
prs.save(output_path)
print(f"\n[OK]  Presentation saved to: {output_path}")
print(f"   Total slides: {len(prs.slides)}")
print(f"\n   Slide 1:  Title")
print(f"   Slide 2:  The Problem")
print(f"   Slide 3:  Why We Chose This Project")
print(f"   Slide 4:  Our Solution Overview")
print(f"   Slide 5:  Useful for Cities")
print(f"   Slide 6:  Useful for Citizens & Environment")
print(f"   Slide 7:  What Makes It Stand Out")
print(f"   Slide 8:  AI & Technology Edge")
print(f"   Slide 9:  Real-World Impact")
print(f"   Slide 10: Traditional vs Smart Comparison")
print(f"   Slide 11: Future Scope")
print(f"   Slide 12: Thank You")
