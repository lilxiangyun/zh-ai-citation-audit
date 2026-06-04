import { fetchText } from "./fetcher";
import { parseHomePage } from "./parser";
import { buildReport } from "./scoring";
import type { AuditInput, AuditReport, CrawlSnapshot } from "./types";
import { normalizeTargetUrl } from "./url";

export async function runAudit(
  id: string,
  input: AuditInput
): Promise<AuditReport> {
  const targetUrl = normalizeTargetUrl(input.domain);
  const target = new URL(targetUrl);
  const robotsUrl = new URL("/robots.txt", target.origin).toString();
  const sitemapUrl = new URL("/sitemap.xml", target.origin).toString();

  const [home, robots, sitemap] = await Promise.all([
    fetchText(targetUrl),
    fetchText(robotsUrl, 6000),
    fetchText(sitemapUrl, 6000)
  ]);

  const crawl: CrawlSnapshot = {
    home,
    robots,
    sitemap,
    playWrightFallbackReady: true
  };

  const html = home.text ?? "";
  if (home.ok && html) {
    crawl.signals = parseHomePage(html, home.finalUrl ?? targetUrl);
  }

  return buildReport(id, input, targetUrl, crawl);
}

export type {
  ActionItem,
  AuditInput,
  AuditReport,
  DimensionKey,
  DimensionReport,
  Issue,
  TeamRecommendation
} from "./types";
