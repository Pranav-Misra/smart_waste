from flask import Flask, jsonify, Response
from flask_cors import CORS
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'cv_module'))
from classification import classify_waste
from optimization import optimize_route
import threading
import time
import random

app = Flask(__name__)
CORS(app)

# Mock Data simulating IoT sensors across the city
BINS = [
    {"id": 1, "location": {"lat": 12.9716, "lng": 77.5946}, "fill_level": 45, "moisture": 30, "gas": 150, "type": "Recyclable", "address": "M.G. Road"},
    {"id": 2, "location": {"lat": 12.9780, "lng": 77.5950}, "fill_level": 85, "moisture": 75, "gas": 200, "type": "Biodegradable", "address": "Commercial Street"},
    {"id": 3, "location": {"lat": 12.9750, "lng": 77.5900}, "fill_level": 92, "moisture": 10, "gas": 500, "type": "Hazardous", "address": "Cubbon Park Entrance"},
    {"id": 4, "location": {"lat": 12.9800, "lng": 77.5800}, "fill_level": 20, "moisture": 40, "gas": 100, "type": "Recyclable", "address": "Vidhana Soudha"},
    {"id": 5, "location": {"lat": 12.9650, "lng": 77.5900}, "fill_level": 88, "moisture": 65, "gas": 100, "type": "Biodegradable", "address": "Richmond Circle"},
    {"id": 6, "location": {"lat": 12.9600, "lng": 77.5850}, "fill_level": 76, "moisture": 25, "gas": 110, "type": "Recyclable", "address": "Lalbagh West Gate"},
    {"id": 7, "location": {"lat": 12.9850, "lng": 77.6000}, "fill_level": 95, "moisture": 80, "gas": 450, "type": "Hazardous", "address": "Ulsoor Lake"},
]

TRUCKS = [
    {"id": "TRK-001", "location": {"lat": 12.9720, "lng": 77.5940}, "status": "Active", "fuel": 85, "efficiency": 92},
    {"id": "TRK-002", "location": {"lat": 12.9750, "lng": 77.5900}, "status": "Active", "fuel": 60, "efficiency": 88},
    {"id": "TRK-003", "location": {"lat": 12.9800, "lng": 77.5850}, "status": "Maintenance", "fuel": 10, "efficiency": 0},
]

DEPOT_LOCATION = {"lat": 12.9700, "lng": 77.5800} # City center logic

@app.route('/api/bins', methods=['GET'])
def get_bins():
    # Continually classify waste based on simulated values
    for b in BINS:
        b['type'] = classify_waste(b['moisture'], b['gas'])
    return jsonify(BINS)

@app.route('/api/route', methods=['GET'])
def get_route():
    optimized = optimize_route(BINS, DEPOT_LOCATION, threshold=80)
    full_route = [{"id": "depot", "location": DEPOT_LOCATION, "type": "Depot", "address": "Garbage Truck Yard"}] + optimized
    return jsonify(full_route)

@app.route('/api/trucks', methods=['GET'])
def get_trucks():
    return jsonify(TRUCKS)

