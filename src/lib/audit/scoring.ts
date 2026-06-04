import {
  DIMENSION_DESCRIPTIONS,
  DIMENSION_NAMES,
  SEVERITY_DEDUCTION
} from "./constants";
import type {
  ActionItem,
  AuditInput,
  AuditReport,
  CrawlSnapshot,
  DimensionKey,
  DimensionReport,
  Issue,
  Severity,
  Team,
  TeamRecommendation
} from "./types";
import { sameHostname } from "./url";

type IssueDraft = Omit<Issue, "id" | "priority"> & {
  priority?: number;
};

export function buildReport(
  id: string,
  input: AuditInput,
  targetUrl: string,
  crawl: CrawlSnapshot
): AuditReport {
  const issues = createIssues(input, targetUrl, crawl);
  const dimensions = buildDimensions(issues);
  const overallScore = Math.round(
    dimensions.reduce((sum, dimension) => sum + dimension.score, 0) /
      dimensions.length
  );

  const issueMap = new Map(issues.map((issue) => [issue.id, issue]));
  const topActions = issues
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 5)
    .map<ActionItem>((issue) => ({
      title: issue.title,
      priority: issue.priority,
      owner: issue.team,
      whyItMatters: issue.whyItMatters,
      howToFix: issue.howToFix,
      relatedIssueIds: [issue.id]
    }));

  const teamRecommendations = buildTeamRecommendations(issueMap, topActions);
  const signals = crawl.signals;

  return {
    id,
    createdAt: new Date().toISOString(),
    input,
    targetUrl,
    finalUrl: crawl.home.finalUrl,
    overallScore,
    dimensions,
    topActions,
    teamRecommendations,
    crawl: {
      home: stripText(crawl.home),
      robots: stripText(crawl.robots),
      sitemap: stripText(crawl.sitemap),
      playWrightFallbackReady: crawl.playWrightFallbackReady,
      signals: signals ? stripBodyText(signals) : undefined
    }
  };
}

