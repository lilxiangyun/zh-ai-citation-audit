import * as cheerio from "cheerio";
import type { EcosystemPlatform, LinkSignal, PageSignals } from "./types";
import { safeUrl } from "./url";

const PLATFORM_PATTERNS: Array<{
  platform: EcosystemPlatform;
  test: (url: URL, text: string) => boolean;
}> = [
  {
    platform: "知乎",
    test: (url, text) =>
      url.hostname.includes("zhihu.com") || /知乎|知乎专栏/.test(text)
  },
  {
    platform: "B站",
    test: (url, text) =>
      /bilibili\.com|b23\.tv/i.test(url.hostname) || /B站|哔哩哔哩/.test(text)
  },
  {
    platform: "GitHub",
    test: (url, text) =>
      url.hostname.includes("github.com") || /GitHub/i.test(text)
  },
  {
    platform: "开发者文档",
    test: (url, text) =>
      /docs?|developer|dev|api|open|help|manual/i.test(url.hostname + url.pathname) ||
      /开发者|文档|API|SDK|接入指南|帮助中心/.test(text)
  },
  {
    platform: "媒体报道",
    test: (_url, text) => /媒体|报道|新闻|采访|案例/.test(text)
  },
  {
    platform: "微信公众号",
    test: (url, text) =>
      /mp\.weixin\.qq\.com|weixin|wechat/i.test(url.hostname + url.pathname) ||
      /公众号|微信/.test(text)
  }
];

export function parseHomePage(html: string, pageUrl: string): PageSignals {
  const $ = cheerio.load(html);
  const scriptCount = $("script").length;
  const schemaFaqs = $('script[type="application/ld+json"]')
    .map((_, el) => cleanText($(el).text()))
    .get()
    .filter((json) => /FAQPage|Question/i.test(json))
    .slice(0, 5);

  $("script, style, noscript, svg").remove();

  const title = cleanText($("title").first().text());
  const description = cleanText(
    $('meta[name="description"], meta[property="og:description"]')
      .first()
      .attr("content") ?? ""
  );
  const h1 = $("h1")
    .map((_, el) => cleanText($(el).text()))
    .get()
    .filter(Boolean);
  const headings = $("h1,h2,h3")
    .map((_, el) => cleanText($(el).text()))
    .get()
    .filter(Boolean)
    .slice(0, 80);

  const links = extractLinks($, pageUrl);
  const bodyText = cleanText($("body").text());
  const paragraphs = $("p,li,article,section")
    .map((_, el) => cleanText($(el).text()))
    .get()
    .filter((text) => text.length >= 18);

  const faqItems = extractFaqItems(headings, paragraphs, schemaFaqs);
  const internalLinks = classifyInternalLinks(links);
  const ecosystemLinks = groupEcosystemLinks(links);
  const foundAliases = findAliases(bodyText, title, description);

  return {
    title: title || undefined,
    description: description || undefined,
    h1,
    headings,
    bodyText,
    textLength: bodyText.length,
    paragraphCount: paragraphs.length,
    scriptCount,
    linkCount: links.length,
    links,
    hasFaq: faqItems.length > 0 || /FAQ|常见问题|问答|Q&A/i.test(bodyText),
    faqItems,
    hasQuestionLikeHeadings: headings.some((heading) =>
      /^(什么是|如何|怎么|为什么|是否|可以|能否|多少钱|价格|怎么用)/.test(heading)
    ),
    hasPublishedDate: /20\d{2}[-/.年]\d{1,2}[-/.月]\d{1,2}|发布时间|发布日期|更新于|最近更新/.test(
      bodyText
    ),
    hasAuthorOrOrg: /作者|编辑|发布方|主办方|运营主体|版权所有|公司|团队|机构/.test(
      bodyText
    ),
    hasEmail: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(bodyText),
    hasPhone: /(?:400[-\s]?\d{3}[-\s]?\d{4})|(?:1[3-9]\d{9})|(?:0\d{2,3}[-\s]?\d{7,8})/.test(
      bodyText
    ),
    hasPrice: /价格|定价|套餐|收费|免费试用|购买|报价|费用/.test(bodyText),
    hasProductExplainer: /产品|功能|方案|能力|适用于|使用场景|客户案例|解决方案/.test(
      bodyText
    ),
    hasIcp: /ICP备|ICP证|备案号|公安备案|京ICP备|沪ICP备|粤ICP备|浙ICP备|苏ICP备/.test(
      bodyText
    ),
    chineseRatio: calculateChineseRatio(bodyText),
    foundAliases,
    internalLinks,
    ecosystemLinks
  };
}

