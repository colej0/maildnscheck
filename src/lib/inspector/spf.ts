import { isSpfRecord } from "./normalize";
import type { DnsResolver, SpfMechanism, SpfResult } from "./types";

const LOOKUP_LIMIT = 10;
const VOID_LIMIT = 2;
const MAX_DEPTH = 10;
const MAX_DNS_QUERIES = 25;
const MAX_WALL_MS = 1500;

type CountState = {
  lookups: number;
  voidLookups: number;
  dnsQueries: number;
  startedAt: number;
  reasons: string[];
  visited: Set<string>;
  halted: boolean;
};

function budgetExceeded(state: CountState): boolean {
  if (state.halted) return true;
  if (state.dnsQueries >= MAX_DNS_QUERIES) {
    state.reasons.push(`SPF evaluation stopped after ${MAX_DNS_QUERIES} DNS queries`);
    state.halted = true;
    return true;
  }
  if (Date.now() - state.startedAt > MAX_WALL_MS) {
    state.reasons.push(`SPF evaluation exceeded the ${MAX_WALL_MS}ms time budget`);
    state.halted = true;
    return true;
  }
  if (state.lookups > LOOKUP_LIMIT + 5) {
    state.reasons.push("SPF evaluation stopped after exceeding the lookup budget");
    state.halted = true;
    return true;
  }
  return false;
}

function parseQualifier(term: string): { qualifier: SpfMechanism["qualifier"]; rest: string } {
  const first = term[0];
  if (first === "+" || first === "-" || first === "~" || first === "?") {
    return { qualifier: first, rest: term.slice(1) };
  }
  return { qualifier: "+", rest: term };
}

export function parseSpfMechanisms(record: string): { mechanisms: SpfMechanism[]; redirect: string | null; exp: string | null } {
  const tokens = record.trim().split(/\s+/).slice(1);
  const mechanisms: SpfMechanism[] = [];
  let redirect: string | null = null;
  let exp: string | null = null;

  for (const token of tokens) {
    if (!token) continue;
    const lower = token.toLowerCase();
    if (lower.startsWith("redirect=")) {
      redirect = token.slice("redirect=".length);
      continue;
    }
    if (lower.startsWith("exp=")) {
      exp = token.slice("exp=".length);
      continue;
    }
    if (token.includes("=") && !token.includes(":")) {
      continue;
    }
    const { qualifier, rest } = parseQualifier(token);
    const [rawType, ...valueParts] = rest.split(":");
    const typeAndCidr = rawType ?? "";
    const [type, cidr] = typeAndCidr.split("/");
    const value = valueParts.length ? valueParts.join(":") : undefined;
    mechanisms.push({
      qualifier,
      type: (type ?? "").toLowerCase(),
      value,
      cidr,
    });
  }

  return { mechanisms, redirect, exp };
}

function mechanismCausesLookup(type: string): boolean {
  return type === "include" || type === "a" || type === "mx" || type === "ptr" || type === "exists";
}

async function countDomain(
  domain: string,
  resolver: DnsResolver,
  state: CountState,
  depth: number,
): Promise<void> {
  const key = domain.toLowerCase();
  if (budgetExceeded(state)) return;
  if (depth > MAX_DEPTH) {
    state.reasons.push(`SPF recursion exceeded ${MAX_DEPTH} levels at ${domain}`);
    return;
  }
  if (state.visited.has(key)) {
    state.reasons.push(`SPF include/redirect loop detected at ${domain}`);
    return;
  }
  state.visited.add(key);

  state.dnsQueries += 1;
  const txt = await resolver.resolveTxt(domain);
  const records = txt.filter(isSpfRecord);
  if (records.length === 0) {
    state.voidLookups += 1;
    if (state.voidLookups > VOID_LIMIT) {
      state.reasons.push(`SPF void lookup limit exceeded (${state.voidLookups} > ${VOID_LIMIT})`);
    }
    return;
  }
  if (records.length > 1) {
    state.reasons.push(`Multiple SPF records found on ${domain}`);
  }

  const parsed = parseSpfMechanisms(records[0] ?? "");
  for (const mechanism of parsed.mechanisms) {
    if (budgetExceeded(state)) return;
    if (!mechanismCausesLookup(mechanism.type)) continue;
    state.lookups += 1;
    if (mechanism.type === "include") {
      const target = mechanism.value;
      if (!target) {
        state.reasons.push(`SPF include on ${domain} is missing a domain`);
        continue;
      }
      await countDomain(target, resolver, state, depth + 1);
    }
  }
  if (parsed.redirect) {
    if (budgetExceeded(state)) return;
    state.lookups += 1;
    await countDomain(parsed.redirect, resolver, state, depth + 1);
  }
}

export async function inspectSpf(domain: string, resolver: DnsResolver): Promise<SpfResult> {
  const txt = await resolver.resolveTxt(domain);
  const records = txt.filter(isSpfRecord);
  const empty: SpfResult = {
    present: false,
    records,
    record: null,
    valid: false,
    permerror: false,
    permerrorReasons: [],
    lookupCount: 0,
    lookupLimit: LOOKUP_LIMIT,
    voidLookups: 0,
    allQualifier: null,
    mechanisms: [],
    includes: [],
    redirect: null,
    multipleRecords: false,
  };

  if (records.length === 0) {
    return empty;
  }

  const record = records[0] ?? "";
  const parsed = parseSpfMechanisms(record);
  const all = parsed.mechanisms.find((m) => m.type === "all");
  const includes = parsed.mechanisms.filter((m) => m.type === "include" && m.value).map((m) => m.value as string);

  const state: CountState = {
    lookups: 0,
    voidLookups: 0,
    dnsQueries: 1,
    startedAt: Date.now(),
    reasons: [],
    visited: new Set<string>([domain.toLowerCase()]),
    halted: false,
  };

  if (records.length > 1) {
    state.reasons.push("Multiple SPF records published; RFC 7208 requires exactly one");
  }

  if (!/^v=spf1(\s|$)/i.test(record.trim())) {
    state.reasons.push("SPF record is missing a valid v=spf1 version tag");
  }

  for (const mechanism of parsed.mechanisms) {
    if (!mechanism.type) {
      state.reasons.push("SPF record contains an empty mechanism");
    }
    if (budgetExceeded(state)) break;
    if (mechanismCausesLookup(mechanism.type)) {
      state.lookups += 1;
      if (mechanism.type === "include") {
        if (!mechanism.value) {
          state.reasons.push("SPF include is missing a domain");
        } else {
          await countDomain(mechanism.value, resolver, state, 1);
        }
      }
    }
  }

  if (parsed.redirect && !budgetExceeded(state)) {
    state.lookups += 1;
    await countDomain(parsed.redirect, resolver, state, 1);
  }

  if (state.lookups > LOOKUP_LIMIT) {
    state.reasons.push(`SPF DNS lookup count ${state.lookups} exceeds the RFC 7208 limit of ${LOOKUP_LIMIT}`);
  }

  const permerror = state.reasons.length > 0 || records.length > 1 || state.lookups > LOOKUP_LIMIT;

  return {
    present: true,
    records,
    record,
    valid: !permerror,
    permerror,
    permerrorReasons: [...new Set(state.reasons)],
    lookupCount: state.lookups,
    lookupLimit: LOOKUP_LIMIT,
    voidLookups: state.voidLookups,
    allQualifier: all ? all.qualifier : null,
    mechanisms: parsed.mechanisms,
    includes,
    redirect: parsed.redirect,
    multipleRecords: records.length > 1,
  };
}
