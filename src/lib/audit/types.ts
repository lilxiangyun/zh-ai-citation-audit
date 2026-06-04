export type DimensionKey =
  | "crawlability"
  | "quotability"
  | "authority"
  | "semantic"
  | "ecosystem";

export type Severity = "high" | "medium" | "low";

export type Team = "开发" | "内容" | "运营" | "法务" | "产品";

export type AuditInput = {
  domain: string;
  brandName: string;
  productName: string;
  wechatName?: string;
  extraLinks?: string;
  industry?: string;
};

export type FetchResult = {
  requestedUrl: string;
  finalUrl?: string;
  status?: number;
  ok: boolean;
  durationMs: number;
  contentType?: string;
  sizeBytes?: number;
  error?: string;
  text?: string;
};

export type LinkSignal = {
  href: string;
  text: string;
  normalizedHref: string;
  isExternal: boolean;
  platform?: EcosystemPlatform;
};

export type EcosystemPlatform =
  | "微信公众号"
  | "知乎"
  | "B站"
  | "GitHub"
  | "开发者文档"
  | "媒体报道"
  | "其他";

export type PageSignals = {
  title?: string;
  description?: string;
  h1: string[];
  headings: string[];
  bodyText: string;
  textLength: number;
  paragraphCount: number;
  scriptCount: number;
  linkCount: number;
  links: LinkSignal[];
  hasFaq: boolean;
  faqItems: string[];
  hasQuestionLikeHeadings: boolean;
  hasPublishedDate: boolean;
  hasAuthorOrOrg: boolean;
  hasEmail: boolean;
  hasPhone: boolean;
  hasPrice: boolean;
  hasProductExplainer: boolean;
  hasIcp: boolean;
  chineseRatio: number;
  foundAliases: string[];
  internalLinks: {
    about?: LinkSignal;
    contact?: LinkSignal;
    privacy?: LinkSignal;
    terms?: LinkSignal;
    pricing?: LinkSignal;
    docs?: LinkSignal;
  };
  ecosystemLinks: Record<EcosystemPlatform, LinkSignal[]>;
};

export type CrawlSnapshot = {
  home: FetchResult;
  robots: FetchResult;
  sitemap: FetchResult;
  signals?: PageSignals;
  playWrightFallbackReady: boolean;
};

export type Issue = {
  id: string;
  dimension: DimensionKey;
  severity: Severity;
  title: string;
  evidence: string;
  whyItMatters: string;
  howToFix: string;
  team: Team;
  priority: number;
};

export type DimensionReport = {
  key: DimensionKey;
  name: string;
  score: number;
  summary: string;
  issues: Issue[];
};

export type ActionItem = {
  title: string;
  priority: number;
  owner: Team;
  whyItMatters: string;
  howToFix: string;
  relatedIssueIds: string[];
};

export type TeamRecommendation = {
  team: Team;
  copy: string;
};

export type AuditReport = {
  id: string;
  createdAt: string;
  input: AuditInput;
  targetUrl: string;
  finalUrl?: string;
  overallScore: number;
  dimensions: DimensionReport[];
  topActions: ActionItem[];
  teamRecommendations: TeamRecommendation[];
  citationTest?: import("@/lib/citation/types").CitationTest;
  crawl: Omit<CrawlSnapshot, "signals"> & {
    signals?: Omit<PageSignals, "bodyText"> & { bodyPreview: string };
  };
};
