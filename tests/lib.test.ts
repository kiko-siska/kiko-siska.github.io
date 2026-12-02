import { afterEach, describe, expect, it, vi } from "vitest";
import { asset } from "@/lib/asset";
import { initialLang, parseLang } from "@/lib/lang";

describe("asset", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("prefixes basePath", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/base");
    expect(asset("/a.jpg")).toBe("/base/a.jpg");
    expect(asset("a.jpg")).toBe("/base/a.jpg");
  });
  it("works with no basePath", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    expect(asset("/a.jpg")).toBe("/a.jpg");
  });
});

describe("language choice", () => {
  it("stored choice wins over browser language", () => {
    expect(initialLang("en", "sk-SK")).toBe("en");
    expect(initialLang("sk", "en-US")).toBe("sk");
  });
  it("falls back to browser language, then English", () => {
    expect(initialLang(null, "sk-SK")).toBe("sk");
    expect(initialLang("garbage", "de-DE")).toBe("en");
    expect(parseLang("fr")).toBeNull();
  });
});
