export const SIGN_IN_PATH = '/sign-in';
export const SIGN_UP_PATH = '/sign-up';

export function authLink(path, returnTo = '/') {
  if (returnTo === '/') return path;
  return `${path}?${new URLSearchParams({ returnTo })}`;
}

export function authDestination(value) {
  if (!value?.startsWith('/')) return '/';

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