function createIssues(
  input: AuditInput,
  targetUrl: string,
  crawl: CrawlSnapshot
) {
  const drafts: IssueDraft[] = [];
  const signals = crawl.signals;

  if (!crawl.home.ok) {
    drafts.push(issue("crawlability", "high", "首页无法稳定抓取", crawl.home.error ?? "请求失败。", "Kimi、腾讯元宝、通义在无法访问页面时无法建立官网事实来源。", "检查 DNS、证书、反爬策略和首页状态码，确保普通 HTTP GET 请求能返回 200 HTML。", "开发"));
  }

  if (crawl.home.ok && crawl.home.status && crawl.home.status >= 400) {
    drafts.push(issue("crawlability", "high", "首页返回异常状态码", `状态码为 ${crawl.home.status}。`, "AI 抓取器通常会降低异常状态页面的可信度或直接跳过。", "让官网首页返回 200，并把临时维护、登录跳转、地区限制从首页路径移除。", "开发"));
  }

  if (crawl.home.ok && crawl.home.contentType && !/html|text\/plain/i.test(crawl.home.contentType)) {
    drafts.push(issue("crawlability", "high", "首页不是可解析 HTML", `Content-Type 为 ${crawl.home.contentType}。`, "中文 AI 需要从 HTML 中读取标题、正文和链接关系。", "首页应返回标准 HTML，并把核心文本放在服务端输出的 DOM 中。", "开发"));
  }

  if (crawl.home.durationMs > 5000) {
    drafts.push(issue("crawlability", "high", "首页响应过慢", `首页请求耗时 ${crawl.home.durationMs}ms。`, "AI 抓取任务通常有超时限制，慢页面更容易被跳过。", "压缩首屏资源、启用缓存和 CDN，让 HTML 响应尽量低于 3 秒。", "开发"));
  } else if (crawl.home.durationMs > 3000) {
    drafts.push(issue("crawlability", "medium", "首页响应偏慢", `首页请求耗时 ${crawl.home.durationMs}ms。`, "响应慢会降低抓取成功率，尤其影响批量问答索引。", "检查服务端渲染耗时、图片体积和第三方脚本，优先优化 HTML 首包。", "开发"));
  }

  if (!crawl.robots.ok || crawl.robots.status === 404) {
    drafts.push(issue("crawlability", "medium", "没有可访问的 robots.txt", `请求 ${crawl.robots.requestedUrl} 未成功。`, "robots.txt 是 AI 抓取器理解站点抓取边界的基础信号。", "在站点根目录添加 robots.txt，允许核心页面抓取，并标出 sitemap 地址。", "开发"));
  } else if (/user-agent:\s*\*[\s\S]*disallow:\s*\/(?:\s|$)/i.test(crawl.robots.text ?? "")) {
    drafts.push(issue("crawlability", "high", "robots.txt 可能禁止全站抓取", "检测到 User-agent: * 与 Disallow: /。", "全站禁止会让 AI 产品无法读取官网内容。", "只屏蔽后台、搜索结果页、隐私路径，允许首页、产品页、文档页和 FAQ 被抓取。", "开发"));
  }

  if (!crawl.sitemap.ok || crawl.sitemap.status === 404) {
    drafts.push(issue("crawlability", "medium", "没有可访问的 sitemap.xml", `请求 ${crawl.sitemap.requestedUrl} 未成功。`, "sitemap 能帮助 AI 抓取器发现产品页、文档页、FAQ 和政策页。", "生成 sitemap.xml，覆盖首页、产品页、价格页、FAQ、关于我们、隐私政策和服务条款。", "开发"));
  }

  if (crawl.home.finalUrl && !sameHostname(targetUrl, crawl.home.finalUrl)) {
    drafts.push(issue("crawlability", "low", "首页跳转到不同主域", `${targetUrl} 最终跳转到 ${crawl.home.finalUrl}。`, "跨主域跳转会让 AI 难以判断品牌主域和官方入口。", "统一官网主域，必要跳转时保持品牌域名一致，并在页面中明确官方主体。", "开发"));
  }

  if (!signals) return assignIds(drafts);

  if (!signals.title || signals.title.length < 8) {
    drafts.push(issue("crawlability", "medium", "首页缺少清晰 title", signals.title ? `当前 title 为“${signals.title}”。` : "未检测到 title。", "标题是中文 AI 建立站点主题的第一层信号。", `把 title 改为“${input.brandName} - ${input.productName}｜核心品类/场景”，避免只写品牌口号。`, "内容"));
  }

  if (!signals.description || signals.description.length < 40) {
    drafts.push(issue("crawlability", "medium", "meta description 信息不足", signals.description ? `当前描述少于 40 字：${signals.description}` : "未检测到 meta description。", "描述会影响 AI 对官网摘要和品牌定位的初始理解。", "补充 60 到 120 字中文描述，包含产品是什么、服务谁、解决什么问题。", "内容"));
  }

  if (signals.h1.length === 0) {
    drafts.push(issue("crawlability", "medium", "首页缺少 H1", "未检测到 H1。", "H1 能帮助 AI 判断页面核心主题，缺失会削弱结构化理解。", "首页保留唯一、明确的 H1，写清品牌名、产品名和主要能力。", "开发"));
  }

  if (signals.textLength < 500) {
    drafts.push(issue("crawlability", "high", "首屏正文可能严重依赖前端渲染", `服务端可读正文约 ${signals.textLength} 字。`, "如果核心内容由客户端脚本后渲染，AI 抓取器可能只看到空壳页面。", "把产品介绍、FAQ、价格说明和联系方式放入服务端输出 HTML，必要时增加静态内容页。", "开发"));
  } else if (signals.textLength < 1000) {
    drafts.push(issue("crawlability", "medium", "首页可读正文偏少", `服务端可读正文约 ${signals.textLength} 字。`, "正文太少会让 AI 缺少足够事实来理解产品和引用答案。", "在首页或产品页补充面向中文用户的产品说明、适用场景、限制条件和 FAQ。", "内容"));
  }

  if (!signals.hasFaq) {
    drafts.push(issue("quotability", "high", "缺少 FAQ 或问答结构", "未识别到 FAQ、常见问题或 Q&A 段落。", "中文 AI 更容易引用直接回答用户问题的段落。", "新增 FAQ 模块，用“什么是、适合谁、怎么收费、如何接入、和竞品区别”等自然问题组织内容。", "内容"));
  }

  if (!signals.hasQuestionLikeHeadings) {
    drafts.push(issue("quotability", "medium", "标题不像用户自然提问", "未发现“什么是/如何/怎么/多少钱”等问法标题。", "AI 问答产品会把用户问题和网页问题句进行语义匹配。", "把部分小标题改写为自然问题，例如“什么是产品名？”“产品名适合哪些团队？”", "内容"));
  }

  if (!signals.hasPublishedDate) {
    drafts.push(issue("quotability", "medium", "页面缺少发布时间或更新时间", "未识别到发布日期、发布时间或最近更新。", "AI 在引用时需要判断内容是否仍然有效，时间信号会影响可信度。", "在产品说明、文档和 FAQ 页面展示“更新于 YYYY-MM-DD”。", "内容"));
  }

  if (!signals.hasAuthorOrOrg) {
    drafts.push(issue("quotability", "medium", "页面缺少作者或发布机构信号", "未识别到作者、发布方、公司或团队信息。", "发布主体越明确，AI 越容易把内容当成可引用来源。", "在页脚或正文中标注发布机构、公司全称或官方团队。", "内容"));
  }

  if (!signals.hasPrice && !signals.internalLinks.pricing) {
    drafts.push(issue("quotability", "low", "缺少价格或套餐说明入口", "未识别到价格、定价、套餐或收费说明。", "用户常问价格，AI 没有官方价格依据时会倾向拒答或引用第三方。", "增加定价页或 FAQ 条目，说明免费版、试用、企业版和报价方式。", "产品"));
  }

  if (!signals.hasProductExplainer) {
    drafts.push(issue("quotability", "medium", "产品说明不够直接", "未识别到产品、功能、方案、能力或使用场景等核心说明。", "AI 需要明确事实句来回答“这个产品是做什么的”。", "补充 3 到 5 段可直接摘要的中文说明：产品定义、核心功能、典型客户、适用场景、限制条件。", "内容"));
  }

  if (!signals.internalLinks.about) {
    drafts.push(issue("authority", "high", "缺少“关于我们”入口", "首页未识别到关于我们、公司介绍或团队链接。", "AI 需要确认官网背后的公司和运营主体，缺少入口会削弱官方性。", "新增关于我们页，并在首页页头或页脚链接；页面写清公司全称、品牌关系和业务范围。", "运营"));
  }

  if (!signals.internalLinks.contact && !signals.hasEmail && !signals.hasPhone) {
    drafts.push(issue("authority", "high", "缺少联系方式", "未识别到联系我们入口、邮箱或电话。", "联系方式是官方可信来源的重要验证信号。", "添加联系我们页，包含商务邮箱、客服电话、公司地址或工单入口。", "运营"));
  }

  if (!signals.hasIcp) {
    drafts.push(issue("authority", "medium", "缺少 ICP 备案展示", "首页未识别到 ICP 备案号。", "中国市场中，备案信息能帮助 AI 和用户判断站点主体可信度。", "在页脚展示 ICP 备案号并链接到工信部备案查询；如果是境外主体，补充合法运营说明。", "法务"));
  }

  if (!signals.internalLinks.privacy) {
    drafts.push(issue("authority", "medium", "缺少隐私政策入口", "首页未识别到隐私政策链接。", "隐私政策是 B2B 产品和 AI 引用判断官方规范性的基础页面。", "新增隐私政策页，并在页脚常驻展示。", "法务"));
  }

  if (!signals.internalLinks.terms) {
    drafts.push(issue("authority", "medium", "缺少服务条款或用户协议入口", "首页未识别到服务条款、用户协议或法律页面。", "服务条款能证明产品边界、责任范围和官方承诺。", "新增服务条款页，覆盖账号、付费、服务边界、免责声明和争议处理。", "法务"));
  }

  const companyNameLooksPresent = /有限公司|股份|集团|科技|网络|信息技术|公司/.test(
    signals.bodyText
  );
  if (!companyNameLooksPresent) {
    drafts.push(issue("authority", "medium", "没有清晰公司全称", "首页正文未明显出现公司全称。", "AI 很难把品牌名、产品名和法律主体关联起来。", "在页脚、关于我们页和隐私政策中统一展示公司全称，并说明与品牌和产品的关系。", "运营"));
  }

  const titlePool = `${signals.title ?? ""} ${signals.description ?? ""} ${signals.h1.join(" ")}`;
  if (!titlePool.includes(input.brandName) || !titlePool.includes(input.productName)) {
    drafts.push(issue("semantic", "high", "标题区没有同时覆盖品牌名和产品名", `检测标题区为：${titlePool || "空"}`, "中文 AI 对品牌和产品的匹配通常依赖 title、description 和 H1。", `在 title、description、H1 中同时写入“${input.brandName}”和“${input.productName}”，并补充核心品类词。`, "内容"));
  }

  if (signals.chineseRatio < 0.35) {
    drafts.push(issue("semantic", "high", "中文正文占比偏低", `中文字符占比约 ${Math.round(signals.chineseRatio * 100)}%。`, "面向 Kimi、腾讯元宝、通义的中文问答场景，中文事实文本越少越难召回。", "为首页和产品页补充简体中文版本，避免核心能力只用英文短语表达。", "内容"));
  } else if (signals.chineseRatio < 0.55) {
    drafts.push(issue("semantic", "medium", "中文语义密度不足", `中文字符占比约 ${Math.round(signals.chineseRatio * 100)}%。`, "中文模型可以理解英文，但中文用户问题更容易匹配中文表达。", "把核心功能、场景、价格、FAQ 用自然中文重写，英文术语后加中文解释。", "内容"));
  }

  if (signals.foundAliases.length === 0) {
    drafts.push(issue("semantic", "medium", "缺少中文别名或简称说明", "未识别到“简称、别名、也叫、又称”等表达。", "用户常用简称、旧称或行业俗称提问，缺少别名会影响 AI 召回。", `增加一句“${input.productName} 也常被称为……”，列出中文简称、英文名和行业叫法。`, "内容"));
  }

  if (!input.industry && !/行业|领域|场景|适用于|面向|客户/.test(signals.bodyText)) {
    drafts.push(issue("semantic", "medium", "缺少行业场景词", "输入未提供行业分类，页面也缺少明显行业词。", "AI 需要知道产品属于哪个行业和解决哪类场景，才能在垂直问题中引用。", "补充行业分类、典型场景、客户类型和行业术语，例如“制造业知识库”“跨境电商客服”。", "产品"));
  }

  if (!signals.hasQuestionLikeHeadings && signals.faqItems.length < 3) {
    drafts.push(issue("semantic", "medium", "缺少中文用户常见问法覆盖", "未识别到足够自然问题句。", "中文 AI 问答更偏向匹配“用户会怎么问”。", "用真实搜索问法写 8 到 12 个 FAQ：是什么、怎么用、是否免费、支持哪些平台、和某方案区别。", "内容"));
  }

  const platformCount = Object.values(signals.ecosystemLinks).filter(
    (links) => links.length > 0
  ).length;
  const extraLinks = input.extraLinks?.trim();
  if (platformCount === 0 && !extraLinks) {
    drafts.push(issue("ecosystem", "high", "缺少官网外中文生态链接", "未识别到公众号、知乎、B站、GitHub、文档或媒体报道链接。", "AI 往往通过多来源交叉验证品牌信息，只有官网会降低覆盖面。", "在官网页脚或资源页添加公众号、知乎、B站、开发者文档、GitHub、媒体报道等官方入口。", "运营"));
  }

  if (!signals.ecosystemLinks["微信公众号"].length && !input.wechatName) {
    drafts.push(issue("ecosystem", "medium", "缺少公众号信号", "未提供公众号名，页面也未识别到公众号入口。", "公众号是中文生态中常见的官方内容分发节点。", "在官网展示公众号名称和二维码替代文本，并在关于我们页说明这是官方公众号。", "运营"));
  }

  if (!signals.ecosystemLinks["知乎"].length) {
    drafts.push(issue("ecosystem", "low", "缺少知乎内容入口", "未识别到知乎主页、专栏或回答链接。", "知乎内容容易覆盖“是什么、怎么选、对比”类中文问题。", "维护知乎机构号或专栏，发布产品介绍、行业 FAQ 和对比文章，并从官网链接过去。", "运营"));
  }

  if (!signals.ecosystemLinks["B站"].length) {
    drafts.push(issue("ecosystem", "low", "缺少 B站 视频入口", "未识别到 B站链接。", "视频内容能补充演示、教程和评测信号，利于 AI 多模态生态理解。", "为产品演示、教程、发布会或客户案例建立 B站合集，并在官网资源区链接。", "运营"));
  }

  if (!signals.ecosystemLinks["开发者文档"].length && !signals.internalLinks.docs) {
    drafts.push(issue("ecosystem", "medium", "缺少文档或帮助中心入口", "未识别到开发者文档、API、SDK 或帮助中心链接。", "AI 在回答接入、配置、限制等问题时需要稳定文档来源。", "添加文档站或帮助中心，覆盖快速开始、API、常见错误、版本更新和限制说明。", "开发"));
  }

  return assignIds(drafts);
}

