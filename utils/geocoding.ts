import * as Location from 'expo-location';

const LOCAL_LANDMARKS = [
  { lat: 28.5700, lng: 77.3800, address: 'Tower 3, Nirala Estate' },
  { lat: 28.5698, lng: 77.3812, address: 'Nirala Estate Market, Noida' },
  { lat: 28.5705, lng: 77.3802, address: 'The Cake Loom, Techzone 4' },
  { lat: 28.5695, lng: 77.3785, address: 'Baskin Robbins, Sector 16' },
  { lat: 28.5688, lng: 77.3778, address: 'Mithai Mahal, Patwari' },
  { lat: 28.5732, lng: 77.3828, address: 'Club House, Eco Village 1' },
  { lat: 28.5722, lng: 77.3842, address: 'Singhs Bakery, Sector 1' },
  { lat: 28.5800, lng: 77.3650, address: 'Sector 52 Metro, Noida' },
  { lat: 28.6080, lng: 77.4260, address: 'Gaur City Mall, Noida Ext' },
];

// Noise words to filter out from addresses
const BLOCKED_TERMS = ['division', 'meerut', 'uttar pradesh', 'india', 'state', 'district', 'postcode'];

export async function reverseGeocodeCoords(lat: number, lng: number): Promise<string> {
  // 1. Proximity match against known local landmarks (~150m radius)
  for (const lm of LOCAL_LANDMARKS) {
    const dLat = Math.abs(lm.lat - lat);
    const dLng = Math.abs(lm.lng - lng);
    if (dLat < 0.0015 && dLng < 0.0015) {
      return lm.address;
    }
  }

  // 2. Native expo-location reverse geocoding (Concise 2-part extraction)
  try {
    const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    if (results && results.length > 0) {
      const item = results[0];
      const primary = item.name || item.streetNumber || item.street;
      const secondary = item.district || item.subregion || item.city;

      if (primary && secondary && primary.toLowerCase() !== secondary.toLowerCase()) {
        const cleanSec = secondary.split(',')[0].trim();
        return `${primary}, ${cleanSec}`;
      }
      if (primary) return primary;
    }
  } catch (e) {
    // Ignore native failure
  }

  // 3. OpenStreetMap Nominatim reverse API (Concise landmark + neighborhood)
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      { headers: { 'User-Agent': 'EliteRideApp/1.0' } }
    );
    if (response.ok) {
      const data = await response.json();
      if (data && data.address) {
        const a = data.address;
        const place = a.amenity || a.shop || a.building || a.road;
        const area = a.suburb || a.residential || a.neighbourhood || a.city_district || a.city;

        if (place && area && place.toLowerCase() !== area.toLowerCase()) {
          return `${place}, ${area}`;
        }
        if (place) return place;
        if (area) return area;
        if (data.display_name) {
          // Take first 2 parts only and filter out division/state noise
          const parts = data.display_name.split(',')
            .map((s: string) => s.trim())
            .filter((s: string) => !BLOCKED_TERMS.some(term => s.toLowerCase().includes(term)) && !/^\d+$/.test(s));
          if (parts.length >= 2) {
            return `${parts[0]}, ${parts[1]}`;
          }
          if (parts.length === 1) return parts[0];
        }
      }
    }
  } catch (e) {
    // Network fallback
  }

  // 4. Clean concise sector fallback
  const sector = Math.floor(Math.abs(lat * 100) % 50) + 1;
  const block = String.fromCharCode(65 + (Math.floor(Math.abs(lng * 100)) % 6));
  return `Block ${block}, Sector ${sector}, Noida`;
}

export interface SearchResultItem {
  id: string;
  icon: string;
  title: string;
  sub: string;
  type?: 'recent' | 'saved';
  distance?: string;
  category?: 'airport' | 'home' | 'work' | 'medical' | 'shopping' | 'entertainment' | 'other';
}

