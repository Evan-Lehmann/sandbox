export const SIGN_IN_PATH = '/sign-in';
export const SIGN_UP_PATH = '/sign-up';
const GOOGLE_RETURN_KEY = 'wagerly.googleReturnTo';

export function authLink(path, returnTo = '/') {
  if (returnTo === '/') return path;
  return `${path}?${new URLSearchParams({ returnTo })}`;
}

export function authDestination(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/';

  try {
    const destination = new URL(value, window.location.origin);
    const path = destination.pathname.toLowerCase().replace(/\/+$/, '');
    if (destination.origin !== window.location.origin || destination.pathname.startsWith('//')) {
      return '/';
    }
    if ([SIGN_IN_PATH, SIGN_UP_PATH].includes(path)) return '/';
    return destination.pathname + destination.search + destination.hash;
  } catch {
    return '/';
  }
}

export function storeGoogleReturn(entryPath, returnTo) {
  try {
    if (entryPath) sessionStorage.setItem(GOOGLE_RETURN_KEY, JSON.stringify({ entryPath, returnTo }));
    else sessionStorage.removeItem(GOOGLE_RETURN_KEY);
  } catch {
    // Google can still return to the homepage if browser storage is unavailable.
  }
}

export function readGoogleCallback(url) {
  if (url.pathname !== SIGN_IN_PATH) return null;

  const fragment = new URLSearchParams(url.hash.slice(1));
  const hasParameter = (name) => fragment.has(name) || url.searchParams.has(name);
  const failed = ['error', 'error_code', 'error_description'].some(hasParameter);
  const hasCredentials = ['access_token', 'code'].some(hasParameter);
  let entryPath = SIGN_IN_PATH;
  let returnTo = url.searchParams.get('returnTo');
  let hasStoredReturn = false;
  try {
    const stored = sessionStorage.getItem(GOOGLE_RETURN_KEY);
    hasStoredReturn = Boolean(stored);
    if (stored?.startsWith('{')) {
      const previous = JSON.parse(stored);
      if (previous.entryPath === SIGN_UP_PATH) entryPath = SIGN_UP_PATH;
      returnTo ??= previous.returnTo;
    } else {
      returnTo ??= stored;
    }
  } catch {
    // Use the default destination if the redirect intent could not be read.
  }
  // The SDK clears the token fragment before resolving the session.
  const resumed = hasStoredReturn && !failed && !hasCredentials && url.href.endsWith('#');
  if (!failed && !hasCredentials && !resumed) return null;
  return { entryPath, returnTo: authDestination(returnTo), resumed };
}
