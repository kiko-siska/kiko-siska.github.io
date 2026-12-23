import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { en } from "@/content/en";
import { sk } from "@/content/sk";

function shape(v: unknown, p = ""): string[] {
  if (Array.isArray(v)) return [`${p}[${v.length}]`, ...v.flatMap((x, i) => shape(x, `${p}[${i}]`))];
  if (v && typeof v === "object")
    return Object.keys(v).sort().flatMap((k) => [`${p}.${k}`, ...shape((v as Record<string, unknown>)[k], `${p}.${k}`)]);
  return [];
}

describe("content", () => {
  it("en and sk have identical structure (keys and array lengths)", () => {
    expect(shape(sk)).toEqual(shape(en));
  });
  it("uses the public email", () => {
    expect(en.contact.email).toBe("kristiansiska@gmail.com");
    expect(sk.contact.email).toBe("kristiansiska@gmail.com");
  });
  it("spells the name with diacritics", () => {
    expect(en.hero.name).toBe("Kristián Šiška");
    expect(sk.hero.name).toBe("Kristián Šiška");
  });
  it("never includes a phone number", () => {
    const all = JSON.stringify({ en, sk });
    expect(all).not.toMatch(/\+421/);
  });
  it("shows a picture with a thumbnail for every project and every ŠRSŠ system", () => {
    const srcs = [...en.projects.map((p) => p.image ?? `missing: ${p.id}`), ...en.flagship.parts.flatMap((p) => p.shots.map((x) => x.src))];
    const missing = srcs.flatMap((x) => [x, x.replace("/work/", "/work/thumb/")]).filter((x) => !existsSync(`public${x}`));
    expect(missing).toEqual([]);
    expect(sk.projects.map((p) => p.image)).toEqual(en.projects.map((p) => p.image));
  });
  it("has no empty strings", () => {
    const empties: string[] = [];
    const walk = (v: unknown, p: string) => {
      if (typeof v === "string") { if (!v.trim()) empties.push(p); }
      else if (v && typeof v === "object") Object.entries(v).forEach(([k, x]) => walk(x, `${p}.${k}`));
    };
    walk({ en, sk }, "");
    expect(empties).toEqual([]);
  });
});
