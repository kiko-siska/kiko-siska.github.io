/** Class-name helper: s.foo -> "v1-foo". Every selector in v1.css carries the v1- prefix. */
export const s = new Proxy({} as Record<string, string>, { get: (_, k) => `v1-${String(k)}` });
