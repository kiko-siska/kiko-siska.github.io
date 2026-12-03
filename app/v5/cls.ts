/**
 * Class-name map for v5. The repo's Turbopack rule sends every *.css file through the Tailwind
 * loader as plain CSS, so CSS modules export nothing. v5 uses one global stylesheet (v5.css) whose
 * classes all start with "v5-", and this proxy maps s.foo to "v5-foo".
 */
export const s: Record<string, string> = new Proxy({} as Record<string, string>, {
  get: (_t, key) => (typeof key === "string" ? `v5-${key}` : undefined),
});
