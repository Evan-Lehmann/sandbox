import { useEffect, useRef } from 'react';
import { loadGoogleMaps } from '../lib/googleMaps';

// Shows the actual location (gold), the player's guess (purple), and —
// when provided — the opponent's guess too (orange), each connected to
// the actual location by a line, with the map framed to fit everything.
export default function RevealMap({ actual, guess, opponentGuess }) {
  const containerRef = useRef(null);

  // Depend on primitive numbers, not the object references themselves.
  // The parent recreates actual/guess/opponentGuess as new object
  // literals on every render (e.g. during the winnings count-up
  // animation, ~60 renders/sec) — using those objects directly in the
  // effect's dependency array made this effect refire dozens of times
  // per second, tearing down and rebuilding the whole map each time.
  // Primitives only change identity when the real value changes.
  const actualLat = actual?.lat;
  const actualLng = actual?.lng;
  const guessLat = guess?.lat;
  const guessLng = guess?.lng;
  const opponentLat = opponentGuess?.lat;
  const opponentLng = opponentGuess?.lng;

  useEffect(() => {
    if (actualLat == null || actualLng == null) return;
    let cancelled = false;

    loadGoogleMaps().then(() => {
      if (cancelled || !containerRef.current) return;
      const maps = window.google.maps;
      const actualPos = { lat: actualLat, lng: actualLng };

      const map = new maps.Map(containerRef.current, {
        center: actualPos,
        zoom: 4,
        disableDefaultUI: true,
        mapTypeId: 'satellite',
      });

      const bounds = new maps.LatLngBounds();
      bounds.extend(actualPos);

      new maps.Marker({
        position: actualPos,
        map,
        icon: {
          path: maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#f2b84b',
          fillOpacity: 1,
          strokeColor: '#0b0a10',
          strokeWeight: 2,
        },
      });

      if (guessLat != null && guessLng != null) {
        const guessPos = { lat: guessLat, lng: guessLng };
        bounds.extend(guessPos);
        new maps.Marker({
          position: guessPos,
          map,
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#7c5cfc',
            fillOpacity: 1,
            strokeColor: '#0b0a10',
            strokeWeight: 2,
          },
        });

        new maps.Polyline({
          path: [actualPos, guessPos],
          strokeColor: '#7c5cfc',
          strokeOpacity: 0.6,
          strokeWeight: 2,
          map,
        });
      }

      if (opponentLat != null && opponentLng != null) {
        const oppPos = { lat: opponentLat, lng: opponentLng };
        bounds.extend(oppPos);
        new maps.Marker({
          position: oppPos,
          map,
          icon: {
            path: maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#f97316',
            fillOpacity: 1,
            strokeColor: '#0b0a10',
            strokeWeight: 2,
          },
        });

        new maps.Polyline({
          path: [actualPos, oppPos],
          strokeColor: '#f97316',
          strokeOpacity: 0.6,
          strokeWeight: 2,
          map,
        });
      }

      map.fitBounds(bounds, 60);
    });

    return () => {
      cancelled = true;
    };
  }, [actualLat, actualLng, guessLat, guessLng, opponentLat, opponentLng]);

  return <div ref={containerRef} className="reveal-map-canvas" />;
}