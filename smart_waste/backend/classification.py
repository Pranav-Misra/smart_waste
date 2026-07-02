def classify_waste(moisture, gas):
    """
    Determine waste type based on simulated sensor data
    Moisture (%) and Gas Level (ppm)
    """
    if moisture > 60:
        return "Biodegradable"  # Wet waste
    elif gas > 400:
        return "Hazardous"       # Toxic fumes
    else:
        return "Recyclable"      # Dry waste
