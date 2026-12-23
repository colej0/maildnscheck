import { describe, expect, it } from "vitest";
import { normalizeDomain } from "./normalize";

describe("normalizeDomain", () => {
  it("strips protocol, path, and www", () => {
    expect(normalizeDomain("https://www.Acme.com/login")).toBe("acme.com");
  });

  it("rejects invalid hosts", () => {
    expect(normalizeDomain("not a domain")).toBeNull();
    expect(normalizeDomain("localhost")).toBeNull();
  });
});