# --- RECYCLING RECOMMENDATION ENGINE ---
RECYCLING_DATA = {
    "plastic": {
        "icon": "🧴",
        "tips": [
            "Clean and flatten plastic bottles before recycling",
            "Remove caps and labels when possible",
            "Check the resin code (1-7) on the bottom for recyclability",
            "Avoid recycling plastic bags in curbside bins – take them to store drop-offs"
        ],
        "reuse_ideas": [
            "Cut bottles into planters for herbs and small plants",
            "Use as organizers for pens, brushes, or craft supplies",
            "Create bird feeders from large plastic containers",
            "Make a self-watering planter with a 2-liter bottle"
        ],
        "environmental_impact": "Recycling 1 ton of plastic saves 7.4 cubic yards of landfill space and 80% of the energy needed to make new plastic."
    },
    "glass": {
        "icon": "🫙",
        "tips": [
            "Rinse glass containers before recycling",
            "Remove metal lids (recycle separately)",
            "Do NOT recycle broken glass, mirrors, or window glass",
            "Sort by color (clear, green, brown) if required locally"
        ],
        "reuse_ideas": [
            "Use jars for food storage, spices, or homemade candles",
            "Create decorative vases or terrariums",
            "Use as drinking glasses or pencil holders",
            "Make a mosaic art piece from broken colored glass"
        ],
        "environmental_impact": "Glass is 100% recyclable and can be recycled endlessly without loss of quality or purity."
    },
    "paper": {
        "icon": "📄",
        "tips": [
            "Keep paper dry and clean for recycling",
            "Remove staples, tape and plastic windows from envelopes",
            "Shredded paper should be contained in a paper bag",
            "Do NOT recycle wax-coated or food-soiled paper"
        ],
        "reuse_ideas": [
            "Use as packing material or gift wrapping",
            "Create papier-mâché crafts or art projects",
            "Use the blank side of printed sheets as scratch paper",
            "Compost non-glossy paper in your garden"
        ],
        "environmental_impact": "Recycling 1 ton of paper saves 17 trees, 7,000 gallons of water, and 3 cubic yards of landfill space."
    },
    "cardboard": {
        "icon": "📦",
        "tips": [
            "Flatten all boxes before recycling",
            "Remove tape, staples and shipping labels",
            "Keep cardboard dry – wet cardboard cannot be recycled",
            "Pizza boxes with grease stains should be composted instead"
        ],
        "reuse_ideas": [
            "Build kids' playhouses, forts, or costumes",
            "Use as weed barrier in garden beds",
            "Create drawer dividers and storage organizers",
            "Use for composting as a carbon-rich 'brown' material"
        ],
        "environmental_impact": "Recycling cardboard uses 75% less energy than making new cardboard and reduces sulfur dioxide emissions by 50%."
    },
    "metal": {
        "icon": "🥫",
        "tips": [
            "Rinse cans and tins before recycling",
            "Aluminum and steel cans are both recyclable",
            "Crush cans to save space in your recycling bin",
            "Do NOT recycle aerosol cans that aren't fully empty"
        ],
        "reuse_ideas": [
            "Turn cans into pencil holders or small planters",
            "Create lanterns or luminaries by punching hole patterns",
            "Use clean tins for organizing small items (screws, buttons)",
            "Build a tin can wind chime for your garden"
        ],
        "environmental_impact": "Recycling aluminum saves 95% of the energy needed to make new aluminum from raw ore."
    },
    "trash": {
        "icon": "🗑️",
        "tips": [
            "Non-recyclable waste should go in general waste bins",
            "Consider if items can be donated before discarding",
            "Hazardous waste (batteries, electronics) needs special disposal",
            "Reduce overall waste by choosing reusable alternatives"
        ],
        "reuse_ideas": [
            "Upcycle old clothes into cleaning rags or tote bags",
            "Repair broken items instead of replacing them",
            "Donate usable items to thrift stores or shelters",
            "Start composting food scraps to reduce organic waste"
        ],
        "environmental_impact": "The average person generates 4.4 lbs of waste per day. Reducing waste by 10% can save significant landfill space."
    }
}

RECYCLING_CENTERS = [
    {"name": "Bangalore Eco Center", "address": "100 Feet Road, Indiranagar", "location": {"lat": 12.9784, "lng": 77.6408}, "accepts": ["plastic", "glass", "metal", "paper"], "hours": "8 AM - 6 PM"},
    {"name": "Green Planet Recyclers", "address": "Near Lalbagh Main Gate, Mavalli", "location": {"lat": 12.9507, "lng": 77.5848}, "accepts": ["cardboard", "paper", "plastic", "metal"], "hours": "9 AM - 5 PM"},
    {"name": "BBMP Dry Waste Center", "address": "Koramangala 5th Block", "location": {"lat": 12.9352, "lng": 77.6245}, "accepts": ["plastic", "glass", "metal", "paper", "cardboard"], "hours": "7 AM - 7 PM"},
    {"name": "EcoWaste Solutions", "address": "Jayanagar 4th Block", "location": {"lat": 12.9250, "lng": 77.5938}, "accepts": ["glass", "metal", "trash"], "hours": "10 AM - 4 PM"},
    {"name": "Saahas Zero Waste", "address": "HSR Layout Sector 2", "location": {"lat": 12.9116, "lng": 77.6474}, "accepts": ["plastic", "paper", "cardboard", "metal", "glass"], "hours": "8 AM - 8 PM"},
]