function issue(
  dimension: DimensionKey,
  severity: Severity,
  title: string,
  evidence: string,
  whyItMatters: string,
  howToFix: string,
  team: Team
): IssueDraft {
  return {
    dimension,
    severity,
    title,
    evidence,
    whyItMatters,
    howToFix,
    team
  };
}

function assignIds(drafts: IssueDraft[]): Issue[] {
  const severityRank = { high: 0, medium: 1, low: 2 };

  return drafts
    .map((draft, index) => ({
      ...draft,
      id: `${draft.dimension}-${index + 1}`,
      priority:
        draft.priority ??
        severityRank[draft.severity] * 100 +
          dimensionPriority(draft.dimension) * 10 +
          index +
          1
    }))
    .sort((a, b) => a.priority - b.priority);
}

function dimensionPriority(key: DimensionKey) {
  return {
    crawlability: 1,
    authority: 2,
    quotability: 3,
    semantic: 4,
    ecosystem: 5
  }[key];
}

function buildDimensions(issues: Issue[]): DimensionReport[] {
  const keys = Object.keys(DIMENSION_NAMES) as DimensionKey[];

  return keys.map((key) => {
    const dimensionIssues = issues.filter((issue) => issue.dimension === key);
    const score = Math.max(
      0,
      100 -
        dimensionIssues.reduce(
          (sum, issue) => sum + SEVERITY_DEDUCTION[issue.severity],
          0
        )
    );

    return {
      key,
      name: DIMENSION_NAMES[key],
      score,
      summary: summarizeDimension(key, score),
      issues: dimensionIssues
    };
  });
}

