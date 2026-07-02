"""
generate_ppt.py – Smart Waste Management System MCA Project Presentation
Generates a professional 12-slide PowerPoint (.pptx) with green eco theme.
"""
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt
from pptx.enum.dml import MSO_THEME_COLOR
import pptx.oxml.ns as nsmap
from lxml import etree
import copy, os

# ── Color Palette ──────────────────────────────────────────────────────────────
C_DARK_GREEN  = RGBColor(0x0d, 0x47, 0x2f)   # Deep forest green (backgrounds)
C_MID_GREEN   = RGBColor(0x1a, 0x7a, 0x4a)   # Medium green (headers)
C_LIGHT_GREEN = RGBColor(0x4c, 0xaf, 0x71)   # Light green (accents)
C_EMERALD     = RGBColor(0x00, 0xc8, 0x7a)   # Emerald (highlights)
C_WHITE       = RGBColor(0xff, 0xff, 0xff)
C_OFF_WHITE   = RGBColor(0xf0, 0xf7, 0xf4)
C_DARK_TEXT   = RGBColor(0x1a, 0x2d, 0x23)
C_GRAY        = RGBColor(0x55, 0x66, 0x5e)
C_GOLD        = RGBColor(0xf5, 0xa6, 0x23)
C_LIGHT_BLUE  = RGBColor(0xe8, 0xf5, 0xee)
C_BOX_BG      = RGBColor(0xe8, 0xf5, 0xee)
C_ACCENT_RED  = RGBColor(0xe5, 0x53, 0x3c)

W  = Inches(13.33)   # Widescreen 16:9
H  = Inches(7.5)

OUT = os.path.join(os.path.dirname(__file__), 'Smart_Waste_Management_MCA_PPT.pptx')

prs = Presentation()
prs.slide_width  = W
prs.slide_height = H

BLANK = prs.slide_layouts[6]  # Completely blank

# ═══════════════════════════════════════════════════════════════════════════════
# Helper functions
# ═══════════════════════════════════════════════════════════════════════════════
def add_rect(slide, left, top, width, height, fill=None, line=None, line_width=None):
    shape = slide.shapes.add_shape(
        pptx.util.MSO_AUTO_SHAPE_TYPE if False else 1,  # MSO_SHAPE_TYPE.RECTANGLE
        left, top, width, height
    )
    shape.line.fill.background() if line is None else None
    if fill:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill
    else:
        shape.fill.background()
    if line:
        shape.line.color.rgb = line
        if line_width:
            shape.line.width = line_width
    else:
        shape.line.fill.background()
    return shape

def add_text(slide, text, left, top, width, height,
             font_size=24, bold=False, color=C_WHITE,
             align=PP_ALIGN.LEFT, wrap=True, font_name='Calibri'):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = wrap
    tf.auto_size = None
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(font_size)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = font_name
    return txBox

def add_textbox_multiline(slide, lines, left, top, width, height,
                          font_size=20, bold=False, color=C_DARK_TEXT,
                          align=PP_ALIGN.LEFT, font_name='Calibri',
                          line_spacing=None):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    for i, (line_text, line_bold, line_size, line_color) in enumerate(lines):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        p.alignment = align
        if line_spacing:
            p.line_spacing = line_spacing
        if line_text == '':
            p.add_run().text = ''
            continue
        run = p.add_run()
        run.text = line_text
        run.font.size = Pt(line_size or font_size)
        run.font.bold = line_bold if line_bold is not None else bold
        run.font.color.rgb = line_color or color
        run.font.name = font_name
    return txBox

def add_bullet(slide, items, left, top, width, height,
               font_size=20, color=C_DARK_TEXT, bullet_color=C_MID_GREEN,
               font_name='Calibri', spacing=1.15):
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        if i == 0:
            p = tf.paragraphs[0]
        else:
            p = tf.add_paragraph()
        p.alignment = PP_ALIGN.LEFT
        # bullet indicator
        run = p.add_run()
        run.text = '● '
        run.font.size = Pt(font_size - 2)
        run.font.color.rgb = bullet_color
        run.font.name = font_name
        run2 = p.add_run()
        run2.text = item
        run2.font.size = Pt(font_size)
        run2.font.color.rgb = color
        run2.font.name = font_name
    return txBox

def add_slide_header(slide, title, subtitle=None, accent_line=True):
    """Green header bar at top."""
    # Full-width header bar
    bar = add_rect(slide, 0, 0, W, Inches(1.35), fill=C_DARK_GREEN)
    # Accent stripe
    add_rect(slide, 0, Inches(1.35), W, Inches(0.07), fill=C_EMERALD)
    # Title
    add_text(slide, title,
             Inches(0.5), Inches(0.18), Inches(12), Inches(0.85),
             font_size=36, bold=True, color=C_WHITE,
             align=PP_ALIGN.LEFT, font_name='Calibri')
    if subtitle:
        add_text(slide, subtitle,
                 Inches(0.5), Inches(0.9), Inches(12), Inches(0.45),
                 font_size=18, bold=False, color=C_EMERALD,
                 align=PP_ALIGN.LEFT, font_name='Calibri')
    # Slide bg
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = C_OFF_WHITE

def add_footer(slide, slide_num, total=12):
    """Bottom footer bar."""
    add_rect(slide, 0, H - Inches(0.38), W, Inches(0.38), fill=C_DARK_GREEN)
    add_text(slide, 'Smart Waste Management System  |  MCA Project',
             Inches(0.3), H - Inches(0.36), Inches(9), Inches(0.36),
             font_size=11, color=RGBColor(0xaa, 0xdd, 0xbb), font_name='Calibri')
    add_text(slide, f'{slide_num} / {total}',
             Inches(12.3), H - Inches(0.36), Inches(0.8), Inches(0.36),
             font_size=11, color=C_EMERALD, align=PP_ALIGN.RIGHT, font_name='Calibri')