from flask import request

@app.route('/api/recycling/recommend', methods=['GET'])
def get_recycling_recommendation():
    waste_type = request.args.get('type', '').lower().strip()
    if waste_type in RECYCLING_DATA:
        data = RECYCLING_DATA[waste_type]
        # Find centers that accept this waste type
        matching_centers = [c for c in RECYCLING_CENTERS if waste_type in c['accepts']]
        return jsonify({"waste_type": waste_type, **data, "nearby_centers": matching_centers})
    else:
        return jsonify({"waste_types": list(RECYCLING_DATA.keys())}), 200

@app.route('/api/recycling/centers', methods=['GET'])
def get_recycling_centers():
    return jsonify(RECYCLING_CENTERS)

# --- PREDICTIVE WASTE ANALYTICS ENGINE ---
import math
from datetime import datetime, timedelta

def generate_historical_data():
    """Generate 30 days of historical waste data with realistic patterns"""
    data = []
    base_date = datetime.now() - timedelta(days=30)
    
    for i in range(30):
        date = base_date + timedelta(days=i)
        day_of_week = date.weekday()
        
        # Base waste generation (tons)
        base_waste = 45 + random.uniform(-3, 3)
        
        # Weekend effect: less commercial waste
        if day_of_week >= 5:
            base_waste *= 0.75
        
        # Monday spike: accumulated weekend waste
        if day_of_week == 0:
            base_waste *= 1.15
        
        # Seasonal/monthly trend: slight upward
        trend = i * 0.15
        
        # Weather simulation
        weather_conditions = ["Sunny", "Cloudy", "Rainy", "Stormy", "Hot"]
        weather_weights = [0.35, 0.25, 0.2, 0.05, 0.15]
        weather = random.choices(weather_conditions, weather_weights)[0]
        temp = random.randint(22, 38)
        
        # Weather-based adjustment
        weather_factor = 1.0
        if weather == "Rainy":
            weather_factor = 0.82
            temp = random.randint(20, 28)
        elif weather == "Stormy":
            weather_factor = 0.65
            temp = random.randint(18, 25)
        elif weather == "Hot":
            weather_factor = 1.12
            temp = random.randint(33, 42)
        
        total_waste = round((base_waste + trend) * weather_factor + random.uniform(-2, 2), 1)
        
        # Category breakdown
        recyclable = round(total_waste * random.uniform(0.25, 0.35), 1)
        biodegradable = round(total_waste * random.uniform(0.30, 0.40), 1)
        hazardous = round(total_waste * random.uniform(0.03, 0.08), 1)
        general = round(total_waste - recyclable - biodegradable - hazardous, 1)
        
        data.append({
            "date": date.strftime("%Y-%m-%d"),
            "day": date.strftime("%a"),
            "total_waste": max(0, total_waste),
            "recyclable": max(0, recyclable),
            "biodegradable": max(0, biodegradable),
            "hazardous": max(0, hazardous),
            "general": max(0, general),
            "weather": weather,
            "temperature": temp,
            "collection_efficiency": round(random.uniform(78, 98), 1)
        })
    return data

