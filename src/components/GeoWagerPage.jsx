import { useState } from 'react';
import { getRandomLocation } from '../data/streetViewLocations';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY;

export default function GeoWagerPage() {
  const [location, setLocation] = useState(() => getRandomLocation());

  const imageUrl = `https://maps.googleapis.com/maps/api/streetview?size=640x640&location=${location.lat},${location.lng}&fov=90&key=${API_KEY}`;

  return (
    <main className="geowager-page">
      <div className="page-content">
        <h2>GeoWager</h2>
        <img src={imageUrl} alt="Street View location" className="geowager-image" />
        <button className="quick-amount" onClick={() => setLocation(getRandomLocation())}>
          New Location
        </button>
      </div>
    </main>
  );
}