def icon_box(slide, emoji, label, left, top, w, h,
             bg=C_MID_GREEN, text_color=C_WHITE, font_size=14):
    """Small card with emoji + label."""
    r = add_rect(slide, left, top, w, h, fill=bg)
    r.line.color.rgb = C_LIGHT_GREEN
    r.line.width = Pt(0.75)
    # round corners via xml
    # emoji
    add_text(slide, emoji, left, top + Inches(0.05),
             w, Inches(0.55), font_size=28, align=PP_ALIGN.CENTER, color=C_WHITE)
    add_text(slide, label, left, top + Inches(0.58),
             w, h - Inches(0.58), font_size=font_size, bold=True,
             align=PP_ALIGN.CENTER, color=text_color)

def arrow_down(slide, cx, top, length=Inches(0.4)):
    """Vertical down arrow."""
    add_rect(slide, cx - Inches(0.04), top, Inches(0.08), length, fill=C_EMERALD)
    # arrowhead as triangle-ish shape
    # Use a small rect as approximation
    add_rect(slide, cx - Inches(0.1), top + length - Inches(0.01),
             Inches(0.2), Inches(0.14), fill=C_EMERALD)

def flow_box(slide, text, left, top, width=Inches(2.4), height=Inches(0.55),
             bg=C_MID_GREEN, text_color=C_WHITE, font_size=15, bold=True,
             emoji=''):
    r = add_rect(slide, left, top, width, height, fill=bg)
    r.line.color.rgb = C_LIGHT_GREEN
    r.line.width = Pt(0.75)
    add_text(slide, f'{emoji}  {text}' if emoji else text,
             left + Inches(0.1), top + Inches(0.07),
             width - Inches(0.2), height - Inches(0.1),
             font_size=font_size, bold=bold, color=text_color,
             align=PP_ALIGN.CENTER)

def add_notes(slide, notes_text):
    """Add speaker notes to slide."""
    notes_slide = slide.notes_slide
    tf = notes_slide.notes_text_frame
    tf.text = notes_text

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 1 – Title
# ═══════════════════════════════════════════════════════════════════════════════
s1 = prs.slides.add_slide(BLANK)
s1.background.fill.solid()
s1.background.fill.fore_color.rgb = C_DARK_GREEN

# Left green strip
add_rect(s1, 0, 0, Inches(0.5), H, fill=C_EMERALD)

# Decorative circles
for cx, cy, r_inch, alpha in [
    (Inches(10.5), Inches(1.5), Inches(2.8), C_MID_GREEN),
    (Inches(12.2), Inches(5.5), Inches(1.8), RGBColor(0x0a, 0x3d, 0x28)),
    (Inches(11.8), Inches(2.8), Inches(1.2), RGBColor(0x15, 0x5c, 0x3a)),
]:
    circ = s1.shapes.add_shape(9, cx - Inches(r_inch/2), cy - Inches(r_inch/2),
                                Inches(r_inch), Inches(r_inch))
    circ.fill.solid(); circ.fill.fore_color.rgb = alpha
    circ.line.fill.background()

# Leaf emoji large
add_text(s1, '♻️', Inches(0.8), Inches(0.5), Inches(3), Inches(1.2),
         font_size=54, align=PP_ALIGN.LEFT)

# Main title
add_text(s1, 'Smart Waste', Inches(0.8), Inches(1.4), Inches(9), Inches(1.3),
         font_size=62, bold=True, color=C_WHITE, font_name='Calibri')
add_text(s1, 'Management System', Inches(0.8), Inches(2.5), Inches(9), Inches(1.0),
         font_size=62, bold=True, color=C_EMERALD, font_name='Calibri')

# Divider line
add_rect(s1, Inches(0.8), Inches(3.62), Inches(6), Inches(0.04), fill=C_LIGHT_GREEN)

# Subtitle info
info_lines = [
    ('MCA Final Year Project', True, 20, C_LIGHT_GREEN),
    ('', False, 8, C_WHITE),
    ('Student Name :  [Your Name]', False, 18, C_WHITE),
    ('Guide Name  :  [Prof. Guide Name]', False, 18, C_WHITE),
    ('College Name  :  [Your College Name]', False, 18, C_WHITE),
    ('Academic Year  :  2024–25', False, 18, C_WHITE),
]
add_textbox_multiline(s1, info_lines, Inches(0.8), Inches(3.75),
                      Inches(8), Inches(3.0), font_name='Calibri')

add_notes(s1, "Good morning/afternoon Professor. My name is [Your Name] and today I am presenting my MCA final year project titled 'Smart Waste Management System'. This system uses Artificial Intelligence and modern web technologies to help people identify waste, find recyclers, and contribute to a cleaner environment.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 2 – Problem Statement
# ═══════════════════════════════════════════════════════════════════════════════
s2 = prs.slides.add_slide(BLANK)
add_slide_header(s2, '🌍  Problem Statement', 'Why do we need a Smart Waste Management System?')
s2.background.fill.solid(); s2.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s2, 2)

problems = [
    ('🗑️', 'Improper Waste\nSegregation',       'Citizens mix recyclable and non-recyclable waste\nin bins, making recycling impossible.'),
    ('♻️', 'Lack of Recycling\nAwareness',       'Most people don\'t know which items can be\nrecycled or how to dispose them correctly.'),
    ('🔍', 'Difficulty Finding\nRecyclers',       'Citizens cannot easily locate nearby scrap\ncollectors or compare prices offered.'),
    ('🌫️', 'Environmental\nPollution',           'Improper disposal leads to soil, water,\nand air pollution affecting public health.'),
]
bw = Inches(2.8); bh = Inches(3.8)
gap = Inches(0.22)
start_x = Inches(0.5)

