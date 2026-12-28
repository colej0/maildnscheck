import { describe, expect, it } from "vitest";
import { API_KEY_RE, bearerApiKey, canUseApi, cleanKeyName, generateApiKey, hashApiKey, publicApiKey } from "./api-keys";

describe("MSP API keys", () => {
  it("generates mdc_live_ keys with 32 hex chars and stores only a hash and prefix", () => {
    const key = generateApiKey();
    expect(key.raw).toMatch(API_KEY_RE);
    expect(key.keyHash).toBe(hashApiKey(key.raw));
    expect(key.keyHash).toMatch(/^[a-f0-9]{64}$/);
    expect(key.keyHash).not.toContain(key.raw);
    expect(key.raw.startsWith(key.keyPrefix)).toBe(true);
    expect(generateApiKey().raw).not.toBe(key.raw);
  });

  it("parses bearer headers strictly", () => {
    const { raw } = generateApiKey();
    expect(bearerApiKey(`Bearer ${raw}`)).toBe(raw);
    expect(bearerApiKey(`bearer ${raw}`)).toBe(raw);
    expect(bearerApiKey(raw)).toBeNull();
    expect(bearerApiKey("Bearer mdc_live_short")).toBeNull();
    expect(bearerApiKey(null)).toBeNull();
  });

  it("limits API access to the MSP plan", () => {
    expect(canUseApi("MSP")).toBe(true);
    expect(canUseApi("AGENCY")).toBe(false);
    expect(canUseApi("STARTER")).toBe(false);
    expect(canUseApi("FREE")).toBe(false);
  });

  it("never exposes the hash in public key listings", () => {
    const row = publicApiKey({
      id: "k1",
      name: "n",
      keyPrefix: "mdc_live_abc123",
      lastUsedAt: null,
      createdAt: new Date(),
      ...({ keyHash: "secret" } as object),
    } as never);
    expect(Object.keys(row).sort()).toEqual(["createdAt", "id", "keyPrefix", "lastUsedAt", "name"]);
  });

  it("cleans key names", () => {
    expect(cleanKeyName("  prod   sync ")).toBe("prod sync");
    expect(cleanKeyName(undefined)).toBe("API key");
    expect(cleanKeyName("x".repeat(100))).toHaveLength(60);
  });
});