def generate_forecast(historical):
    """Simple forecast using moving average + trend extrapolation"""
    predictions = []
    last_date = datetime.strptime(historical[-1]["date"], "%Y-%m-%d")
    
    # Calculate recent trend from last 7 days
    recent_values = [d["total_waste"] for d in historical[-7:]]
    avg = sum(recent_values) / len(recent_values)
    trend = (recent_values[-1] - recent_values[0]) / 7
    
    weather_forecast = ["Sunny", "Sunny", "Cloudy", "Rainy", "Sunny", "Hot", "Cloudy"]
    
    for i in range(1, 8):
        date = last_date + timedelta(days=i)
        day_of_week = date.weekday()
        
        predicted = avg + trend * i + random.uniform(-1.5, 1.5)
        
        # Weekend adjustment
        if day_of_week >= 5:
            predicted *= 0.78
        if day_of_week == 0:
            predicted *= 1.12
        
        weather = weather_forecast[i - 1]
        if weather == "Rainy":
            predicted *= 0.85
        elif weather == "Hot":
            predicted *= 1.10
        
        predicted = round(max(20, predicted), 1)
        confidence = round(95 - (i * 3) + random.uniform(-2, 2), 1)
        
        predictions.append({
            "date": date.strftime("%Y-%m-%d"),
            "day": date.strftime("%a"),
            "predicted_waste": predicted,
            "confidence": max(70, min(98, confidence)),
            "weather_forecast": weather,
            "recommended_trucks": max(3, math.ceil(predicted / 15)),
            "optimal_collection_time": "6:00 AM" if weather != "Hot" else "5:00 AM"
        })
    return predictions

@app.route('/api/analytics/forecast', methods=['GET'])
def get_forecast():
    historical = generate_historical_data()
    forecast = generate_forecast(historical)
    
    # Summary stats
    total_30d = round(sum(d["total_waste"] for d in historical), 1)
    avg_daily = round(total_30d / 30, 1)
    recycling_rate = round(sum(d["recyclable"] for d in historical) / total_30d * 100, 1)
    peak_day = max(historical, key=lambda x: x["total_waste"])
    
    # Weather impact analysis
    weather_impact = {}
    for d in historical:
        w = d["weather"]
        if w not in weather_impact:
            weather_impact[w] = []
        weather_impact[w].append(d["total_waste"])
    weather_summary = {k: round(sum(v)/len(v), 1) for k, v in weather_impact.items()}
    
    return jsonify({
        "historical": historical,
        "forecast": forecast,
        "summary": {
            "total_30_days": total_30d,
            "avg_daily": avg_daily,
            "recycling_rate": recycling_rate,
            "peak_day": peak_day["date"],
            "peak_waste": peak_day["total_waste"],
            "weather_impact": weather_summary
        }
    })

# --- SMART CHATBOT ENGINE ---
import re