for i, (emoji, title, desc) in enumerate(problems):
    lx = start_x + i * (bw + gap)
    # Card background
    r = add_rect(s2, lx, Inches(1.6), bw, bh, fill=C_WHITE)
    r.line.color.rgb = C_LIGHT_GREEN; r.line.width = Pt(1.5)
    # Top colored strip
    add_rect(s2, lx, Inches(1.6), bw, Inches(0.12), fill=C_MID_GREEN)
    # Emoji
    add_text(s2, emoji, lx, Inches(1.72), bw, Inches(0.9),
             font_size=36, align=PP_ALIGN.CENTER, color=C_DARK_GREEN)
    # Title
    add_text(s2, title, lx + Inches(0.15), Inches(2.62), bw - Inches(0.3), Inches(0.85),
             font_size=18, bold=True, color=C_DARK_GREEN,
             align=PP_ALIGN.CENTER, font_name='Calibri')
    # Desc
    add_text(s2, desc, lx + Inches(0.2), Inches(3.5), bw - Inches(0.4), Inches(1.8),
             font_size=13, color=C_GRAY, align=PP_ALIGN.CENTER)

# Quote box
add_rect(s2, Inches(0.5), Inches(5.55), Inches(12.3), Inches(0.65), fill=C_DARK_GREEN)
add_text(s2, '"Annually, only 20% of global e-waste and 9% of plastic waste gets recycled — the rest pollutes our planet."',
         Inches(0.7), Inches(5.6), Inches(11.9), Inches(0.6),
         font_size=14, color=C_EMERALD, align=PP_ALIGN.CENTER, font_name='Calibri')

add_notes(s2, "The core problem we are solving is the lack of smart waste management at the citizen level. People don't know how to segregate waste, they can't find recyclers easily, and this leads to massive environmental pollution. Our system addresses all four of these key pain points using AI and digital technology.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 3 – Objectives
# ═══════════════════════════════════════════════════════════════════════════════
s3 = prs.slides.add_slide(BLANK)
add_slide_header(s3, '🎯  Project Objectives', 'What this system aims to achieve')
s3.background.fill.solid(); s3.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s3, 3)

objectives = [
    ('🤖', 'AI Waste\nIdentification',    'Use camera + deep learning model\nto identify waste type in real time'),
    ('📊', 'Waste\nClassification',       'Classify into 7 categories:\nPlastic, Glass, Metal, Paper, etc.'),
    ('♻️', 'Recycling\nGuidance',         'Provide disposal tips, nearby\ncenter locations and eco facts'),
    ('🤝', 'Connect with\nRecyclers',      'Show registered scrap dealers\nwith prices and contact info'),
    ('🚛', 'Pickup\nRequest',             'Allow citizens to schedule\ndoorstep pickup from recycler'),
]
bw = Inches(2.35); bh = Inches(3.5)
for i, (emoji, title, desc) in enumerate(objectives):
    lx = Inches(0.35) + i * (bw + Inches(0.17))
    r = add_rect(s3, lx, Inches(1.65), bw, bh, fill=C_WHITE)
    r.line.color.rgb = C_LIGHT_GREEN; r.line.width = Pt(1.5)
    add_rect(s3, lx, Inches(1.65), bw, Inches(0.1), fill=C_EMERALD)
    add_text(s3, str(i+1), lx + Inches(0.1), Inches(1.72), Inches(0.38), Inches(0.38),
             font_size=14, bold=True, color=C_EMERALD, align=PP_ALIGN.CENTER)
    add_text(s3, emoji, lx, Inches(1.8), bw, Inches(0.85),
             font_size=34, align=PP_ALIGN.CENTER, color=C_DARK_GREEN)
    add_text(s3, title, lx + Inches(0.12), Inches(2.65), bw - Inches(0.24), Inches(0.8),
             font_size=17, bold=True, color=C_DARK_GREEN, align=PP_ALIGN.CENTER)
    add_text(s3, desc, lx + Inches(0.15), Inches(3.45), bw - Inches(0.3), Inches(1.5),
             font_size=12, color=C_GRAY, align=PP_ALIGN.CENTER)

# Bottom banner
add_rect(s3, Inches(0.35), Inches(5.35), Inches(12.6), Inches(0.7), fill=C_LIGHT_GREEN)
add_text(s3, '🌱  Overall Goal: Promote sustainable waste management through AI-powered digital tools',
         Inches(0.5), Inches(5.38), Inches(12.3), Inches(0.65),
         font_size=16, bold=True, color=C_DARK_GREEN, align=PP_ALIGN.CENTER)

add_notes(s3, "Our project has five main objectives. First, to identify waste using AI camera in real time. Second, to classify it into standard categories. Third, to guide users on how to recycle. Fourth, to connect them with nearby scrap collectors and their prices. And fifth, to allow scheduling a doorstep pickup. Together these objectives drive sustainable waste management.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 4 – System Features
# ═══════════════════════════════════════════════════════════════════════════════
s4 = prs.slides.add_slide(BLANK)
add_slide_header(s4, '⚙️  System Features', 'Key modules and capabilities of the platform')
s4.background.fill.solid(); s4.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s4, 4)

