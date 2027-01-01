export function navigateToPath(path: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.history.pushState({}, '', path);
  } catch {
    window.location.hash = `#${path}`;
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
}
