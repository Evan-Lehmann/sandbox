import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { loadGoogleMaps } from '../lib/googleMaps';

const WORLD_CENTER = { lat: 20, lng: 0 };

export default function MiniMap({ onConfirmGuess }) {
  const thumbRef = useRef(null);
  const expandedRef = useRef(null);
  const expandedMapInstance = useRef(null);
  const markerRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [guessPosition, setGuessPosition] = useState(null); // { lat, lng } | null

  // small always-visible thumbnail map, non-interactive — just a click target
  useEffect(() => {
    let cancelled = false;

    loadGoogleMaps().then((maps) => {
      if (cancelled || !thumbRef.current) return;

      requestAnimationFrame(() => {
        if (cancelled || !thumbRef.current) return;

        const thumbMap = new maps.Map(thumbRef.current, {
          center: WORLD_CENTER,
          zoom: 1,
          disableDefaultUI: true,
          gestureHandling: 'none',
          keyboardShortcuts: false,
          clickableIcons: false,
        });

        requestAnimationFrame(() => {
          maps.event.trigger(thumbMap, 'resize');
          thumbMap.setCenter(WORLD_CENTER);
        });
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // the full interactive map, only created once the modal actually opens
  useEffect(() => {
    if (!expanded) return;

    let cancelled = false;

    loadGoogleMaps().then((maps) => {
      if (cancelled || !expandedRef.current) return;

      const map = new maps.Map(expandedRef.current, {
        center: WORLD_CENTER,
        zoom: 2,
        mapTypeId: 'satellite',
        mapTypeControl: false,
        zoomControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });
      expandedMapInstance.current = map;

      map.addListener('click', (e) => {
        const lat = e.latLng.lat();
        const lng = e.latLng.lng();

        if (markerRef.current) markerRef.current.setMap(null);
        markerRef.current = new maps.Marker({
          position: { lat, lng },
          map,
        });

        setGuessPosition({ lat, lng });
      });
    });

    return () => {
      cancelled = true;
    };
  }, [expanded]);

  const handleClose = () => {
    setExpanded(false);
    setGuessPosition(null);
    if (markerRef.current) {
      markerRef.current.setMap(null);
      markerRef.current = null;
    }
  };

  const handleConfirm = () => {
    if (!guessPosition) return;
    onConfirmGuess?.(guessPosition);
    setExpanded(false);
    // note: intentionally not clearing guessPosition/marker here — the
    // parent now owns the "round is over" state, and the modal simply
    // won't be reopened once that happens.
  };

  return (
    <>
      <button
        className="minimap-thumb"
        onClick={() => setExpanded(true)}
        aria-label="open map to guess"
      >
        <div ref={thumbRef} className="minimap-thumb-canvas" />
      </button>

      {expanded && (
        <div className="auth-modal-backdrop" onClick={handleClose}>
          <div className="minimap-modal" onClick={(e) => e.stopPropagation()}>
            <button className="auth-modal-close" onClick={handleClose} aria-label="close">
              <X size={18} />
            </button>

            <p className="minimap-modal-title">Click the map to place your guess</p>

            <div ref={expandedRef} className="minimap-modal-canvas" />

            <button
              className="geowager-cta geowager-cta-active"
              onClick={handleConfirm}
              disabled={!guessPosition}
            >
              Confirm Guess
            </button>
          </div>
        </div>
      )}
    </>
  );
}