features = [
    ('🤖', 'AI Waste\nClassifier',    C_MID_GREEN),
    ('📷', 'Live Camera\nDetection',   C_DARK_GREEN),
    ('♻️', 'Recycling\nInformation',   RGBColor(0x1a,0x7a,0x55)),
    ('💰', 'Scrap Price\nBoard',       RGBColor(0xb3,0x6a,0x00)),
    ('🏪', 'Recycler\nMarketplace',    RGBColor(0x1a,0x5c,0x7a)),
    ('🚛', 'Pickup\nRequest',          RGBColor(0x6a,0x1a,0x7a)),
    ('📊', 'User\nDashboard',          RGBColor(0x7a,0x1a,0x1a)),
]
bw = Inches(1.65); bh = Inches(2.5)
for i, (emoji, label, bg) in enumerate(features):
    row = i // 4; col = i % 4
    lx = Inches(0.5) + col * (bw + Inches(0.32))
    ly = Inches(1.7) + row * (bh + Inches(0.2))
    if i == 4: lx = Inches(1.16)  # center last row of 3
    if i == 5: lx = Inches(1.16) + bw + Inches(0.32)
    if i == 6: lx = Inches(1.16) + 2*(bw + Inches(0.32))
    r = add_rect(s4, lx, ly, bw, bh, fill=bg)
    r.line.fill.background()
    add_text(s4, emoji, lx, ly + Inches(0.3), bw, Inches(1.0),
             font_size=36, align=PP_ALIGN.CENTER, color=C_WHITE)
    add_text(s4, label, lx + Inches(0.1), ly + Inches(1.3), bw - Inches(0.2), Inches(1.0),
             font_size=15, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)

add_notes(s4, "The system has seven major features. The AI waste classifier uses a trained EfficientNet deep learning model. The live camera feature lets users point their phone at any waste item. Recycling information shows disposal tips. The scrap price board shows current buying rates. The recycler marketplace lists all registered scrap collectors. Users can request doorstep pickup. And the dashboard shows all activity in one place.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 5 – Technology Stack
# ═══════════════════════════════════════════════════════════════════════════════
s5 = prs.slides.add_slide(BLANK)
add_slide_header(s5, '💻  Technology Stack', 'Tools and frameworks used to build the system')
s5.background.fill.solid(); s5.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s5, 5)

