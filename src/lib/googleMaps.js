// Loads the Google Maps JavaScript SDK exactly once, no matter how many
// components ask for it. Returns a promise that resolves only once
// `google.maps` (Map, Marker, everything) is genuinely ready — using the
// classic `callback` URL parameter, which Google guarantees fires only
// after full initialization. (An earlier attempt used `importLibrary`,
// assuming `&loading=async` alone would expose it — confirmed by console
// error that it doesn't; that function only exists via Google's separate
// official bootstrap-loader snippet, not this simple script-tag approach.)

let loadPromise = null;

export function loadGoogleMaps() {
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    if (window.google?.maps?.Map) {
      resolve(window.google.maps);
      return;
    }

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_KEY;
    const callbackName = '__loadGoogleMapsCallback';

    window[callbackName] = () => {
      delete window[callbackName];
      resolve(window.google.maps);
    };

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=${callbackName}`;
    script.async = true;
    script.onerror = () => reject(new Error('Failed to load Google Maps JS SDK'));
    document.head.appendChild(script);
  });

  return loadPromise;
}