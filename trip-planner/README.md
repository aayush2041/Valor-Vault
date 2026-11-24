# OmniWay — Ad-Free Multi-Modal Trip Planner

**OmniWay** is a modern, high-performance multi-modal trip planner inspired by the core transit discovery engine of Rome2Rio, but completely re-architected to **eliminate all third-party advertisements, affiliate tracking cookies, sponsored cards, and booking redirect markups**.

---

## 🌟 Key Features

### 1. 100% Ad-Free & Direct Intelligence
- **Zero Third-Party Tracking**: No affiliate cookies, no sponsored popups, no fake prices gated behind third-party redirects.
- **Direct Official Operators**: Direct, transparent links straight to official operator platforms (e.g., Eurostar, SNCF Connect, Deutsche Bahn, Trenitalia, Renfe, Amtrak, JR Central, FlixBus) with zero commission markups.

### 2. Multi-Modal Routing Engine
Computes realistic door-to-door journeys across all modes of transport:
- 🚆 **High-Speed & Intercity Rail**: City-center to city-center routes (Eurostar, TGV, Frecciarossa, Shinkansen, Amtrak Acela, AVE).
- ✈️ **Commercial Aviation**: True door-to-door calculations (Airport express transit + check-in/security buffer + airtime + baggage claim + destination transit).
- 🚌 **Intercity Coaches**: Long-distance budget coach corridors (FlixBus, Megabus, Greyhound).
- 🚗 **Personal Vehicle & Driving**: Highway distance, travel times with rest breaks, fuel consumption, and highway toll estimates.
- ⛴️ **Ferries & Sea Crossings**: Island and maritime channels (e.g., Athens–Santorini, Channel, Irish Sea).
- 🔀 **Multi-Modal Transfers**: Station-to-station connections with walking and rapid transit.

### 3. Interactive Leaflet Route Map
- Visualizes origin (A) and destination (B) with custom pins.
- Mode-specific color-coded route geometries:
  - **Indigo**: High-Speed Rail
  - **Sky Blue**: Curved Geodesic Flight Paths
  - **Amber**: Coach / Bus
  - **Emerald**: Driving
  - **Teal**: Ferry / Maritime
- Interactive hover & selection: Hovering over an itinerary leg highlights that exact segment on the map.

### 4. Personal Itinerary & Trip Planner
- **Save to Trip**: Bookmark individual route options into a multi-day trip plan.
- **Cost & Carbon Tracker**: Live aggregation of total estimated budget ($) and carbon footprint (kg CO₂).
- **Export**: One-click printable itinerary and structured JSON export.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (>= 20.0.0)
- npm

### Installation & Run

```bash
# Navigate to trip-planner directory
cd trip-planner

# Install dependencies
npm install

# Start development server
npm run dev

# Or build and preview production release
npm run build
npm run preview
```

Open [http://localhost:5173](http://localhost:5173) in your browser.
