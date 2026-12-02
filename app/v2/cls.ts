/**
 * Class-name map for v2. The repo's Turbopack rule ("*.css" through the Tailwind loader, as plain CSS)
 * turns CSS modules into global CSS with no exported names, so v2 uses a global stylesheet (v2.css)
 * whose every class carries the "v2-" prefix, and this proxy maps s.foo to "v2-foo".
 */
export const s: Record<string, string> = new Proxy({} as Record<string, string>, {
  get: (_t, key) => (typeof key === "string" ? `v2-${key}` : undefined),
});
