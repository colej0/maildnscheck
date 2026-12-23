import { describe, expect, it } from "vitest";
import { rebrandStoredCopy } from "./brand";

describe("rebrandStoredCopy", () => {
  it("rewrites stored inspection copy to the MailDNSCheck brand", () => {
    expect(rebrandStoredCopy("DeliverGuard probed common selectors")).toBe("MailDNSCheck probed common selectors");
    expect(rebrandStoredCopy("or your DeliverGuard reporting address")).toBe("or your MailDNSCheck reporting address");
  });
});