function extractLinks(
  $: cheerio.CheerioAPI,
  pageUrl: string
): LinkSignal[] {
  const base = new URL(pageUrl);
  const links: LinkSignal[] = [];

  $("a[href]").each((_, el) => {
    const rawHref = $(el).attr("href") ?? "";
    const parsed = safeUrl(rawHref, pageUrl);
    if (!parsed || !/^https?:$/.test(parsed.protocol)) return;

    parsed.hash = "";
    const text = cleanText($(el).text() || $(el).attr("aria-label") || "");
    const isExternal = parsed.hostname !== base.hostname;
    const platform = classifyPlatform(parsed, text);

    links.push({
      href: rawHref,
      text,
      normalizedHref: parsed.toString(),
      isExternal,
      platform
    });
  });

  return dedupeLinks(links).slice(0, 300);
}

function dedupeLinks(links: LinkSignal[]) {
  const seen = new Set<string>();
  return links.filter((link) => {
    const key = `${link.normalizedHref}|${link.text}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function classifyPlatform(url: URL, text: string) {
  return PLATFORM_PATTERNS.find((pattern) => pattern.test(url, text))?.platform;
}

function groupEcosystemLinks(links: LinkSignal[]) {
  const groups: PageSignals["ecosystemLinks"] = {
    微信公众号: [],
    知乎: [],
    B站: [],
    GitHub: [],
    开发者文档: [],
    媒体报道: [],
    其他: []
  };

  for (const link of links) {
    if (link.platform) groups[link.platform].push(link);
  }

  return groups;
}

function classifyInternalLinks(links: LinkSignal[]): PageSignals["internalLinks"] {
  const internal = links.filter((link) => !link.isExternal);

  return {
    about: findLink(internal, /关于|公司介绍|品牌介绍|团队|About/i),
    contact: findLink(internal, /联系|商务合作|联系我们|Contact/i),
    privacy: findLink(internal, /隐私|Privacy/i),
    terms: findLink(internal, /服务条款|用户协议|法律|Terms|Agreement/i),
    pricing: findLink(internal, /价格|定价|套餐|Pricing/i),
    docs: findLink(internal, /文档|开发者|API|SDK|Docs|Developer/i)
  };
}

function findLink(links: LinkSignal[], pattern: RegExp) {
  return links.find((link) =>
    pattern.test(`${link.text} ${link.normalizedHref}`)
  );
}

function extractFaqItems(
  headings: string[],
  paragraphs: string[],
  schemaFaqs: string[]
) {
  const questionHeadings = headings.filter((heading) =>
    /[?？]$|^(什么是|如何|怎么|为什么|是否|可以|能否|多少钱|价格|怎么用)/.test(
      heading
    )
  );

  const paragraphQuestions = paragraphs.filter((paragraph) =>
    /[?？]/.test(paragraph.slice(0, 80))
  );

  return [...schemaFaqs, ...questionHeadings, ...paragraphQuestions]
    .map((item) => item.slice(0, 180))
    .slice(0, 12);
}

function findAliases(bodyText: string, title?: string, description?: string) {
  const combined = `${title ?? ""} ${description ?? ""} ${bodyText}`;
  const aliases = new Set<string>();
  const aliasMatches = combined.matchAll(/(?:简称|别名|也叫|又称|英文名)[:：]?\s*([\u4e00-\u9fa5A-Za-z0-9_-]{2,30})/g);

  for (const match of aliasMatches) {
    aliases.add(match[1]);
  }

  return [...aliases].slice(0, 8);
}

function calculateChineseRatio(text: string) {
  const compact = text.replace(/\s/g, "");
  if (!compact) return 0;
  const chinese = compact.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  return Number((chinese / compact.length).toFixed(2));
}

function cleanText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}
