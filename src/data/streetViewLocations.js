// Hand-picked coordinates with confirmed Street View coverage.
// Add more over time — mix of cities, landmarks, and rural roads for variety.
export const streetViewLocations = [
  { lat: 48.8584, lng: 2.2945, label: 'Paris, France' },
  { lat: 40.6892, lng: -74.0445, label: 'New York, USA' },
  { lat: -33.8568, lng: 151.2153, label: 'Sydney, Australia' },
  { lat: 35.6586, lng: 139.7454, label: 'Tokyo, Japan' },
  { lat: 51.5007, lng: -0.1246, label: 'London, UK' },
  { lat: -22.9519, lng: -43.2105, label: 'Rio de Janeiro, Brazil' },
  { lat: 55.7558, lng: 37.6173, label: 'Moscow, Russia' },
  { lat: 37.8199, lng: -122.4783, label: 'San Francisco, USA' },
];

export function getRandomLocation() {
  const i = Math.floor(Math.random() * streetViewLocations.length);
  return streetViewLocations[i];
}