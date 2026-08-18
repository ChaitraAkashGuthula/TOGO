// ============================================
// TOGO Router — Hash-based SPA Router
// ============================================

const routes = {};
let currentRoute = '';
let beforeNavigateHook = null;

export function registerRoute(path, handler) {
  routes[path] = handler;
}

export function navigate(path) {
  window.location.hash = path;
}

export function getCurrentRoute() {
  return currentRoute;
}

export function setBeforeNavigate(hook) {
  beforeNavigateHook = hook;
}

export function initRouter() {
  function handleRoute() {
    const hash = window.location.hash.slice(1) || '/overview';
    const [path, ...params] = hash.split('/').filter(Boolean);
    const routePath = '/' + path;

    if (beforeNavigateHook) beforeNavigateHook(routePath);

    currentRoute = routePath;

    const handler = routes[routePath];
    if (handler) {
      handler(params);
    } else {
      // Default to overview
      navigate('/overview');
    }
  }

  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}