CHATBOT_RESPONSES = {
    "greet": {
        "patterns": ["hello", "hi", "hey", "good morning", "good evening", "good afternoon", "howdy"],
        "responses": [
            "Hello! 👋 I'm EcoBot, your Smart Waste Management assistant. How can I help you today?",
            "Hi there! 🌿 I'm here to help with waste management, recycling tips, and more. What would you like to know?",
        ]
    },
    "plastic_disposal": {
        "patterns": ["plastic", "bottle", "plastic bottle", "pet bottle", "plastic bag"],
        "responses": [
            "♻️ **Plastic Disposal Guide:**\n\n• Clean & flatten plastic bottles before recycling\n• Check the resin code (1-7) on the bottom\n• PET (1) and HDPE (2) are the most commonly recycled\n• **Avoid** putting plastic bags in curbside recycling — take them to store drop-off points\n• Plastic containers should be rinsed to remove food residue\n\n📍 You can drop off plastics at **BBMP Dry Waste Center, Koramangala** (7 AM - 7 PM)",
        ]
    },
    "glass_disposal": {
        "patterns": ["glass", "bottle glass", "jar", "mirror"],
        "responses": [
            "🫙 **Glass Disposal Guide:**\n\n• Rinse glass containers before recycling\n• Remove metal lids (recycle separately)\n• **Do NOT** recycle broken glass, mirrors, or window glass\n• Sort by color (clear, green, brown) if required\n• Glass is 100% recyclable and can be recycled endlessly!\n\n📍 Drop off at **Bangalore Eco Center, Indiranagar** (8 AM - 6 PM)",
        ]
    },
    "e_waste": {
        "patterns": ["e-waste", "electronic", "battery", "phone", "computer", "laptop", "charger", "ewaste"],
        "responses": [
            "🔋 **E-Waste Disposal Guide:**\n\n• **Never** throw electronics in regular bins — they contain toxic materials\n• Remove batteries and recycle them separately at designated drop-offs\n• Old phones/laptops can be traded in at manufacturer stores\n• Search for certified e-waste recyclers in your area\n• BBMP runs periodic e-waste collection drives\n\n⚠️ E-waste makes up 2% of landfill but 70% of toxic waste!",
        ]
    },
    "schedule": {
        "patterns": ["schedule", "collection", "pickup", "when", "time", "truck come", "garbage truck"],
        "responses": [
            "🚛 **Collection Schedule:**\n\n• **Wet Waste:** Daily pickup between 7:00 - 9:00 AM\n• **Dry Waste:** Every Wednesday & Saturday, 9:00 - 11:00 AM\n• **Hazardous Waste:** First Sunday of every month\n• **E-Waste:** Quarterly collection drives (check BBMP portal)\n\n💡 Tip: Use the **City Analytics** tab to see real-time bin fill levels and the **Truck Tracking** tab to monitor collection trucks!",
        ]
    },
    "compost": {
        "patterns": ["compost", "food waste", "kitchen waste", "organic", "wet waste", "biodegradable"],
        "responses": [
            "🌱 **Composting & Wet Waste Guide:**\n\n• Separate food scraps, fruit peels, and vegetable waste\n• Start a home compost bin — it reduces waste by 30%!\n• Add dry leaves as 'brown material' to balance moisture\n• Avoid composting meat, dairy, and oily foods\n• Finished compost makes excellent garden fertilizer\n\n🏠 BBMP mandates bulk generators to compost on-site!",
        ]
    },
    "recycle_center": {
        "patterns": ["recycling center", "drop off", "where to recycle", "nearest center", "recycle near"],
        "responses": [
            "📍 **Nearest Recycling Centers in Bangalore:**\n\n1. **Bangalore Eco Center** — Indiranagar (8 AM - 6 PM)\n2. **Green Planet Recyclers** — Mavalli (9 AM - 5 PM)\n3. **BBMP Dry Waste Center** — Koramangala (7 AM - 7 PM)\n4. **EcoWaste Solutions** — Jayanagar (10 AM - 4 PM)\n5. **Saahas Zero Waste** — HSR Layout (8 AM - 8 PM)\n\n💡 Use the **Recycling** tab to see centers on a map!",
        ]
    },
    "complaint": {
        "patterns": ["complain", "complaint", "report", "issue", "problem", "not collected", "missed", "smell", "overflow"],
        "responses": [
            "📢 **Report an Issue:**\n\n• **Missed Collection?** Call BBMP helpline: 1533 or use the BBMP Sahaaya app\n• **Overflowing Bin?** Report via our **City Analytics** dashboard — we flag bins above 80% automatically\n• **Illegal Dumping?** Report to BBMP Marshal on 080-22660000\n• **Foul Smell?** Request a sanitation team via BBMP portal\n\n💡 Our system auto-generates alerts for high-priority bins!",
        ]
    },
    "hazardous": {
        "patterns": ["hazardous", "chemical", "paint", "medicine", "medical", "syringe", "toxic"],
        "responses": [
            "☣️ **Hazardous Waste Guide:**\n\n• **Medicines:** Return expired meds to pharmacies — never flush them\n• **Chemicals/Paint:** Take to hazardous waste collection events\n• **Medical Waste:** Use designated biomedical waste bins (yellow)\n• **Batteries:** Drop at e-waste collection points\n\n⚠️ Our sensors detect gas levels > 400 ppm to flag hazardous bins automatically!",
        ]
    },
    "tips": {
        "patterns": ["tips", "reduce waste", "save", "environment", "green", "eco", "sustainable"],
        "responses": [
            "🌍 **Eco Tips to Reduce Waste:**\n\n1. 🛍️ Carry reusable bags — say no to single-use plastic\n2. 🥤 Use a reusable water bottle and coffee cup\n3. 🏠 Compost kitchen waste at home\n4. 📦 Buy in bulk to reduce packaging\n5. 👕 Donate or upcycle old clothes\n6. 📱 Repair electronics instead of replacing them\n7. 🧴 Refill containers at zero-waste stores\n\n💡 Small changes = big impact! The average person generates 4.4 lbs of waste daily.",
        ]
    },
    "about": {
        "patterns": ["about", "what is", "smartwaste", "this app", "features", "what can you do"],
        "responses": [
            "🏙️ **About SmartWaste:**\n\nSmartWaste is an AI-powered waste management platform featuring:\n\n• 📊 **City Analytics** — Real-time IoT bin monitoring\n• 🚛 **Truck Tracking** — GPS fleet management\n• ♻️ **Smart Recycling** — Personalized recycling recommendations\n• 📈 **Predictive Analytics** — AI waste forecasting with weather data\n• 📷 **Live Scanner** — Computer vision waste classifier\n• 🤖 **EcoBot** — That's me! Your waste management assistant\n\nHow can I help you today?",
        ]
    },
}

