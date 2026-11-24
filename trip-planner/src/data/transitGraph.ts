export interface AirportHub {
  iata: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  operator: string;
}

export interface RailHub {
  id: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  operator: string;
  officialUrl: string;
  isHighSpeed?: boolean;
}

export interface MountainRoadhead {
  id: string;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  nearestRailheadId: string;
  nearestAirportIata: string;
  highwayNumber?: string;
  busOperator: string;
  busUrl: string;
  isTrekStart?: boolean;
  trekDistanceKm?: number;
  trekDurationMinutes?: number;
}

// 1. Real Commercial Airports Worldwide
export const COMMERCIAL_AIRPORTS: AirportHub[] = [
  // India
  { iata: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India', lat: 28.5562, lon: 77.1000, operator: 'Air India / IndiGo' },
  { iata: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'India', lat: 19.0896, lon: 72.8656, operator: 'Air India / IndiGo' },
  { iata: 'BLR', name: 'Kempegowda International Airport', city: 'Bengaluru', country: 'India', lat: 13.1986, lon: 77.7066, operator: 'IndiGo / Akasa Air' },
  { iata: 'MAA', name: 'Chennai International Airport', city: 'Chennai', country: 'India', lat: 12.9941, lon: 80.1709, operator: 'Air India / IndiGo' },
  { iata: 'CCU', name: 'Netaji Subhash Chandra Bose Intl', city: 'Kolkata', country: 'India', lat: 22.6547, lon: 88.4467, operator: 'IndiGo / SpiceJet' },
  { iata: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'India', lat: 17.2403, lon: 78.4294, operator: 'IndiGo / Air India' },
  { iata: 'IXC', name: 'Shaheed Bhagat Singh Intl Airport', city: 'Chandigarh', country: 'India', lat: 30.6735, lon: 76.7885, operator: 'IndiGo / Vistara / Alliance Air' },
  { iata: 'DED', name: 'Dehradun Jolly Grant Airport', city: 'Dehradun', country: 'India', lat: 30.1897, lon: 78.1803, operator: 'IndiGo / Alliance Air' },
  { iata: 'SLV', name: 'Shimla Jubbarhatti Airport', city: 'Shimla', country: 'India', lat: 31.0818, lon: 77.0682, operator: 'Alliance Air' },
  { iata: 'KUU', name: 'Kullu–Manali Airport (Bhuntar)', city: 'Kullu', country: 'India', lat: 31.8767, lon: 77.1542, operator: 'Alliance Air' },
  { iata: 'DHM', name: 'Kangra Airport (Gaggal/Dharamshala)', city: 'Dharamshala', country: 'India', lat: 32.1651, lon: 76.2634, operator: 'IndiGo / SpiceJet' },
  { iata: 'IXL', name: 'Kushok Bakula Rimpochee Airport', city: 'Leh', country: 'India', lat: 34.1359, lon: 77.5465, operator: 'Air India / IndiGo' },
  { iata: 'SXR', name: 'Sheikh ul-Alam International Airport', city: 'Srinagar', country: 'India', lat: 33.9871, lon: 74.7744, operator: 'Air India / IndiGo' },
  { iata: 'ATQ', name: 'Sri Guru Ram Dass Jee Intl Airport', city: 'Amritsar', country: 'India', lat: 31.7096, lon: 74.7973, operator: 'Air India / IndiGo' },
  { iata: 'JAI', name: 'Jaipur International Airport', city: 'Jaipur', country: 'India', lat: 26.8242, lon: 75.8122, operator: 'IndiGo / Air India' },
  { iata: 'VNS', name: 'Lal Bahadur Shastri International Airport', city: 'Varanasi', country: 'India', lat: 25.4524, lon: 82.8593, operator: 'IndiGo / Air India' },
  { iata: 'GOI', name: 'Dabolim / Manohar International (Mopa)', city: 'Goa', country: 'India', lat: 15.3808, lon: 73.8314, operator: 'IndiGo / Akasa Air' },
  { iata: 'COK', name: 'Cochin International Airport', city: 'Kochi', country: 'India', lat: 10.1520, lon: 76.3920, operator: 'Air India / IndiGo' },
  { iata: 'IXB', name: 'Bagdogra Airport (Siliguri/Darjeeling)', city: 'Siliguri', country: 'India', lat: 26.6812, lon: 88.3286, operator: 'IndiGo / SpiceJet' },
  { iata: 'GAU', name: 'Lokpriya Gopinath Bordoloi Intl', city: 'Guwahati', country: 'India', lat: 26.1061, lon: 91.5859, operator: 'IndiGo / Air India' },

  // Nepal & Himalayas
  { iata: 'KTM', name: 'Tribhuvan International Airport', city: 'Kathmandu', country: 'Nepal', lat: 27.6966, lon: 85.3591, operator: 'Nepal Airlines / Buddha Air' },
  { iata: 'LUA', name: 'Tenzing-Hillary Airport (Lukla)', city: 'Lukla', country: 'Nepal', lat: 27.6869, lon: 86.7297, operator: 'Tara Air / Summit Air' },
  { iata: 'PKR', name: 'Pokhara International Airport', city: 'Pokhara', country: 'Nepal', lat: 28.1997, lon: 83.9820, operator: 'Buddha Air / Yeti Airlines' },

  // Europe
  { iata: 'LHR', name: 'London Heathrow Airport', city: 'London', country: 'United Kingdom', lat: 51.4700, lon: -0.4543, operator: 'British Airways' },
  { iata: 'LGW', name: 'London Gatwick Airport', city: 'London', country: 'United Kingdom', lat: 51.1537, lon: -0.1821, operator: 'easyJet / British Airways' },
  { iata: 'CDG', name: 'Paris Charles de Gaulle', city: 'Paris', country: 'France', lat: 49.0097, lon: 2.5479, operator: 'Air France' },
  { iata: 'ORY', name: 'Paris Orly Airport', city: 'Paris', country: 'France', lat: 48.7262, lon: 2.3652, operator: 'Transavia / Air France' },
  { iata: 'FCO', name: 'Rome Leonardo da Vinci Fiumicino', city: 'Rome', country: 'Italy', lat: 41.8003, lon: 12.2389, operator: 'ITA Airways' },
  { iata: 'AMS', name: 'Amsterdam Airport Schiphol', city: 'Amsterdam', country: 'Netherlands', lat: 52.3105, lon: 4.7683, operator: 'KLM' },
  { iata: 'BCN', name: 'Josep Tarradellas Barcelona-El Prat', city: 'Barcelona', country: 'Spain', lat: 41.2974, lon: 2.0833, operator: 'Vueling / Iberia' },
  { iata: 'MAD', name: 'Adolfo Suárez Madrid-Barajas', city: 'Madrid', country: 'Spain', lat: 40.4839, lon: -3.5680, operator: 'Iberia' },
  { iata: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany', lat: 50.0379, lon: 8.5622, operator: 'Lufthansa' },
  { iata: 'MUC', name: 'Munich Airport', city: 'Munich', country: 'Germany', lat: 48.3537, lon: 11.7750, operator: 'Lufthansa' },
  { iata: 'BER', name: 'Berlin Brandenburg Airport', city: 'Berlin', country: 'Germany', lat: 52.3667, lon: 13.5033, operator: 'Lufthansa / Eurowings' },
  { iata: 'ZRH', name: 'Zurich Airport', city: 'Zurich', country: 'Switzerland', lat: 47.4582, lon: 8.5555, operator: 'SWISS' },
  { iata: 'GVA', name: 'Geneva Airport', city: 'Geneva', country: 'Switzerland', lat: 46.2370, lon: 6.1092, operator: 'SWISS / easyJet' },
  { iata: 'VIE', name: 'Vienna International Airport', city: 'Vienna', country: 'Austria', lat: 48.1103, lon: 16.5697, operator: 'Austrian Airlines' },
  { iata: 'ATH', name: 'Athens International Airport', city: 'Athens', country: 'Greece', lat: 37.9356, lon: 23.9484, operator: 'Aegean Airlines' },
  { iata: 'JTR', name: 'Santorini (Thira) International', city: 'Santorini', country: 'Greece', lat: 36.3992, lon: 25.4793, operator: 'Olympic Air / Sky Express' },
  { iata: 'EDI', name: 'Edinburgh Airport', city: 'Edinburgh', country: 'United Kingdom', lat: 55.9508, lon: -3.3725, operator: 'British Airways / easyJet' },
  { iata: 'DUB', name: 'Dublin Airport', city: 'Dublin', country: 'Ireland', lat: 53.4264, lon: -6.2499, operator: 'Aer Lingus / Ryanair' },

  // Americas
  { iata: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'United States', lat: 40.6413, lon: -73.7781, operator: 'Delta / JetBlue' },
  { iata: 'EWR', name: 'Newark Liberty International', city: 'New York', country: 'United States', lat: 40.6895, lon: -74.1745, operator: 'United Airlines' },
  { iata: 'BOS', name: 'Boston Logan International', city: 'Boston', country: 'United States', lat: 42.3656, lon: -71.0096, operator: 'Delta / JetBlue' },
  { iata: 'ORD', name: 'Chicago O’Hare International', city: 'Chicago', country: 'United States', lat: 41.9742, lon: -87.9073, operator: 'United / American' },
  { iata: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'United States', lat: 33.9416, lon: -118.4085, operator: 'Delta / United' },
  { iata: 'SFO', name: 'San Francisco International', city: 'San Francisco', country: 'United States', lat: 37.6213, lon: -122.3790, operator: 'United Airlines' },
  { iata: 'SEA', name: 'Seattle-Tacoma International', city: 'Seattle', country: 'United States', lat: 47.4502, lon: -122.3088, operator: 'Alaska Airlines' },
  { iata: 'MIA', name: 'Miami International Airport', city: 'Miami', country: 'United States', lat: 25.7959, lon: -80.2870, operator: 'American Airlines' },
  { iata: 'YYZ', name: 'Toronto Pearson International', city: 'Toronto', country: 'Canada', lat: 43.6777, lon: -79.6248, operator: 'Air Canada' },
  { iata: 'YYC', name: 'Calgary International (Banff Gateway)', city: 'Calgary', country: 'Canada', lat: 51.1215, lon: -114.0076, operator: 'WestJet / Air Canada' },
  { iata: 'PHX', name: 'Phoenix Sky Harbor (Grand Canyon Gateway)', city: 'Phoenix', country: 'United States', lat: 33.4342, lon: -112.0080, operator: 'American / Southwest' },
  { iata: 'FLG', name: 'Flagstaff Pulliam Airport (Grand Canyon)', city: 'Flagstaff', country: 'United States', lat: 35.1384, lon: -111.6710, operator: 'American Eagle' },
  { iata: 'CUZ', name: 'Alejandro Velasco Astete (Machu Picchu Gateway)', city: 'Cusco', country: 'Peru', lat: -13.5357, lon: -71.9388, operator: 'LATAM Peru' },
  { iata: 'LIM', name: 'Jorge Chávez International Airport', city: 'Lima', country: 'Peru', lat: -12.0219, lon: -77.1143, operator: 'LATAM Peru' },

  // Asia & Pacific
  { iata: 'HND', name: 'Tokyo Haneda Airport', city: 'Tokyo', country: 'Japan', lat: 35.5494, lon: 139.7798, operator: 'Japan Airlines / ANA' },
  { iata: 'NRT', name: 'Narita International Airport', city: 'Tokyo', country: 'Japan', lat: 35.7720, lon: 140.3929, operator: 'ANA / JAL' },
  { iata: 'ITM', name: 'Osaka Itami Airport', city: 'Osaka', country: 'Japan', lat: 34.7855, lon: 135.4382, operator: 'JAL / ANA' },
  { iata: 'KIX', name: 'Kansai International Airport', city: 'Osaka/Kyoto', country: 'Japan', lat: 34.4347, lon: 135.2440, operator: 'Peach / JAL' },
  { iata: 'SIN', name: 'Singapore Changi Airport', city: 'Singapore', country: 'Singapore', lat: 1.3644, lon: 103.9915, operator: 'Singapore Airlines' },
  { iata: 'BKK', name: 'Suvarnabhumi Airport', city: 'Bangkok', country: 'Thailand', lat: 13.6900, lon: 100.7501, operator: 'Thai Airways' },
  { iata: 'SYD', name: 'Sydney Kingsford Smith Airport', city: 'Sydney', country: 'Australia', lat: -33.9399, lon: 151.1753, operator: 'Qantas' },
  { iata: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'United Arab Emirates', lat: 25.2532, lon: 55.3657, operator: 'Emirates' },
];

// 2. Real Railway Hubs with Broad Gauge / High-Speed Track Networks
export const RAIL_HUBS: RailHub[] = [
  // Northern India Railheads
  { id: 'del_ndls', name: 'New Delhi Railway Station (NDLS)', city: 'Delhi', country: 'India', lat: 28.6430, lon: 77.2195, operator: 'Indian Railways (Northern Railway)', officialUrl: 'https://www.irctc.co.in', isHighSpeed: true },
  { id: 'del_nizamuddin', name: 'Hazrat Nizamuddin (NZM)', city: 'Delhi', country: 'India', lat: 28.5889, lon: 77.2533, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in' },
  { id: 'cdg_rail', name: 'Chandigarh Junction (CDG)', city: 'Chandigarh', country: 'India', lat: 30.7046, lon: 76.8295, operator: 'Indian Railways (Vande Bharat / Shatabdi)', officialUrl: 'https://www.irctc.co.in', isHighSpeed: true },
  { id: 'klk_rail', name: 'Kalka Railway Station (KLK) - Railhead for Shimla & Kinnaur', city: 'Kalka', country: 'India', lat: 30.8354, lon: 76.9351, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in' },
  { id: 'hw_rail', name: 'Haridwar Junction (HW) - Gateway to Garhwal Himalayas', city: 'Haridwar', country: 'India', lat: 29.9457, lon: 78.1642, operator: 'Indian Railways (Northern Railway)', officialUrl: 'https://www.irctc.co.in', isHighSpeed: true },
  { id: 'ynrk_rail', name: 'Yog Nagari Rishikesh (YNRK)', city: 'Rishikesh', country: 'India', lat: 30.0912, lon: 78.2985, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in' },
  { id: 'ddn_rail', name: 'Dehradun Railway Station (DDN)', city: 'Dehradun', country: 'India', lat: 30.3165, lon: 78.0322, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in' },
  { id: 'kgm_rail', name: 'Kathgodam Railway Station (KGM) - Railhead for Nainital & Kumaon', city: 'Kathgodam', country: 'India', lat: 29.2736, lon: 79.5447, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in' },
  { id: 'ptk_rail', name: 'Pathankot Cantt (PTKC) - Railhead for Dharamshala & Dalhousie', city: 'Pathankot', country: 'India', lat: 32.2688, lon: 75.6534, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in' },
  { id: 'jat_rail', name: 'Jammu Tawi (JAT) / Shri Mata Vaishno Devi Katra (SVDK)', city: 'Jammu/Katra', country: 'India', lat: 32.7061, lon: 74.8801, operator: 'Indian Railways (Vande Bharat Express)', officialUrl: 'https://www.irctc.co.in', isHighSpeed: true },

  // Rest of India
  { id: 'bom_csmt', name: 'Chhatrapati Shivaji Maharaj Terminus (CSMT)', city: 'Mumbai', country: 'India', lat: 18.9400, lon: 72.8353, operator: 'Indian Railways (Central Railway)', officialUrl: 'https://www.irctc.co.in', isHighSpeed: true },
  { id: 'blr_sbc', name: 'KSR Bengaluru City Junction (SBC)', city: 'Bengaluru', country: 'India', lat: 12.9784, lon: 77.5694, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in', isHighSpeed: true },
  { id: 'ccu_hwh', name: 'Howrah Junction (HWH)', city: 'Kolkata', country: 'India', lat: 22.5839, lon: 88.3426, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in', isHighSpeed: true },
  { id: 'maa_mas', name: 'Puratchi Thalaivar Dr. MGR Central (MAS)', city: 'Chennai', country: 'India', lat: 13.0827, lon: 80.2755, operator: 'Indian Railways', officialUrl: 'https://www.irctc.co.in', isHighSpeed: true },

  // Europe High-Speed Network
  { id: 'lon_stp', name: 'St Pancras International', city: 'London', country: 'United Kingdom', lat: 51.5314, lon: -0.1261, operator: 'Eurostar / Network Rail', officialUrl: 'https://www.eurostar.com', isHighSpeed: true },
  { id: 'par_nord', name: 'Gare du Nord / Gare de Lyon', city: 'Paris', country: 'France', lat: 48.8809, lon: 2.3553, operator: 'SNCF Voyageurs (TGV INOUI)', officialUrl: 'https://www.sncf-connect.com', isHighSpeed: true },
  { id: 'rom_ter', name: 'Roma Termini', city: 'Rome', country: 'Italy', lat: 41.9010, lon: 12.5018, operator: 'Trenitalia (Frecciarossa) / Italo', officialUrl: 'https://www.trenitalia.com', isHighSpeed: true },
  { id: 'ams_cen', name: 'Amsterdam Centraal', city: 'Amsterdam', country: 'Netherlands', lat: 52.3791, lon: 4.9003, operator: 'NS / Eurostar', officialUrl: 'https://www.ns.nl', isHighSpeed: true },
  { id: 'bcn_san', name: 'Barcelona Sants', city: 'Barcelona', country: 'Spain', lat: 41.3790, lon: 2.1400, operator: 'Renfe (AVE) / Ouigo', officialUrl: 'https://www.renfe.com', isHighSpeed: true },
  { id: 'mad_ato', name: 'Madrid Puerta de Atocha', city: 'Madrid', country: 'Spain', lat: 40.4068, lon: -3.6908, operator: 'Renfe (AVE)', officialUrl: 'https://www.renfe.com', isHighSpeed: true },
  { id: 'fra_hbf', name: 'Frankfurt (Main) Hauptbahnhof', city: 'Frankfurt', country: 'Germany', lat: 50.1071, lon: 8.6638, operator: 'Deutsche Bahn (ICE)', officialUrl: 'https://www.bahn.de', isHighSpeed: true },
  { id: 'muc_hbf', name: 'München Hauptbahnhof', city: 'Munich', country: 'Germany', lat: 48.1402, lon: 11.5583, operator: 'Deutsche Bahn (ICE)', officialUrl: 'https://www.bahn.de', isHighSpeed: true },
  { id: 'visp_sbb', name: 'Visp Station (Matterhorn / Zermatt Railhead)', city: 'Visp', country: 'Switzerland', lat: 46.2938, lon: 7.8821, operator: 'SBB / Matterhorn Gotthard Bahn', officialUrl: 'https://www.sbb.ch', isHighSpeed: true },
  { id: 'interlaken_sbb', name: 'Interlaken Ost (Jungfrau Gateway)', city: 'Interlaken', country: 'Switzerland', lat: 46.6908, lon: 7.8690, operator: 'Jungfraubahn / SBB', officialUrl: 'https://www.jungfrau.ch' },

  // USA & Japan
  { id: 'nyc_penn', name: 'Moynihan Train Hall at Penn Station', city: 'New York', country: 'United States', lat: 40.7505, lon: -73.9935, operator: 'Amtrak (Acela / Northeast Regional)', officialUrl: 'https://www.amtrak.com', isHighSpeed: true },
  { id: 'bos_sou', name: 'Boston South Station', city: 'Boston', country: 'United States', lat: 42.3523, lon: -71.0552, operator: 'Amtrak', officialUrl: 'https://www.amtrak.com', isHighSpeed: true },
  { id: 'tok_sta', name: 'Tokyo Station (Tokaido Shinkansen)', city: 'Tokyo', country: 'Japan', lat: 35.6812, lon: 139.7671, operator: 'JR Central', officialUrl: 'https://smart-ex.jp/en/', isHighSpeed: true },
  { id: 'kyo_sta', name: 'Kyoto Station', city: 'Kyoto', country: 'Japan', lat: 34.9858, lon: 135.7588, operator: 'JR Central', officialUrl: 'https://smart-ex.jp/en/', isHighSpeed: true },
  { id: 'ollanta_peru', name: 'Ollantaytambo Station (Machu Picchu Gateway)', city: 'Ollantaytambo', country: 'Peru', lat: -13.2585, lon: -72.2638, operator: 'PeruRail / Inca Rail', officialUrl: 'https://www.perurail.com' },
];

// 3. Known Mountain & Remote Roadheads
export const MOUNTAIN_ROADHEADS: MountainRoadhead[] = [
  // Kalpa & Kinnaur Valley
  {
    id: 'kalpa_roadhead',
    name: 'Kalpa / Reckong Peo (Kinnaur Valley)',
    region: 'Himachal Pradesh',
    country: 'India',
    lat: 31.5778,
    lon: 78.2286,
    nearestRailheadId: 'cdg_rail', // Chandigarh / Kalka Junction (~330 km via NH 5)
    nearestAirportIata: 'IXC', // Chandigarh International Airport (IXC)
    highwayNumber: 'NH 5 (Hindustan-Tibet Road)',
    busOperator: 'Himachal Road Transport Corporation (HRTC)',
    busUrl: 'https://www.hrtchp.com',
  },
  // Valley of Flowers
  {
    id: 'vof_govindghat',
    name: 'Govindghat / Pulna Trailhead',
    region: 'Uttarakhand',
    country: 'India',
    lat: 30.6253,
    lon: 79.5582,
    nearestRailheadId: 'hw_rail', // Haridwar Junction (~275 km via NH 7)
    nearestAirportIata: 'DED', // Dehradun Jolly Grant Airport
    highwayNumber: 'NH 7 (Badrinath Highway)',
    busOperator: 'Uttarakhand Transport Corporation (UTC) / GMOU',
    busUrl: 'https://utc.uk.gov.in',
    isTrekStart: true,
    trekDistanceKm: 14,
    trekDurationMinutes: 390,
  },
  // Kedarnath
  {
    id: 'ked_gaurikund',
    name: 'Sonprayag / Gaurikund (Kedarnath Trailhead)',
    region: 'Uttarakhand',
    country: 'India',
    lat: 30.6322,
    lon: 79.0305,
    nearestRailheadId: 'hw_rail', // Haridwar / Rishikesh
    nearestAirportIata: 'DED',
    highwayNumber: 'NH 107',
    busOperator: 'GMOU / Uttarakhand Transport',
    busUrl: 'https://utc.uk.gov.in',
    isTrekStart: true,
    trekDistanceKm: 16,
    trekDurationMinutes: 450,
  },
  // Spiti Valley / Kaza
  {
    id: 'spiti_kaza',
    name: 'Kaza (Spiti Valley)',
    region: 'Himachal Pradesh',
    country: 'India',
    lat: 32.2276,
    lon: 78.0560,
    nearestRailheadId: 'cdg_rail',
    nearestAirportIata: 'IXC',
    highwayNumber: 'NH 505',
    busOperator: 'HRTC Mountain Buses',
    busUrl: 'https://www.hrtchp.com',
  },
  // Manali
  {
    id: 'manali_roadhead',
    name: 'Manali (Kullu Valley)',
    region: 'Himachal Pradesh',
    country: 'India',
    lat: 32.2432,
    lon: 77.1892,
    nearestRailheadId: 'cdg_rail', // Chandigarh (~300 km via Kiratpur-Manali 4-lane)
    nearestAirportIata: 'KUU', // Bhuntar Airport (50 km) or IXC (300 km)
    highwayNumber: 'NH 3 / Kiratpur-Manali Expressway',
    busOperator: 'HRTC Volvo / HPTDC',
    busUrl: 'https://www.hrtchp.com',
  },
  // Har Ki Dun (Sankri Trailhead)
  {
    id: 'harkidun_sankri',
    name: 'Sankri (Har Ki Dun Trailhead)',
    region: 'Uttarakhand',
    country: 'India',
    lat: 31.0772,
    lon: 78.1818,
    nearestRailheadId: 'ddn_rail',
    nearestAirportIata: 'DED',
    highwayNumber: 'Mussorie-Barkot Road',
    busOperator: 'GMOU / Uttarakhand Transport',
    busUrl: 'https://utc.uk.gov.in',
    isTrekStart: true,
    trekDistanceKm: 27,
    trekDurationMinutes: 720,
  },
  // Triund / McLeod Ganj
  {
    id: 'triund_mcleod',
    name: 'McLeod Ganj / Dharamkot (Triund Trailhead)',
    region: 'Himachal Pradesh',
    country: 'India',
    lat: 32.2426,
    lon: 76.3213,
    nearestRailheadId: 'ptk_rail',
    nearestAirportIata: 'DHM',
    highwayNumber: 'NH 503',
    busOperator: 'HRTC',
    busUrl: 'https://www.hrtchp.com',
    isTrekStart: true,
    trekDistanceKm: 9,
    trekDurationMinutes: 240,
  },
  // Everest Base Camp (Lukla Trailhead)
  {
    id: 'ebc_lukla',
    name: 'Lukla / Tenzing-Hillary Trailhead',
    region: 'Khumbu',
    country: 'Nepal',
    lat: 27.6869,
    lon: 86.7297,
    nearestRailheadId: 'del_ndls',
    nearestAirportIata: 'LUA',
    busOperator: 'Sherpa Guide Trail Network',
    busUrl: 'https://ntb.gov.np',
    isTrekStart: true,
    trekDistanceKm: 65,
    trekDurationMinutes: 1800,
  },
  // Machu Picchu / Aguas Calientes
  {
    id: 'machu_picchu',
    name: 'Aguas Calientes (Machu Picchu Pueblo)',
    region: 'Cusco',
    country: 'Peru',
    lat: -13.1547,
    lon: -72.5255,
    nearestRailheadId: 'ollanta_peru',
    nearestAirportIata: 'CUZ',
    busOperator: 'Consettur Machu Picchu Bus',
    busUrl: 'https://consettur.com',
    isTrekStart: true,
    trekDistanceKm: 9,
    trekDurationMinutes: 210,
  },
];
