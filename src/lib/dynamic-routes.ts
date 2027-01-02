// These routes must remain request-rendered. All other pages are public marketing
// or content pages and can be prerendered and cached.
export function isDynamicRoute(route: string): boolean {
  return (
    route === "/login" ||
    route === "/signup" ||
    route === "/app" ||
    route.startsWith("/app/") ||
    route.startsWith("/check/") ||
    route.startsWith("/report/") ||
    route.startsWith("/checkout/")
  );
}

