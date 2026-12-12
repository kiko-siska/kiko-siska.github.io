/**
 * Class-name map for v7. The repo's Turbopack rule sends every *.css file through the Tailwind
 * loader as plain CSS, so CSS modules export nothing. v7 uses one global stylesheet (v7.css) whose
 * classes all start with "v7-", and this proxy maps s.foo to "v7-foo".
 */
export const s: Record<string, string> = new Proxy({} as Record<string, string>, {
  get: (_t, key) => (typeof key === "string" ? `v7-${key}` : undefined),
});

/** Join class names, skipping falsy values. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