tech_groups = [
    ('🖥️  Frontend', C_MID_GREEN, ['⚛️  React.js', '📄  HTML5 / CSS3', '⚡  JavaScript (ES6+)', '🎨  Framer Motion']),
    ('⚙️  Backend',  C_DARK_GREEN, ['🍃  Flask (Python)', '🔗  REST APIs', '🔒  CORS / Auth', '📡  WebSockets']),
    ('🗄️  Database', RGBColor(0x1a,0x5c,0x7a), ['💾  SQLite / MySQL', '📦  JSON Data Store', '🔍  Query Engine', '']),
    ('🤖  AI / ML',  RGBColor(0x6a,0x1a,0x7a), ['🧠  TensorFlow 2.14', '🌐  TensorFlow.js', '🏗️  EfficientNetV2', '📊  Transfer Learning']),
]
bw = Inches(2.85); bh = Inches(3.8)
for i, (title, bg, items) in enumerate(tech_groups):
    lx = Inches(0.5) + i * (bw + Inches(0.28))
    # Card
    r = add_rect(s5, lx, Inches(1.6), bw, bh, fill=C_WHITE)
    r.line.color.rgb = bg; r.line.width = Pt(2)
    # Header
    add_rect(s5, lx, Inches(1.6), bw, Inches(0.65), fill=bg)
    add_text(s5, title, lx + Inches(0.1), Inches(1.65), bw - Inches(0.2), Inches(0.6),
             font_size=16, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
    # Items
    for j, item in enumerate(items):
        if not item: continue
        iy = Inches(2.4) + j * Inches(0.72)
        add_rect(s5, lx + Inches(0.2), iy, bw - Inches(0.4), Inches(0.6),
                 fill=C_BOX_BG)
        add_text(s5, item, lx + Inches(0.35), iy + Inches(0.1),
                 bw - Inches(0.5), Inches(0.5), font_size=14,
                 color=C_DARK_TEXT, font_name='Calibri')

add_notes(s5, "For the frontend, we use React.js with CSS and Framer Motion for animations. The backend is built in Python Flask with REST APIs. For data storage we use SQLite which is lightweight and easy to deploy. Most importantly, the AI classification uses TensorFlow 2.14 on the server and TensorFlow.js in the browser, using a fine-tuned EfficientNetV2 model trained on a custom waste image dataset.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 6 – System Architecture
# ═══════════════════════════════════════════════════════════════════════════════
s6 = prs.slides.add_slide(BLANK)
add_slide_header(s6, '🏗️  System Architecture', 'End-to-end flow of the Smart Waste Management System')
s6.background.fill.solid(); s6.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s6, 6)

# Left flow: AI Classification
add_text(s6, '── AI Classification Flow ──', Inches(0.5), Inches(1.55),
         Inches(5.5), Inches(0.4), font_size=13, bold=True, color=C_MID_GREEN,
         align=PP_ALIGN.CENTER)

ai_flow = [
    ('📷', 'User Camera', C_DARK_GREEN),
    ('🖼️', 'Image Capture', C_MID_GREEN),
    ('🧠', 'AI Model\n(EfficientNetV2)', C_MID_GREEN),
    ('🏷️', 'Waste Category\nDetection', C_MID_GREEN),
    ('🗄️', 'Database Lookup', RGBColor(0x1a,0x5c,0x7a)),
    ('📱', 'Result to User', C_DARK_GREEN),
]
box_w = Inches(2.8); box_h = Inches(0.62)
cx = Inches(1.5)
for i, (em, label, bg) in enumerate(ai_flow):
    ty = Inches(2.0) + i * (box_h + Inches(0.32))
    r = add_rect(s6, cx - box_w/2, ty, box_w, box_h, fill=bg)
    r.line.fill.background()
    add_text(s6, f'{em}  {label}',
             cx - box_w/2 + Inches(0.1), ty + Inches(0.1),
             box_w - Inches(0.2), box_h - Inches(0.1),
             font_size=14, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
    # Arrow down
    if i < len(ai_flow) - 1:
        add_text(s6, '▼', cx - Inches(0.2), ty + box_h,
                 Inches(0.4), Inches(0.32), font_size=16, color=C_EMERALD,
                 align=PP_ALIGN.CENTER)

# Center divider
add_rect(s6, Inches(6.45), Inches(1.6), Inches(0.04), Inches(5.5), fill=C_LIGHT_GREEN)

# Right flow: Recycler Flow
add_text(s6, '── Recycler Marketplace Flow ──', Inches(6.8), Inches(1.55),
         Inches(6.2), Inches(0.4), font_size=13, bold=True, color=C_MID_GREEN,
         align=PP_ALIGN.CENTER)

rec_flow = [
    ('🔐', 'Recycler Registration', RGBColor(0x6a,0x1a,0x7a)),
    ('💾', 'Recycler Database',     RGBColor(0x1a,0x5c,0x7a)),
    ('🔍', 'Public Search & Filter',C_MID_GREEN),
    ('📋', 'View Prices & Profile', C_MID_GREEN),
    ('📞', 'Contact / WhatsApp',    RGBColor(0x2e,0x7d,0x32)),
    ('🚛', 'Pickup Request',        C_DARK_GREEN),
]
cx2 = Inches(9.8)
for i, (em, label, bg) in enumerate(rec_flow):
    ty = Inches(2.0) + i * (box_h + Inches(0.32))
    r = add_rect(s6, cx2 - box_w/2, ty, box_w, box_h, fill=bg)
    r.line.fill.background()
    add_text(s6, f'{em}  {label}',
             cx2 - box_w/2 + Inches(0.1), ty + Inches(0.1),
             box_w - Inches(0.2), box_h - Inches(0.1),
             font_size=14, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
    if i < len(rec_flow) - 1:
        add_text(s6, '▼', cx2 - Inches(0.2), ty + box_h,
                 Inches(0.4), Inches(0.32), font_size=16, color=C_EMERALD,
                 align=PP_ALIGN.CENTER)

add_notes(s6, "The system has two parallel flows. On the left is the AI classification flow: the user opens the camera, captures an image, the AI model processes it, detects the waste category, fetches recycling data from the database, and shows the result. On the right is the recycler marketplace flow: recyclers register themselves, users search and compare prices, view profiles, and either call or request a doorstep pickup.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 7 – Data Flow Diagram
# ═══════════════════════════════════════════════════════════════════════════════
s7 = prs.slides.add_slide(BLANK)
add_slide_header(s7, '📊  Data Flow Diagram', 'How data moves through the system')
s7.background.fill.solid(); s7.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s7, 7)

# Three column DFD
# Column 1: Inputs
add_rect(s7, Inches(0.3), Inches(1.6), Inches(3.3), Inches(5.5), fill=C_WHITE)
add_rect(s7, Inches(0.3), Inches(1.6), Inches(3.3), Inches(0.5), fill=C_DARK_GREEN)
add_text(s7, '📥  DATA SOURCES', Inches(0.3), Inches(1.62), Inches(3.3), Inches(0.46),
         font_size=14, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
inputs = ['📷  Camera Images', '📝  Registration Form', '💬  User Text Inputs', '📍  Location Data', '🗓️  Pickup Requests']
for i, inp in enumerate(inputs):
    iy = Inches(2.3) + i * Inches(0.85)
    add_rect(s7, Inches(0.5), iy, Inches(2.9), Inches(0.65), fill=C_BOX_BG)
    add_text(s7, inp, Inches(0.6), iy + Inches(0.12), Inches(2.7), Inches(0.5),
             font_size=13, color=C_DARK_TEXT)

# Arrows → center
for i in range(5):
    iy = Inches(2.62) + i * Inches(0.85)
    add_text(s7, '➡', Inches(3.6), iy - Inches(0.05), Inches(0.5), Inches(0.4),
             font_size=20, color=C_EMERALD, align=PP_ALIGN.CENTER)

# Column 2: Processing
add_rect(s7, Inches(4.1), Inches(1.6), Inches(4.0), Inches(5.5), fill=C_WHITE)
add_rect(s7, Inches(4.1), Inches(1.6), Inches(4.0), Inches(0.5), fill=C_MID_GREEN)
add_text(s7, '⚙️  PROCESSING (APIs + AI)', Inches(4.1), Inches(1.62), Inches(4.0), Inches(0.46),
         font_size=14, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
procs = [
    ('🧠', 'AI Classification\n(EfficientNetV2 Model)'),
    ('🔗', 'Flask REST APIs\n(Backend Processing)'),
    ('💾', 'Database Queries\n(SQLite / MySQL)'),
    ('📤', 'Response Formatter\n(JSON Output)'),
]
for i, (em, label) in enumerate(procs):
    iy = Inches(2.25) + i * Inches(1.1)
    add_rect(s7, Inches(4.3), iy, Inches(3.6), Inches(0.88), fill=C_DARK_GREEN)
    add_text(s7, f'{em}  {label}', Inches(4.4), iy + Inches(0.08),
             Inches(3.4), Inches(0.75), font_size=13, bold=True, color=C_WHITE,
             align=PP_ALIGN.CENTER)
    if i < 3:
        add_text(s7, '▼', Inches(5.7), iy + Inches(0.88),
                 Inches(0.6), Inches(0.22), font_size=14, color=C_EMERALD,
                 align=PP_ALIGN.CENTER)

# Arrows → output
for i in range(4):
    iy = Inches(2.62) + i * Inches(1.1)
    add_text(s7, '➡', Inches(8.1), iy - Inches(0.05), Inches(0.5), Inches(0.4),
             font_size=20, color=C_EMERALD, align=PP_ALIGN.CENTER)

# Column 3: Outputs
add_rect(s7, Inches(8.6), Inches(1.6), Inches(4.4), Inches(5.5), fill=C_WHITE)
add_rect(s7, Inches(8.6), Inches(1.6), Inches(4.4), Inches(0.5), fill=RGBColor(0x1a,0x5c,0x7a))
add_text(s7, '📤  OUTPUTS', Inches(8.6), Inches(1.62), Inches(4.4), Inches(0.46),
         font_size=14, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
outputs = ['🏷️  Waste Type & Category', '♻️  Recycling Tips & Guide', '💰  Scrap Price per kg', '🏪  Recycler Details & Contact', '🚛  Pickup Confirmation']
for i, out in enumerate(outputs):
    iy = Inches(2.3) + i * Inches(0.85)
    add_rect(s7, Inches(8.8), iy, Inches(4.0), Inches(0.65),
             fill=RGBColor(0xe8,0xf0,0xf7))
    add_text(s7, out, Inches(8.9), iy + Inches(0.12), Inches(3.8), Inches(0.5),
             font_size=13, color=C_DARK_TEXT)

add_notes(s7, "This is the Data Flow Diagram of our system. On the left we have five data sources: camera images, registration forms, user inputs, location data, and pickup requests. In the center, the processing layer uses our AI classification model, Flask REST APIs, database queries, and response formatters. On the right, the system outputs the waste type, recycling tips, scrap prices, recycler details, and pickup confirmations.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 8 – Working of Project
# ═══════════════════════════════════════════════════════════════════════════════
s8 = prs.slides.add_slide(BLANK)
add_slide_header(s8, '🔄  How It Works', 'Step-by-step workflow of the system')
s8.background.fill.solid(); s8.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s8, 8)

steps = [
    ('1', '📱', 'Open Camera',        'User opens the AI Vision\nScanner in the app'),
    ('2', '📸', 'Capture Image',       'Camera captures the\nwaste item image'),
    ('3', '🧠', 'AI Identifies Waste', 'Model classifies waste\n(Plastic, Metal, etc.)'),
    ('4', '♻️', 'Fetch Information',   'System retrieves recycling\ntips and scrap prices'),
    ('5', '🏪', 'Show Recyclers',      'Nearby recyclers with\nbest prices are displayed'),
    ('6', '📞', 'Contact Recycler',    'User calls, WhatsApps,\nor requests pickup'),
    ('7', '🚛', 'Recycler Collects',   'Recycler arrives and\ncollects the waste'),
]
bw = Inches(1.65); bh = Inches(3.5)
colors = [C_DARK_GREEN, C_MID_GREEN, RGBColor(0x1a,0x7a,0x55),
          RGBColor(0x1a,0x5c,0x7a), RGBColor(0x6a,0x1a,0x7a),
          RGBColor(0x2e,0x7d,0x32), RGBColor(0xb3,0x6a,0x00)]

for i, (num, emoji, title, desc) in enumerate(steps):
    lx = Inches(0.35) + i * (bw + Inches(0.12))
    # Card
    r = add_rect(s8, lx, Inches(1.7), bw, bh, fill=C_WHITE)
    r.line.color.rgb = colors[i]; r.line.width = Pt(1.5)
    # Number badge
    nb = add_rect(s8, lx + Inches(0.1), Inches(1.72), Inches(0.5), Inches(0.5),
                  fill=colors[i])
    add_text(s8, num, lx + Inches(0.1), Inches(1.72), Inches(0.5), Inches(0.5),
             font_size=18, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
    # Emoji
    add_text(s8, emoji, lx, Inches(2.22), bw, Inches(0.8),
             font_size=32, align=PP_ALIGN.CENTER)
    # Title
    add_text(s8, title, lx + Inches(0.1), Inches(3.05), bw - Inches(0.2), Inches(0.7),
             font_size=14, bold=True, color=colors[i], align=PP_ALIGN.CENTER)
    # Desc
    add_text(s8, desc, lx + Inches(0.12), Inches(3.78), bw - Inches(0.24), Inches(1.2),
             font_size=12, color=C_GRAY, align=PP_ALIGN.CENTER)
    # Connector arrow (between cards)
    if i < len(steps) - 1:
        ax = lx + bw + Inches(0.01)
        add_text(s8, '➤', ax, Inches(2.85), Inches(0.12), Inches(0.4),
                 font_size=14, color=C_EMERALD, align=PP_ALIGN.CENTER)

add_notes(s8, "The working of our system is simple and user-friendly. Step one: the user opens the camera in the app. Step two: the camera captures an image of the waste item. Step three: our AI model identifies what type of waste it is. Step four: the system fetches recycling information and the current scrap price. Step five: it shows nearby recyclers. Step six: the user contacts the recycler via call, WhatsApp, or pickup request. Step seven: the recycler collects and recycles the waste.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 9 – Database Design
# ═══════════════════════════════════════════════════════════════════════════════
s9 = prs.slides.add_slide(BLANK)
add_slide_header(s9, '🗄️  Database Design', 'Entity-Relationship overview of main data tables')
s9.background.fill.solid(); s9.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s9, 9)

tables = [
    ('👤  USERS',             ['user_id (PK)', 'name', 'email', 'phone', 'location', 'created_at'],     Inches(0.4),  Inches(1.7)),
    ('🏪  RECYCLERS',         ['recycler_id (PK)', 'name', 'phone', 'area', 'types_accepted', 'prices', 'rating'],  Inches(4.7), Inches(1.7)),
    ('🏷️  WASTE CATEGORIES',  ['category_id (PK)', 'name', 'description', 'tips', 'icon', 'color'],    Inches(8.9),  Inches(1.7)),
    ('📋  PICKUP REQUESTS',   ['request_id (PK)', 'user_id (FK)', 'recycler_id (FK)', 'waste_type', 'quantity', 'status', 'date'], Inches(0.4), Inches(4.5)),
    ('📊  CLASSIFICATION LOG',['log_id (PK)', 'user_id (FK)', 'image_path', 'category', 'confidence', 'timestamp'],  Inches(5.3), Inches(4.5)),
]

for (title, cols, lx, ly) in tables:
    tw = Inches(3.8) if lx < Inches(4) else (Inches(4.2) if lx < Inches(6) else Inches(3.8))
    row_h = Inches(0.38)
    th = row_h * (len(cols) + 1)
    # Header
    add_rect(s9, lx, ly, tw, row_h, fill=C_DARK_GREEN)
    add_text(s9, title, lx + Inches(0.1), ly + Inches(0.06),
             tw - Inches(0.2), row_h - Inches(0.06), font_size=14,
             bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
    # Rows
    for i, col in enumerate(cols):
        ry = ly + row_h + i * row_h
        bg = C_BOX_BG if i % 2 == 0 else C_WHITE
        add_rect(s9, lx, ry, tw, row_h, fill=bg, line=C_LIGHT_GREEN)
        pk = 'PK' in col or 'FK' in col
        color = C_MID_GREEN if 'PK' in col else (C_LIGHT_GREEN if 'FK' in col else C_DARK_TEXT)
        add_text(s9, ('🔑 ' if 'PK' in col else ('🔗 ' if 'FK' in col else '    ')) + col,
                 lx + Inches(0.1), ry + Inches(0.07), tw - Inches(0.2), row_h - Inches(0.1),
                 font_size=12, bold=pk, color=color)

# Relationship lines (simple labels)
add_text(s9, '← user_id →', Inches(0.4), Inches(4.2), Inches(4.2), Inches(0.3),
         font_size=11, color=C_GRAY, align=PP_ALIGN.CENTER)

add_notes(s9, "Our database has five main tables. The Users table stores citizen details. The Recyclers table stores scrap collector profiles including waste types accepted and prices. The Waste Categories table stores classification data, tips, and icons. The Pickup Requests table stores all scheduled pickups with foreign keys linking to users and recyclers. The Classification Log table records every AI scan with confidence scores for audit and improvement.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 10 – Benefits
# ═══════════════════════════════════════════════════════════════════════════════
s10 = prs.slides.add_slide(BLANK)
add_slide_header(s10, '🌱  Benefits', 'Impact and advantages of the Smart Waste System')
s10.background.fill.solid(); s10.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s10, 10)

benefits = [
    ('🌍', 'Cleaner Environment',       'Reduces improper waste disposal,\nkeeping cities and nature cleaner.',      C_DARK_GREEN),
    ('🔄', 'Better Segregation',         'AI guides users to correctly\nseparate waste at source.',                  C_MID_GREEN),
    ('♻️', 'Easier Recycling',           'Provides step-by-step guidance\nfor recycling each waste type.',           RGBColor(0x1a,0x7a,0x55)),
    ('💰', 'Income from Waste',          'Citizens earn money by selling\nrecyclable waste to scrap dealers.',        RGBColor(0xb3,0x6a,0x00)),
    ('🔁', 'Circular Economy',           'Promotes reuse of materials\nrather than landfill disposal.',              RGBColor(0x1a,0x5c,0x7a)),
    ('🤝', 'Community Connect',          'Bridges the gap between\ncitizens and recyclers digitally.',               RGBColor(0x6a,0x1a,0x7a)),
]
bw = Inches(3.8); bh = Inches(2.2)
for i, (emoji, title, desc, bg) in enumerate(benefits):
    row = i // 3; col = i % 3
    lx = Inches(0.45) + col * (bw + Inches(0.28))
    ly = Inches(1.75) + row * (bh + Inches(0.2))
    r = add_rect(s10, lx, ly, bw, bh, fill=C_WHITE)
    r.line.color.rgb = bg; r.line.width = Pt(2)
    add_rect(s10, lx, ly, Inches(0.12), bh, fill=bg)
    add_text(s10, emoji, lx + Inches(0.25), ly + Inches(0.3), Inches(0.8), Inches(0.8),
             font_size=32, align=PP_ALIGN.CENTER)
    add_text(s10, title, lx + Inches(1.1), ly + Inches(0.25), bw - Inches(1.3), Inches(0.6),
             font_size=17, bold=True, color=bg, font_name='Calibri')
    add_text(s10, desc, lx + Inches(1.1), ly + Inches(0.88), bw - Inches(1.3), Inches(1.1),
             font_size=13, color=C_GRAY)

add_notes(s10, "Our system delivers six major benefits. First, it contributes to a cleaner environment by reducing improper disposal. Second, AI guidance improves waste segregation at source. Third, it makes recycling easier with step-by-step tips. Fourth, citizens can earn income by selling recyclable waste. Fifth, it promotes the circular economy model. Sixth, it digitally connects citizens with recyclers, building a sustainable community.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 11 – Future Enhancements
# ═══════════════════════════════════════════════════════════════════════════════
s11 = prs.slides.add_slide(BLANK)
add_slide_header(s11, '🚀  Future Enhancements', 'Planned upgrades to extend system capabilities')
s11.background.fill.solid(); s11.background.fill.fore_color.rgb = C_OFF_WHITE
add_footer(s11, 11)

enhancements = [
    ('📍', 'GPS-Based\nRecycler Search',    'Show nearest recyclers on\na live map using geolocation', 'Phase 2'),
    ('📈', 'Real-Time\nMarket Prices',       'Live scrap commodity prices\nfrom market APIs', 'Phase 2'),
    ('🏆', 'Reward Points\nSystem',          'Citizens earn green points\nfor recycling, redeemable for discounts', 'Phase 3'),
    ('📱', 'Mobile App\n(Android / iOS)',    'Native mobile app for\nbetter camera and offline support', 'Phase 3'),
    ('🌐', 'IoT Smart\nWaste Bins',          'Sensor-enabled bins that\nauto-report fill levels', 'Phase 4'),
    ('🤖', 'Chatbot &\nVoice Assistant',     'EcoBot AI assistant for\nnatural language waste queries', 'Phase 4'),
]
bw = Inches(3.8); bh = Inches(2.2)
phase_colors = {'Phase 2': C_MID_GREEN, 'Phase 3': RGBColor(0x1a,0x5c,0x7a), 'Phase 4': RGBColor(0x6a,0x1a,0x7a)}
for i, (emoji, title, desc, phase) in enumerate(enhancements):
    row = i // 3; col = i % 3
    lx = Inches(0.45) + col * (bw + Inches(0.28))
    ly = Inches(1.75) + row * (bh + Inches(0.2))
    pc = phase_colors[phase]
    r = add_rect(s11, lx, ly, bw, bh, fill=C_WHITE)
    r.line.color.rgb = pc; r.line.width = Pt(1.5)
    # Phase badge
    add_rect(s11, lx + bw - Inches(1.05), ly + Inches(0.1), Inches(0.95), Inches(0.35), fill=pc)
    add_text(s11, phase, lx + bw - Inches(1.0), ly + Inches(0.12),
             Inches(0.9), Inches(0.3), font_size=10, bold=True, color=C_WHITE,
             align=PP_ALIGN.CENTER)
    add_text(s11, emoji, lx + Inches(0.2), ly + Inches(0.42), Inches(0.9), Inches(0.9),
             font_size=36, align=PP_ALIGN.CENTER)
    add_text(s11, title, lx + Inches(1.2), ly + Inches(0.38), bw - Inches(1.35), Inches(0.72),
             font_size=15, bold=True, color=pc, font_name='Calibri')
    add_text(s11, desc, lx + Inches(1.2), ly + Inches(1.1), bw - Inches(1.35), Inches(0.85),
             font_size=12, color=C_GRAY)

add_notes(s11, "The current system is Phase 1. In Phase 2, we plan to add GPS-based recycler search on a live map and real-time scrap market prices. Phase 3 will introduce a reward points system to incentivize recycling and a native mobile application. Phase 4 will integrate IoT smart waste bins that automatically report fill levels, and an AI chatbot for voice-based waste queries. These enhancements will make the system a complete smart city solution.")

# ═══════════════════════════════════════════════════════════════════════════════
# SLIDE 12 – Conclusion
# ═══════════════════════════════════════════════════════════════════════════════
s12 = prs.slides.add_slide(BLANK)
s12.background.fill.solid(); s12.background.fill.fore_color.rgb = C_DARK_GREEN
add_footer(s12, 12)

# Decorative circles
for cx, cy, r_inch, col in [
    (Inches(1.0), Inches(7.0), Inches(3.5), C_MID_GREEN),
    (Inches(12.5), Inches(1.0), Inches(3.0), RGBColor(0x0a,0x3d,0x28)),
]:
    circ = s12.shapes.add_shape(9, cx - Inches(r_inch/2), cy - Inches(r_inch/2),
                                 Inches(r_inch), Inches(r_inch))
    circ.fill.solid(); circ.fill.fore_color.rgb = col
    circ.line.fill.background()

add_rect(s12, 0, 0, Inches(0.5), H, fill=C_EMERALD)
add_rect(s12, Inches(0.5), Inches(2.5), Inches(12.8), Inches(0.06), fill=C_EMERALD)
add_rect(s12, Inches(0.5), Inches(5.5), Inches(12.8), Inches(0.06), fill=C_EMERALD)

add_text(s12, '🌿', Inches(0.8), Inches(0.5), Inches(2), Inches(1.0), font_size=44)
add_text(s12, 'Conclusion', Inches(0.8), Inches(1.0), Inches(11), Inches(1.0),
         font_size=46, bold=True, color=C_EMERALD, font_name='Calibri')
add_text(s12, 'Smart Waste Management System  –  MCA Final Year Project',
         Inches(0.8), Inches(1.95), Inches(11), Inches(0.55),
         font_size=18, color=C_LIGHT_GREEN, font_name='Calibri')

# Main quote
add_text(s12,
    '"Smart Waste Management System uses Artificial Intelligence\n'
    'and digital connectivity to improve waste segregation,\n'
    'encourage recycling, and connect citizens with recyclers\n'
    'for a cleaner and greener future."',
    Inches(1.2), Inches(2.7), Inches(11.0), Inches(2.5),
    font_size=22, color=C_WHITE, align=PP_ALIGN.CENTER, font_name='Calibri')

# Key summary stats
stats = [('7', 'Waste\nCategories'), ('AI', 'Deep Learning\nModel'), ('12+', 'System\nFeatures'), ('♻️', 'Sustainable\nImpact')]
for i, (val, label) in enumerate(stats):
    sx = Inches(1.5) + i * Inches(2.9)
    add_rect(s12, sx, Inches(5.65), Inches(2.3), Inches(1.35), fill=C_MID_GREEN)
    add_text(s12, val, sx, Inches(5.68), Inches(2.3), Inches(0.65),
             font_size=28, bold=True, color=C_EMERALD, align=PP_ALIGN.CENTER)
    add_text(s12, label, sx, Inches(6.2), Inches(2.3), Inches(0.7),
             font_size=12, color=C_WHITE, align=PP_ALIGN.CENTER)

add_text(s12, 'Thank You  🙏', Inches(0.8), H - Inches(0.95), Inches(11.5), Inches(0.55),
         font_size=20, bold=True, color=C_EMERALD, align=PP_ALIGN.CENTER)

add_notes(s12, "To conclude, the Smart Waste Management System is a complete AI-powered platform that addresses real-world waste management challenges. It classifies 7 categories of waste using a deep learning model, guides citizens on recycling, connects them with local recyclers, and allows scheduling doorstep pickups. This project demonstrates how technology can be used for environmental good and supports the government's Swachh Bharat and circular economy initiatives. Thank you, I am open to your questions.")

# ═══════════════════════════════════════════════════════════════════════════════
# SAVE
# ═══════════════════════════════════════════════════════════════════════════════
prs.save(OUT)
print(f"\n✅ Presentation saved to:\n   {OUT}")
print(f"   Slides: 12  |  Size: {os.path.getsize(OUT)//1024} KB")
