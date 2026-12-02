import "./v4.css";

/**
 * Class-name map for v4. The repo's Turbopack rule sends every *.css file through the Tailwind loader as
 * plain CSS, so CSS modules export nothing; v4 uses a global stylesheet whose classes all start with "v4-",
 * and this proxy maps s.foo to "v4-foo".
 */
export const s: Record<string, string> = new Proxy({} as Record<string, string>, {
  get: (_t, key) => (typeof key === "string" ? `v4-${key}` : undefined),
});