const SEARCH_LANDMARKS: SearchResultItem[] = [
  { id: 'lm1', icon: '✈️', title: 'Indira Gandhi International Airport', sub: 'Terminal 3, New Delhi', distance: '32 km', category: 'airport' },
  { id: 'lm2', icon: '✈️', title: 'JFK International Airport', sub: 'Terminal 4 Arrivals, Queens, NY', distance: '18 km', category: 'airport' },
  { id: 'lm3', icon: '🚇', title: 'Sector 52 Metro Station', sub: 'Blue Line & Aqua Line Interchange, Noida', distance: '4.2 km', category: 'other' },
  { id: 'lm4', icon: '🚇', title: 'Noida City Centre Metro', sub: 'Sector 39, Noida, Uttar Pradesh', distance: '5.5 km', category: 'other' },
  { id: 'lm5', icon: '🛒', title: 'Gaur City Mall', sub: 'Gaur City 1, Sector 4, Greater Noida West', distance: '2.8 km', category: 'shopping' },
  { id: 'lm6', icon: '🛒', title: 'DLF Mall of India', sub: 'Sector 18, Noida, Uttar Pradesh', distance: '9.5 km', category: 'shopping' },
  { id: 'lm7', icon: '🏢', title: 'Tower 3, Nirala Estate', sub: 'Tech Zone 4, Greater Noida West', distance: '0.1 km', category: 'home' },
  { id: 'lm8', icon: '🏙️', title: 'Cyber City', sub: 'DLF Phase 2, Sector 24, Gurugram', distance: '38 km', category: 'work' },
  { id: 'lm9', icon: '🏛️', title: 'Connaught Place', sub: 'Inner Circle, Rajiv Chowk, New Delhi', distance: '26 km', category: 'entertainment' },
  { id: 'lm10', icon: '🏥', title: 'Fortis Hospital', sub: 'Sector 62, Noida, Uttar Pradesh', distance: '7.1 km', category: 'medical' },
  { id: 'lm11', icon: '🏥', title: 'Max Super Speciality Hospital', sub: 'Patparganj, New Delhi', distance: '14 km', category: 'medical' },
  { id: 'lm12', icon: '🚉', title: 'New Delhi Railway Station', sub: 'Paharganj / Ajmeri Gate, New Delhi', distance: '24 km', category: 'other' },
  { id: 'lm13', icon: '🗽', title: 'Statue of Liberty', sub: 'Liberty Island, New York Harbor', distance: '8.2 km', category: 'entertainment' },
  { id: 'lm14', icon: '🌳', title: 'Central Park', sub: '59th to 110th St, Manhattan, NY', distance: '3.1 km', category: 'entertainment' },
  { id: 'lm15', icon: '🏛️', title: 'Metropolitan Museum of Art', sub: '1000 5th Ave, New York, NY', distance: '4.5 km', category: 'entertainment' },
  { id: 'lm16', icon: '🏙️', title: 'Empire State Building', sub: '20 W 34th St, New York, NY', distance: '3.8 km', category: 'work' },
];

export async function searchLocations(query: string): Promise<SearchResultItem[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  // 1. Filter local landmarks catalog
  const localMatches = SEARCH_LANDMARKS.filter((item) =>
    item.title.toLowerCase().includes(q) ||
    item.sub.toLowerCase().includes(q) ||
    (item.category && item.category.toLowerCase().includes(q))
  );

  // 2. Query Photon Live Autocomplete Geocoding API for dynamic web/mobile search
  let apiResults: SearchResultItem[] = [];
  try {
    const response = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6`,
      { headers: { 'User-Agent': 'EliteRideApp/1.0' } }
    );
    if (response.ok) {
      const data = await response.json();
      if (data && Array.isArray(data.features)) {
        apiResults = data.features
          .map((f: any, idx: number) => {
            const props = f.properties || {};
            const title = props.name || props.street || props.district || props.city || 'Location';
            const subParts = [props.street, props.district, props.city, props.state, props.country]
              .filter(Boolean)
              .filter((val: string, index: number, self: string[]) => self.indexOf(val) === index && val !== title);
            const sub = subParts.length > 0 ? subParts.slice(0, 3).join(', ') : 'Selected location';
            
            // Assign smart icon based on osm key/value or title text
            let icon = '📍';
            let category: SearchResultItem['category'] = 'other';
            const text = (title + ' ' + sub).toLowerCase();
            if (text.includes('airport') || text.includes('aerodrome')) { icon = '✈️'; category = 'airport'; }
            else if (text.includes('station') || text.includes('metro') || text.includes('railway')) { icon = '🚇'; }
            else if (text.includes('mall') || text.includes('market') || text.includes('store')) { icon = '🛒'; category = 'shopping'; }
            else if (text.includes('hospital') || text.includes('clinic') || text.includes('medical')) { icon = '🏥'; category = 'medical'; }
            else if (text.includes('park') || text.includes('museum') || text.includes('theatre')) { icon = '🎭'; category = 'entertainment'; }
            else if (text.includes('tower') || text.includes('building') || text.includes('center') || text.includes('office')) { icon = '🏢'; category = 'work'; }

            return {
              id: `api_${idx}_${Date.now()}`,
              icon,
              title,
              sub,
              category,
              distance: 'Live Result',
            };
          })
          .filter((item: SearchResultItem) => item.title && item.title !== 'Location');
      }
    }
  } catch (e) {
    // API error fallback to local matches
  }

  // Deduplicate and combine local + API results
  const combined = [...localMatches];
  for (const item of apiResults) {
    if (!combined.some((existing) => existing.title.toLowerCase() === item.title.toLowerCase())) {
      combined.push(item);
    }
  }

  return combined;
}

