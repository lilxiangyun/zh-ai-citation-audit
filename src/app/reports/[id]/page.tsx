import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { DimensionBar } from "@/components/DimensionBar";
import { ExportPdfButton } from "@/components/ExportPdfButton";
import { ReportStatus } from "@/components/ReportStatus";
import { ScoreBadge, scoreTone } from "@/components/ScoreBadge";
import { SeverityLabel } from "@/components/SeverityLabel";
import {
  calculateCitationMetrics,
  getCitationTest,
  metricLabel
} from "@/lib/citation";
import { getReport } from "@/lib/reports";

export default async function ReportPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();

  const createdAt = new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(report.createdAt));

  const signals = report.crawl.signals;
  const citationTest = getCitationTest(report);
  const citationMetrics = calculateCitationMetrics(citationTest);
  const pdfFilename = buildPdfFilename(
    report.input.brandName,
    report.input.productName,
    report.createdAt
  );

  return (
    <main className="min-h-screen bg-panel">
      <AppHeader />
      <section className="print-container mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="no-print text-sm font-medium text-brand">
              返回首页
            </Link>
            <h1 className="mt-3 text-2xl font-semibold tracking-normal text-ink sm:text-3xl">
              {report.input.brandName} · 中文 AI 引用友好度报告
            </h1>
            <p className="mt-2 text-sm text-muted">
              {report.input.productName} · {createdAt}
            </p>
          </div>
          <div className="no-print flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/reports/${report.id}/citation-test`}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink hover:bg-[#F0F4F8]"
            >
              真实被引率测试
            </Link>
            <Link
              href="/audit/new"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-[#135B73]"
            >
              再做一次体检
            </Link>
            <ExportPdfButton filename={pdfFilename} />
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
          <section className="print-card rounded-md border border-line bg-white p-6 shadow-soft">
            <p className="text-sm font-semibold text-muted">总分</p>
            <div className="mt-4 flex items-end gap-3">
              <span className="text-6xl font-semibold tracking-normal text-ink">
                {report.overallScore}
              </span>
              <span className="mb-2 text-sm text-muted">/ 100</span>
            </div>
            <div
              className={`mt-5 inline-flex rounded-md border px-3 py-1.5 text-sm font-semibold ${scoreTone(
                report.overallScore
              )}`}
            >
              {gradeLabel(report.overallScore)}
            </div>
            <dl className="mt-6 grid gap-3 text-sm">
              <Meta label="目标官网" value={report.targetUrl} />
              <Meta label="最终地址" value={report.finalUrl ?? "未获取"} />
              <Meta
                label="行业分类"
                value={report.input.industry || "未填写"}
              />
              <Meta
                label="公众号"
                value={report.input.wechatName || "未填写"}
              />
            </dl>
          </section>

          <section className="grid gap-3">
            {report.dimensions.map((dimension) => (
              <DimensionBar
                key={dimension.key}
                name={dimension.name}
                score={dimension.score}
                summary={dimension.summary}
              />
            ))}
          </section>
        </div>

        <section className="print-card mt-8 rounded-md border border-line bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-ink">
                优先先做的 5 件事
              </h2>
              <p className="mt-1 text-sm text-muted">
                按抓取阻断、官方可信、引用价值和中文召回影响排序。
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-3">
            {report.topActions.map((action, index) => (
              <article
                key={`${action.title}-${index}`}
                className="rounded-md border border-line bg-panel p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {index + 1}. {action.title}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      为什么重要：{action.whyItMatters}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      怎么改：{action.howToFix}
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-md border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink">
                    {action.owner}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="print-card mt-8 rounded-md border border-line bg-white p-5 shadow-soft sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-ink">
                真实被引率测试
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                用同一组问题在 Kimi、腾讯元宝、通义中实测，统计 AI 是否真实提到品牌、
                引用官网、引用官方来源，以及答案是否正确。
              </p>
            </div>
            <Link
              href={`/reports/${report.id}/citation-test`}
              className="no-print inline-flex min-h-10 w-fit items-center justify-center rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-[#135B73]"
            >
              录入测试结果
            </Link>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-4">
            <Metric
              label="品牌召回率"
              value={metricLabel(citationMetrics.brandRecallRate)}
            />
            <Metric
              label="官网引用率"
              value={metricLabel(citationMetrics.officialSiteCitationRate)}
            />
            <Metric
              label="官方来源率"
              value={metricLabel(citationMetrics.officialSourceRate)}
            />
            <Metric
              label="答案正确率"
              value={metricLabel(citationMetrics.answerAccuracyRate)}
            />
          </div>

          <p className="mt-4 text-sm text-muted">
            已测试 {citationMetrics.totalTested} / {citationMetrics.totalPlanned}
            条。首版采用人工录入，避免自动化登录第三方 AI 产品带来的稳定性和合规风险。
          </p>
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-2">
          {report.dimensions.map((dimension) => (
            <article
              key={dimension.key}
              className="print-card rounded-md border border-line bg-white p-5 shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-ink">
                    {dimension.name}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    {dimension.summary}
                  </p>
                </div>
                <ScoreBadge score={dimension.score} />
              </div>

              <div className="mt-5 grid gap-4">
                {dimension.issues.length ? (
                  dimension.issues.map((issue) => (
                    <div
                      key={issue.id}
                      className="rounded-md border border-line bg-panel p-4"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <h3 className="text-sm font-semibold text-ink">
                          {issue.title}
                        </h3>
                        <SeverityLabel severity={issue.severity} />
                      </div>
                      <p className="mt-3 text-sm leading-6 text-muted">
                        证据：{issue.evidence}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted">
                        为什么重要：{issue.whyItMatters}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted">
                        怎么改：{issue.howToFix}
                      </p>
                      <p className="mt-3 text-xs font-semibold text-brand">
                        建议责任团队：{issue.team}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-md border border-line bg-panel p-4 text-sm text-muted">
                    当前没有发现明显问题，建议保持页面更新并继续补充可引用事实。
                  </p>
                )}
              </div>
            </article>
          ))}
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-[1fr_1fr]">
          <article className="print-card rounded-md border border-line bg-white p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">
              可复制给团队的整改建议
            </h2>
            <div className="mt-4 grid gap-3">
              {report.teamRecommendations.map((item) => (
                <div
                  key={item.team}
                  className="rounded-md border border-line bg-panel p-4"
                >
                  <p className="text-sm leading-6 text-ink">{item.copy}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="print-card rounded-md border border-line bg-white p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">抓取快照</h2>
            <div className="mt-4 grid gap-3">
              <ReportStatus
                label="首页"
                ok={report.crawl.home.ok}
                status={report.crawl.home.status}
                durationMs={report.crawl.home.durationMs}
              />
              <ReportStatus
                label="robots.txt"
                ok={report.crawl.robots.ok}
                status={report.crawl.robots.status}
                durationMs={report.crawl.robots.durationMs}
              />
              <ReportStatus
                label="sitemap.xml"
                ok={report.crawl.sitemap.ok}
                status={report.crawl.sitemap.status}
                durationMs={report.crawl.sitemap.durationMs}
              />
            </div>
          </article>
        </section>

        {signals ? (
          <section className="print-card mt-8 rounded-md border border-line bg-white p-5 shadow-soft sm:p-6">
            <h2 className="text-lg font-semibold text-ink">页面识别结果</h2>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="rounded-md border border-line bg-panel p-4">
                <p className="text-sm font-semibold text-ink">基础标签</p>
                <dl className="mt-3 grid gap-2 text-sm text-muted">
                  <Meta label="Title" value={signals.title ?? "未识别"} />
                  <Meta
                    label="Description"
                    value={signals.description ?? "未识别"}
                  />
                  <Meta
                    label="H1"
                    value={signals.h1.length ? signals.h1.join(" / ") : "未识别"}
                  />
                  <Meta
                    label="正文长度"
                    value={`${signals.textLength} 字`}
                  />
                </dl>
              </div>
              <div className="rounded-md border border-line bg-panel p-4">
                <p className="text-sm font-semibold text-ink">关键入口</p>
                <dl className="mt-3 grid gap-2 text-sm text-muted">
                  <Meta
                    label="关于我们"
                    value={signals.internalLinks.about?.text || "未识别"}
                  />
                  <Meta
                    label="联系我们"
                    value={signals.internalLinks.contact?.text || "未识别"}
                  />
                  <Meta
                    label="隐私政策"
                    value={signals.internalLinks.privacy?.text || "未识别"}
                  />
                  <Meta
                    label="服务条款"
                    value={signals.internalLinks.terms?.text || "未识别"}
                  />
                </dl>
              </div>
            </div>
            <div className="mt-4 rounded-md border border-line bg-panel p-4">
              <p className="text-sm font-semibold text-ink">正文预览</p>
              <p className="mt-2 text-sm leading-6 text-muted">
                {signals.bodyPreview || "未获取到正文。"}
              </p>
            </div>
          </section>
        ) : null}
      </section>
    </main>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[96px_1fr]">
      <dt className="font-medium text-muted">{label}</dt>
      <dd className="break-words text-ink">{value}</dd>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-panel p-4">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-normal text-ink">
        {value}
      </p>
    </div>
  );
}

function gradeLabel(score: number) {
  if (score >= 85) return "适合被中文 AI 引用";
  if (score >= 70) return "基础可用，仍需补证据";
  if (score >= 55) return "存在明显引用短板";
  return "不利于中文 AI 找到和引用";
}

function buildPdfFilename(brandName: string, productName: string, createdAt: string) {
  const date = new Date(createdAt).toISOString().slice(0, 10);
  return sanitizeFilename(`${brandName}-${productName}-中文AI引用友好度报告-${date}`);
}

function sanitizeFilename(filename: string) {
  return filename.replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "");
}