def get_chatbot_response(message):
    msg = message.lower().strip()
    
    # Check each intent
    best_match = None
    best_score = 0
    
    for intent, data in CHATBOT_RESPONSES.items():
        for pattern in data["patterns"]:
            if pattern in msg:
                score = len(pattern)
                if score > best_score:
                    best_score = score
                    best_match = intent
    
    if best_match:
        return random.choice(CHATBOT_RESPONSES[best_match]["responses"])
    
    # Default response
    return "🤔 I'm not sure I understand that. Here are some things I can help with:\n\n• **Waste disposal** — Ask about plastic, glass, e-waste, composting\n• **Collection schedule** — When trucks come for pickup\n• **Recycling centers** — Nearest drop-off locations\n• **Eco tips** — How to reduce waste\n• **Report issues** — Complaints and missed collections\n• **About** — Learn about SmartWaste features\n\nTry asking something like *\"How do I recycle plastic?\"* or *\"When is garbage collection?\"*"

@app.route('/api/chatbot', methods=['POST'])
def chatbot():
    data = request.get_json()
    message = data.get("message", "")
    response = get_chatbot_response(message)
    return jsonify({"response": response})

# --- CITIZEN COMPLAINT SYSTEM ---
import uuid

COMPLAINTS = []

COMPLAINT_CATEGORIES = [
    "Overflowing Bin",
    "Missed Collection",
    "Illegal Dumping",
    "Foul Smell / Odor",
    "Hazardous Waste",
    "Damaged Bin",
    "Other"
]

@app.route('/api/complaints', methods=['GET'])
def get_complaints():
    return jsonify(sorted(COMPLAINTS, key=lambda x: x['timestamp'], reverse=True))

@app.route('/api/complaints', methods=['POST'])
def submit_complaint():
    data = request.get_json()
    complaint = {
        "id": str(uuid.uuid4())[:8].upper(),
        "category": data.get("category", "Other"),
        "description": data.get("description", ""),
        "location": data.get("location", ""),
        "lat": data.get("lat"),
        "lng": data.get("lng"),
        "name": data.get("name", "Anonymous"),
        "phone": data.get("phone", ""),
        "status": "Submitted",
        "timestamp": datetime.now().isoformat(),
        "severity": data.get("severity", "Medium"),
    }
    COMPLAINTS.append(complaint)
    return jsonify({"success": True, "complaint_id": complaint["id"], "message": f"Complaint #{complaint['id']} submitted successfully. BBMP has been notified."})

@app.route('/api/complaints/<complaint_id>/status', methods=['PATCH'])
def update_complaint_status(complaint_id):
    data = request.get_json()
    for c in COMPLAINTS:
        if c['id'] == complaint_id:
            c['status'] = data.get('status', c['status'])
            return jsonify({"success": True})
    return jsonify({"error": "Not found"}), 404

@app.route('/api/complaints/categories', methods=['GET'])
def get_complaint_categories():
    return jsonify(COMPLAINT_CATEGORIES)

# --- OPEN DATA EXPORT ENDPOINTS ---
import csv
import io

