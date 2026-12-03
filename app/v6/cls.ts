/**
 * Class-name map for v6. The repo's Turbopack rule ("*.css" through the Tailwind loader, as plain CSS)
 * turns CSS modules into global CSS with no exported names, so v6 uses one global stylesheet (v6.css)
 * whose every class carries the "v6-" prefix, and this proxy maps s.foo to "v6-foo".
 */
export const s: Record<string, string> = new Proxy({} as Record<string, string>, {
  get: (_t, key) => (typeof key === "string" ? `v6-${key}` : undefined),
});
