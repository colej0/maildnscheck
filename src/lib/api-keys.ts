import { randomBytes } from "node:crypto";
import type { Plan } from "@prisma/client";
import { hashToken } from "./auth";

export const API_KEY_PREFIX = "mdc_live_";
export const MAX_ACTIVE_API_KEYS = 10;
export const API_KEY_RE = /^mdc_live_[a-f0-9]{32}$/;

export const MSP_REQUIRED_MESSAGE =
  "REST API access is included on the MSP plan ($149/mo or $1,500/yr). Upgrade to MSP to create and use API keys.";

export function canUseApi(plan: Plan) {
  return plan === "MSP";
}

/** Generates a new raw API key. Only its SHA-256 hash and a short display prefix are stored. */
export function generateApiKey() {
  const raw = API_KEY_PREFIX + randomBytes(16).toString("hex");
  return {
    raw,
    keyHash: hashToken(raw),
    keyPrefix: raw.slice(0, API_KEY_PREFIX.length + 6),
  };
}

export function hashApiKey(raw: string) {
  return hashToken(raw);
}

/** Extracts a well-formed API key from an Authorization header, or null. */
export function bearerApiKey(header: string | null | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header.trim());
  if (!match) return null;
  const token = match[1];
  return API_KEY_RE.test(token) ? token : null;
}

export function cleanKeyName(value: unknown) {
  const name = typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  return (name || "API key").slice(0, 60);
}

export type PublicApiKey = {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: Date | null;
  createdAt: Date;
};

export function publicApiKey(key: PublicApiKey): PublicApiKey {
  return {
    id: key.id,
    name: key.name,
    keyPrefix: key.keyPrefix,
    lastUsedAt: key.lastUsedAt,
    createdAt: key.createdAt,
  };
}
