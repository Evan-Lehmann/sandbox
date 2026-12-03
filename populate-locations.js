// Populates street_view_locations using the same technique real
// GeoGuessr-style maps are built with: uniform-random global sampling,
// then snapping to the nearest actual Street View panorama within a
// radius. This is NOT deliberately curated by country/city — the
// resulting distribution naturally reflects wherever Google's real
// coverage density is highest, which is exactly what makes it feel
// like "real GeoGuessr" rather than a hand-picked location list.
//
// Usage:
//   GOOGLE_MAPS_KEY=xxx SUPABASE_URL=xxx SUPABASE_SERVICE_ROLE_KEY=xxx TARGET_COUNT=1000 node populate-locations.js

import { createClient } from '@supabase/supabase-js';

const GOOGLE_MAPS_KEY = process.env.GOOGLE_MAPS_KEY;
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

const TARGET_COUNT = Number(process.env.TARGET_COUNT || 1000);
const MAX_ATTEMPTS = TARGET_COUNT * 50;

const SNAP_RADIUS_METERS = 50000;

let loggedFirstFailure = false;

function randomGlobalPoint() {
  const lat = (Math.asin(Math.random() * 2 - 1) * 180) / Math.PI;
  const lng = Math.random() * 360 - 180;
  return { lat, lng };
}

async function findNearestPanorama(lat, lng) {
  const url = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${lat},${lng}&radius=${SNAP_RADIUS_METERS}&source=outdoor&key=${GOOGLE_MAPS_KEY}`;
  const res = await fetch(url);
  const data = await res.json();

  if (data.status !== 'OK') {
    // Log the real reason on the first failure — a hard 0% hit rate
    // over many attempts almost always means something structural is
    // wrong (bad/missing key, API not enabled, or a referrer-restricted
    // key being called from a server-side script where there's no
    // referrer header at all), not genuine coverage sparsity.
    if (!loggedFirstFailure) {
      console.log('--- Sample failed request diagnostic ---');
      console.log('status:', data.status);
      if (data.error_message) console.log('error_message:', data.error_message);
      console.log('full response:', JSON.stringify(data));
      console.log('-----------------------------------------');
      loggedFirstFailure = true;
    }
    return null;
  }

  return { lat: data.location.lat, lng: data.location.lng };
}

async function run() {
  let inserted = 0;
  let attempts = 0;

  while (inserted < TARGET_COUNT && attempts < MAX_ATTEMPTS) {
    const seed = randomGlobalPoint();
    attempts++;

    const panorama = await findNearestPanorama(seed.lat, seed.lng);

    if (panorama) {
      const { error } = await supabase.from('street_view_locations').insert({
        lat: panorama.lat,
        lng: panorama.lng,
        verified: true,
        source: 'radius-snap-v1',
      });

      if (error) {
        console.error('Insert failed:', error.message);
      } else {
        inserted++;
      }
    }

    await new Promise((r) => setTimeout(r, 30));

    if (attempts % 200 === 0) {
      const hitRate = ((inserted / attempts) * 100).toFixed(2);
      console.log(`${attempts} checked, ${inserted} verified so far (${hitRate}% hit rate)`);
    }
  }

  if (attempts >= MAX_ATTEMPTS && inserted < TARGET_COUNT) {
    console.log(
      `\nStopped at the safety cap before reaching the target. Got ${inserted}/${TARGET_COUNT}. ` +
        `Check the diagnostic output above — if every request failed with the same status, ` +
        `that's a key/API configuration issue, not bad luck.`
    );
  } else {
    console.log(`\nDone: ${inserted} verified locations inserted after checking ${attempts} candidates.`);
  }
}

run();