@app.route('/api/export/bins', methods=['GET'])
def export_bins():
    fmt = request.args.get('format', 'json')
    for b in BINS:
        b['type'] = classify_waste(b['moisture'], b['gas'])
    if fmt == 'csv':
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=['id','address','type','fill_level','moisture','gas','lat','lng'])
        writer.writeheader()
        for b in BINS:
            writer.writerow({
                'id': b['id'], 'address': b['address'], 'type': b['type'],
                'fill_level': b['fill_level'], 'moisture': b['moisture'], 'gas': b['gas'],
                'lat': b['location']['lat'], 'lng': b['location']['lng']
            })
        return Response(output.getvalue(), mimetype='text/csv',
                        headers={"Content-Disposition": "attachment;filename=smartwaste_bins.csv"})
    return jsonify(BINS)

@app.route('/api/export/recycling-centers', methods=['GET'])
def export_recycling_centers():
    fmt = request.args.get('format', 'json')
    if fmt == 'csv':
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=['name','address','hours','accepts','lat','lng'])
        writer.writeheader()
        for c in RECYCLING_CENTERS:
            writer.writerow({
                'name': c['name'], 'address': c['address'], 'hours': c['hours'],
                'accepts': ', '.join(c['accepts']),
                'lat': c['location']['lat'], 'lng': c['location']['lng']
            })
        return Response(output.getvalue(), mimetype='text/csv',
                        headers={"Content-Disposition": "attachment;filename=recycling_centers.csv"})
    return jsonify(RECYCLING_CENTERS)

@app.route('/api/export/analytics', methods=['GET'])
def export_analytics():
    fmt = request.args.get('format', 'json')
    historical = generate_historical_data()
    if fmt == 'csv':
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=['date','day','total_waste','recyclable','biodegradable','hazardous','general','weather','temperature','collection_efficiency'])
        writer.writeheader()
        for d in historical:
            writer.writerow(d)
        return Response(output.getvalue(), mimetype='text/csv',
                        headers={"Content-Disposition": "attachment;filename=waste_analytics.csv"})
    return jsonify(historical)

@app.route('/api/export/complaints', methods=['GET'])
def export_complaints():
    fmt = request.args.get('format', 'json')
    if fmt == 'csv':
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=['id','category','description','location','lat','lng','name','status','severity','timestamp'])
        writer.writeheader()
        for c in COMPLAINTS:
            writer.writerow({k: c.get(k,'') for k in ['id','category','description','location','lat','lng','name','status','severity','timestamp']})
        return Response(output.getvalue(), mimetype='text/csv',
                        headers={"Content-Disposition": "attachment;filename=complaints.csv"})
    return jsonify(COMPLAINTS)

# --- MUNICIPAL DASHBOARD ENGINE ---
ZONES = [
    {"id": "north", "name": "North Bangalore", "color": "#3b82f6", "center": {"lat": 13.0200, "lng": 77.5900}},
    {"id": "south", "name": "South Bangalore", "color": "#10b981", "center": {"lat": 12.9100, "lng": 77.5850}},
    {"id": "east", "name": "East Bangalore", "color": "#f59e0b", "center": {"lat": 12.9600, "lng": 77.6400}},
    {"id": "west", "name": "West Bangalore", "color": "#8b5cf6", "center": {"lat": 12.9600, "lng": 77.5400}},
    {"id": "central", "name": "Central Bangalore", "color": "#ef4444", "center": {"lat": 12.9716, "lng": 77.5946}},
]

