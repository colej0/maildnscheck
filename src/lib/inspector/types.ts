export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type Issue = {
  id: string;
  severity: Severity;
  title: string;
  detail: string;
  fix?: string;
};

export type DnsResolver = {
  resolveTxt(name: string): Promise<string[]>;
  resolveMx(name: string): Promise<Array<{ exchange: string; priority: number }>>;
  resolve4(name: string): Promise<string[]>;
  resolve6(name: string): Promise<string[]>;
  resolveNs(name: string): Promise<string[]>;
  resolveCaa(name: string): Promise<Array<{ critical: number; issue?: string; issuewild?: string; iodef?: string }>>;
  domainExists?(name: string): Promise<boolean | null>;
};

export type SpfMechanism = {
  qualifier: "+" | "-" | "~" | "?";
  type: string;
  value?: string;
  cidr?: string;
};

export type SpfResult = {
  present: boolean;
  records: string[];
  record: string | null;
  valid: boolean;
  permerror: boolean;
  permerrorReasons: string[];
  lookupCount: number;
  lookupLimit: number;
  voidLookups: number;
  allQualifier: "+" | "-" | "~" | "?" | null;
  mechanisms: SpfMechanism[];
  includes: string[];
  redirect: string | null;
  multipleRecords: boolean;
};

export type DmarcResult = {
  checkedDomain?: string;
  present: boolean;
  record: string | null;
  valid: boolean;
  policy: "none" | "quarantine" | "reject" | null;
  subdomainPolicy: "none" | "quarantine" | "reject" | null;
  nonExistentSubdomainPolicy?: "none" | "quarantine" | "reject" | null;
  psd?: "y" | "n" | "u" | null;
  testMode?: "y" | "n" | null;
  warnings?: string[];
  effectivePolicy?: "none" | "quarantine" | "reject" | null;
  effectivePolicyTag?: "p" | "sp" | "np" | null;
  processing?: "normal" | "fallback" | "none";
  processingDetail?: string | null;
  inherited?: boolean;
  inheritance?: {
    domain: string;
    recordName: string;
    publishedPolicy: "none" | "quarantine" | "reject" | null;
    description: string;
  } | null;
  discovery?: {
    queries: string[];
    maxQueries: number;
    warnings: string[];
    ignoredRecord?: string;
  };
  pct: number | null;
  rua: string[];
  ruf: string[];
  adkim: "r" | "s" | null;
  aspf: "r" | "s" | null;
  fo: string | null;
  tags: Record<string, string>;
  errors: string[];
};

export type DkimSelectorResult = {
  selector: string;
  present: boolean;
  record: string | null;
  publicKey: boolean;
  revoked: boolean;
};

export type DkimResult = {
  found: boolean;
  selectors: DkimSelectorResult[];
  probed: string[];
  customSelector: string | null;
};

export type MxHost = {
  exchange: string;
  priority: number;
  ipv4: string[];
  ipv6: string[];
};

export type MxResult = {
  present: boolean;
  hosts: MxHost[];
  provider: string | null;
  providerId: string | null;
};

export type MtaStsResult = {
  present: boolean;
  record: string | null;
  policyId: string | null;
  policyFetched: boolean;
  mode: string | null;
};

export type BimiResult = {
  present: boolean;
  record: string | null;
  logoUrl: string | null;
  authorityUrl: string | null;
};

export type DnsblHit = {
  list: string;
  zone: string;
  ip: string;
  listed: boolean;
  response: string[];
  error?: string;
};

export type DnsblResult = {
  checkedIps: string[];
  hits: DnsblHit[];
  listed: boolean;
  listsChecked: string[];
};

export type TlsResult = {
  reachable: boolean;
  issuer: string | null;
  subject: string | null;
  validFrom: string | null;
  validTo: string | null;
  daysRemaining: number | null;
  expired: boolean;
  protocol: string | null;
  error?: string;
};

export type DnsFix = {
  id: string;
  title: string;
  host: string;
  type: "TXT" | "MX" | "CNAME";
  value: string;
  note: string;
};

export type InspectionResult = {
  domain: string;
  requestedHostSpf?: SpfResult & { domain: string };
  requestedDomain?: string;
  checkedAt: string;
  durationMs: number;
  score: number;
  grade: "A" | "B" | "C" | "D" | "F";
  issues: Issue[];
  fixes: DnsFix[];
  spf: SpfResult;
  dmarc: DmarcResult;
  dkim: DkimResult;
  mx: MxResult;
  ns: string[];
  caa: Array<{ critical: number; issue?: string; issuewild?: string; iodef?: string }>;
  mtaSts: MtaStsResult;
  bimi: BimiResult;
  dnsbl: DnsblResult;
  tls: TlsResult;
};

export type InspectOptions = {
  customSelector?: string;
  resolver?: DnsResolver;
  skipNetworkExtras?: boolean;
};
