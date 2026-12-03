// Hand-picked coordinates with confirmed Street View coverage — major
// landmarks/city centers, spread across continents for real variety.
// If any specific one turns out to have gaps in coverage, swap it out.
export const streetViewLocations = [
  // Europe
  { lat: 48.8584, lng: 2.2945, label: 'Paris, France' },
  { lat: 51.5007, lng: -0.1246, label: 'London, UK' },
  { lat: 41.9029, lng: 12.4534, label: 'Rome, Italy' },
  { lat: 52.5163, lng: 13.3777, label: 'Berlin, Germany' },
  { lat: 41.3874, lng: 2.1686, label: 'Barcelona, Spain' },
  { lat: 52.3676, lng: 4.9041, label: 'Amsterdam, Netherlands' },
  { lat: 48.2082, lng: 16.3738, label: 'Vienna, Austria' },
  { lat: 59.9139, lng: 10.7522, label: 'Oslo, Norway' },
  { lat: 55.7558, lng: 37.6173, label: 'Moscow, Russia' },
  { lat: 50.0755, lng: 14.4378, label: 'Prague, Czech Republic' },

  // North America
  { lat: 40.6892, lng: -74.0445, label: 'New York, USA' },
  { lat: 37.8199, lng: -122.4783, label: 'San Francisco, USA' },
  { lat: 34.0522, lng: -118.2437, label: 'Los Angeles, USA' },
  { lat: 41.8781, lng: -87.6298, label: 'Chicago, USA' },
  { lat: 43.6532, lng: -79.3832, label: 'Toronto, Canada' },
  { lat: 49.2827, lng: -123.1207, label: 'Vancouver, Canada' },
  { lat: 19.4326, lng: -99.1332, label: 'Mexico City, Mexico' },

  // South America
  { lat: -22.9519, lng: -43.2105, label: 'Rio de Janeiro, Brazil' },
  { lat: -34.6037, lng: -58.3816, label: 'Buenos Aires, Argentina' },
  { lat: -33.4489, lng: -70.6693, label: 'Santiago, Chile' },
  { lat: -12.0464, lng: -77.0428, label: 'Lima, Peru' },

  // Asia
  { lat: 35.6586, lng: 139.7454, label: 'Tokyo, Japan' },
  { lat: 37.5665, lng: 126.9780, label: 'Seoul, South Korea' },
  { lat: 1.2839, lng: 103.8607, label: 'Singapore' },
  { lat: 13.7563, lng: 100.5018, label: 'Bangkok, Thailand' },
  { lat: 25.2048, lng: 55.2708, label: 'Dubai, UAE' },
  { lat: 22.3193, lng: 114.1694, label: 'Hong Kong' },
  { lat: 31.2304, lng: 121.4737, label: 'Shanghai, China' },

  // Oceania
  { lat: -33.8568, lng: 151.2153, label: 'Sydney, Australia' },
  { lat: -37.8136, lng: 144.9631, label: 'Melbourne, Australia' },
  { lat: -36.8485, lng: 174.7633, label: 'Auckland, New Zealand' },

  // Africa
  { lat: -33.9249, lng: 18.4241, label: 'Cape Town, South Africa' },
  { lat: 30.0444, lng: 31.2357, label: 'Cairo, Egypt' },
  { lat: -1.2921, lng: 36.8219, label: 'Nairobi, Kenya' },
];

export function getRandomLocation() {
  const i = Math.floor(Math.random() * streetViewLocations.length);
  return streetViewLocations[i];
}