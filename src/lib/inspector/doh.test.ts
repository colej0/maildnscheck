import { describe, expect, it } from "vitest";
import { looksIntercepted } from "./doh";

describe("DNS intercept detection", () => {
  it("flags benchmark-range sinkhole addresses", () => {
    expect(looksIntercepted(["198.18.128.8"])).toBe(true);
    expect(looksIntercepted(["8.8.8.8"])).toBe(false);
  });
});
