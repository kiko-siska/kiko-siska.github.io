import "./v3.css";

/**
 * Class-name map for v3. The repo's Turbopack config routes every *.css file
 * through the Tailwind loader as plain CSS, so CSS modules don't get hashed
 * exports; v3 uses a global stylesheet whose classes are all prefixed "v3-".
 */
export const s = new Proxy({} as Record<string, string>, {
  get: (_, key) => `v3-${String(key)}`,
});
