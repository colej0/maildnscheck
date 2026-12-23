import { describe, expect, it } from "vitest";
import { safeInternalPath } from "./safe-redirect";

describe("safeInternalPath", () => {
  it("allows same-origin relative paths", () => {
    expect(safeInternalPath("/app")).toBe("/app");
    expect(safeInternalPath("/app/settings")).toBe("/app/settings");
  });

  it("rejects protocol-relative, backslash, and absolute URLs", () => {
    expect(safeInternalPath("//evil.example")).toBe("/app");
    expect(safeInternalPath("/\\evil.example")).toBe("/app");
    expect(safeInternalPath("https://evil.example")).toBe("/app");
    expect(safeInternalPath("/\\/evil.example")).toBe("/app");
    expect(safeInternalPath("/%2f%2fevil.example")).toBe("/app");
    expect(safeInternalPath("/%5cevil.example")).toBe("/app");
  });
});