@app.route('/api/municipal/dashboard', methods=['GET'])
def municipal_dashboard():
    # Generate heatmap data points (waste density across the city)
    heatmap_points = []
    for _ in range(60):
        lat = 12.90 + random.uniform(0, 0.12)
        lng = 77.54 + random.uniform(0, 0.12)
        intensity = random.uniform(0.2, 1.0)
        heatmap_points.append({"lat": lat, "lng": lng, "intensity": round(intensity, 2)})

    # Zone-level analytics
    zone_data = []
    for zone in ZONES:
        total_bins = random.randint(40, 120)
        active_bins = total_bins - random.randint(0, 8)
        avg_fill = round(random.uniform(35, 85), 1)
        critical_count = random.randint(0, 12)
        waste_today = round(random.uniform(8, 25), 1)
        efficiency = round(random.uniform(75, 98), 1)
        
        zone_data.append({
            **zone,
            "total_bins": total_bins,
            "active_bins": active_bins,
            "avg_fill_level": avg_fill,
            "critical_bins": critical_count,
            "waste_collected_today": waste_today,
            "collection_efficiency": efficiency,
            "status": "Critical" if avg_fill > 75 or critical_count > 8 else ("Warning" if avg_fill > 55 else "Normal"),
        })

    # City-wide KPIs
    total_bins_city = sum(z["total_bins"] for z in zone_data)
    total_active = sum(z["active_bins"] for z in zone_data)
    total_waste_today = round(sum(z["waste_collected_today"] for z in zone_data), 1)
    avg_efficiency = round(sum(z["collection_efficiency"] for z in zone_data) / len(zone_data), 1)
    critical_zones = [z for z in zone_data if z["status"] == "Critical"]

    # Weekly waste trend (7 days)
    weekly_trend = []
    for i in range(7):
        d = datetime.now() - timedelta(days=6-i)
        weekly_trend.append({
            "day": d.strftime("%a"),
            "date": d.strftime("%Y-%m-%d"),
            "waste": round(random.uniform(55, 95), 1),
            "target": 70,
        })

    # Critical alerts
    alerts = []
    alert_types = [
        ("Bin overflow detected", "danger"),
        ("Hazardous gas levels elevated", "danger"),
        ("Collection truck delayed", "warning"),
        ("Scheduled maintenance due", "info"),
        ("Citizen complaint received", "warning"),
    ]
    for i in range(random.randint(3, 6)):
        t = random.choice(alert_types)
        zone = random.choice(ZONES)
        minutes_ago = random.randint(2, 120)
        alerts.append({
            "message": f"{t[0]} in {zone['name']}",
            "severity": t[1],
            "time_ago": f"{minutes_ago} min ago" if minutes_ago < 60 else f"{minutes_ago // 60}h ago",
            "zone": zone["name"]
        })

    return jsonify({
        "zones": zone_data,
        "heatmap": heatmap_points,
        "kpis": {
            "total_bins": total_bins_city,
            "active_bins": total_active,
            "waste_today": total_waste_today,
            "avg_efficiency": avg_efficiency,
            "critical_zones_count": len(critical_zones),
            "citizen_satisfaction": round(random.uniform(82, 96), 1),
        },
        "weekly_trend": weekly_trend,
        "alerts": alerts,
    })

# --- NEW CV STREAM ENDPOINT ---
@app.route('/api/video_feed')
def video_feed():
    try:
        from inference import generate_frames
        return Response(generate_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def simulator_thread():
    """
    Simulates real-time IoT sensor incoming data
    """
    while True:
        for b in BINS:
            # Randomly increase fill level
            b['fill_level'] = min(100, b['fill_level'] + random.randint(0, 3))
            
            # Simulated emptying of bin once it hits 100 and it's 'picked up' (random chance)
            if b['fill_level'] >= 100:
                if random.random() > 0.5: # 50% chance to simulate pickup
                    b['fill_level'] = random.randint(0, 10)
            
            # Fluctuate moisture and gas to simulate adding new types of waste
            b['moisture'] = max(0, min(100, b['moisture'] + random.randint(-5, 5)))
            b['gas'] = max(50, min(600, b['gas'] + random.randint(-20, 20)))
            
        for t in TRUCKS:
            if t['status'] == "Active":
                # slightly move lat/lng by a very small degree
                t['location']['lat'] += random.uniform(-0.001, 0.001)
                t['location']['lng'] += random.uniform(-0.001, 0.001)
                t['fuel'] = max(0, t['fuel'] - random.uniform(0.1, 0.5))
            
        time.sleep(5) # Update every 5 seconds

if __name__ == '__main__':
    # Start the background IoT data simulator
    threading.Thread(target=simulator_thread, daemon=True).start()
    app.run(debug=True, port=5000, use_reloader=False)
