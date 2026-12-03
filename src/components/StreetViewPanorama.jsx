import { useEffect, useRef, useState } from 'react';
import { loadGoogleMaps } from '../lib/googleMaps';

export default function StreetViewPanorama({ lat, lng }) {
  const containerRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setReady(false);

    loadGoogleMaps().then((maps) => {
      if (cancelled || !containerRef.current) return;

      // Randomize the starting camera direction so players never get an
      // implicit hint from a fixed default heading — same reasoning
      // GeoGuessr uses for its own panorama starting orientation.
      const randomHeading = Math.random() * 360;

      const panorama = new maps.StreetViewPanorama(containerRef.current, {
        position: { lat, lng },
        pov: { heading: randomHeading, pitch: 0 },
        zoom: 1,
        addressControl: false, // never show the location name — that IS the answer
        showRoadLabels: false,
        fullscreenControl: false,
        motionTracking: false,
        motionTrackingControl: false,
        linksControl: true, // lets players walk along the street, exploring for clues
        panControl: true,
        zoomControl: true,
      });

      maps.event.addListenerOnce(panorama, 'status_changed', () => {
        if (!cancelled) setReady(true);
      });

      requestAnimationFrame(() => {
        maps.event.trigger(panorama, 'resize');
      });
    });

    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  return (
    <>
      <div ref={containerRef} className="round-image" />
      {!ready && (
        <div className="round-image-loading">
          <span className="round-image-loading-spinner" />
          Loading location...
        </div>
      )}
    </>
  );
}