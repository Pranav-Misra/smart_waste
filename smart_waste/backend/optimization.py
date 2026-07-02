import math

def calculate_distance(p1, p2):
    # Euclidean distance for simplicity in prototype
    # In reality, spherical distance (Haversine) or Mapping API routes should be used.
    return math.sqrt((p1['lat'] - p2['lat'])**2 + (p1['lng'] - p2['lng'])**2)

def optimize_route(bins, start_location, threshold=80):
    """
    A simple greedy nearest-neighbor formulation for TSP.
    Filters bins beyond the fill threshold and route them.
    """
    targets = [b for b in bins if b['fill_level'] >= threshold]
    
    if not targets:
        return []
        
    route = []
    current_location = start_location
    unvisited = targets.copy()
    
    while unvisited:
        nearest = min(unvisited, key=lambda b: calculate_distance(current_location, b['location']))
        route.append(nearest)
        current_location = nearest['location']
        unvisited.remove(nearest)
        
    return route