function summarizeDimension(key: DimensionKey, score: number) {
  const base = DIMENSION_DESCRIPTIONS[key];
  if (score >= 85) return `${base} 当前表现较稳，建议继续补足细节证据。`;
  if (score >= 65) return `${base} 存在可修复短板，优先处理高频 AI 问答入口。`;
  return `${base} 当前短板明显，会影响中文 AI 的发现、理解或引用。`;
}

function buildTeamRecommendations(
  issueMap: Map<string, Issue>,
  topActions: ActionItem[]
): TeamRecommendation[] {
  const teams: Team[] = ["开发", "内容", "运营", "法务", "产品"];

  return teams
    .map((team) => {
      const actions = topActions.filter((action) => action.owner === team);
      const fallbackIssue = [...issueMap.values()].find(
        (issue) => issue.team === team
      );
      const source = actions[0] ?? fallbackIssue;
      if (!source) return null;

      const howToFix = "howToFix" in source ? source.howToFix : "";

      return {
        team,
        copy: `${team}团队：${howToFix}`
      };
    })
    .filter(Boolean) as TeamRecommendation[];
}

function stripText<T extends { text?: string }>(fetchResult: T): Omit<T, "text"> {
  const rest: Partial<T> = { ...fetchResult };
  delete rest.text;
  return rest as Omit<T, "text">;
}

function stripBodyText<T extends { bodyText: string }>(
  signals: T
): Omit<T, "bodyText"> & { bodyPreview: string } {
  const { bodyText, ...rest } = signals;
  return {
    ...rest,
    bodyPreview: bodyText.slice(0, 900)
  };
}
