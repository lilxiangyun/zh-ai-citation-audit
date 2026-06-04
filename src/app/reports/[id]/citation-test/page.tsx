import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { CitationMetricCard } from "@/components/CitationMetricCard";
import {
  AI_PRODUCTS,
  calculateCitationMetrics,
  getCitationTest,
  getResult
} from "@/lib/citation";
import { getReport } from "@/lib/reports";
import { saveCitationTestAction } from "./actions";

export default async function CitationTestPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const report = await getReport(id);
  if (!report) notFound();

  const test = getCitationTest(report);
  const metrics = calculateCitationMetrics(test);

  return (
    <main className="min-h-screen bg-panel">
      <AppHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href={`/reports/${report.id}`}
              className="text-sm font-medium text-brand"
            >
              返回报告
            </Link>
            <h1 className="mt-3 text-2xl font-semibold tracking-normal text-ink sm:text-3xl">
              真实被引率测试
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              用同一组问题分别在 Kimi、腾讯元宝、通义中测试。首版不自动登录或抓取回答，
              由人工录入结果，系统自动计算品牌召回率、官网引用率、官方来源率和答案正确率。
            </p>
          </div>
          {saved ? (
            <span className="inline-flex w-fit rounded-md border border-[#B6DED2] bg-[#E8F5F1] px-3 py-1.5 text-sm font-semibold text-ok">
              已保存
            </span>
          ) : null}
        </div>

        <section className="grid gap-4 md:grid-cols-4">
          <CitationMetricCard
            label="品牌召回率"
            value={metrics.brandRecallRate}
            helper="AI 回答里明确提到品牌或产品的比例。"
          />
          <CitationMetricCard
            label="官网引用率"
            value={metrics.officialSiteCitationRate}
            helper="AI 明确引用官网链接或官网页面的比例。"
          />
          <CitationMetricCard
            label="官方来源率"
            value={metrics.officialSourceRate}
            helper="AI 引用官网、文档、公众号等官方来源的比例。"
          />
          <CitationMetricCard
            label="答案正确率"
            value={metrics.answerAccuracyRate}
            helper="AI 对产品、主体、价格、能力等回答正确的比例。"
          />
        </section>

        <div className="mt-4 rounded-md border border-line bg-white p-4 text-sm text-muted">
          已测试 {metrics.totalTested} / {metrics.totalPlanned} 条。只有勾选
          “已测试”的记录会进入指标计算。
        </div>

        <form action={saveCitationTestAction} className="mt-6">
          <input type="hidden" name="reportId" value={report.id} />
          <div className="grid gap-5">
            {test.questions.map((question, index) => (
              <section
                key={question.id}
                className="rounded-md border border-line bg-white p-5 shadow-soft"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-brand">
                      问题 {index + 1}
                    </p>
                    <h2 className="mt-1 text-base font-semibold text-ink">
                      {question.text}
                    </h2>
                  </div>
                  <span className="inline-flex w-fit rounded-md border border-line bg-panel px-2.5 py-1 text-xs font-semibold text-muted">
                    {intentLabel(question.intent)}
                  </span>
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-3">
                  {AI_PRODUCTS.map((product) => {
                    const result = getResult(test, question.id, product);
                    const prefix = `${question.id}__${product}`;

                    return (
                      <article
                        key={product}
                        className="rounded-md border border-line bg-panel p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-sm font-semibold text-ink">
                            {product}
                          </h3>
                          <Checkbox
                            label="已测试"
                            name={`${prefix}__tested`}
                            defaultChecked={result.tested}
                          />
                        </div>

                        <div className="mt-4 grid gap-3">
                          <Checkbox
                            label="提到品牌/产品"
                            name={`${prefix}__mentionsBrand`}
                            defaultChecked={result.mentionsBrand}
                          />
                          <Checkbox
                            label="引用官网"
                            name={`${prefix}__citesOfficialSite`}
                            defaultChecked={result.citesOfficialSite}
                          />
                          <Checkbox
                            label="引用官方来源"
                            name={`${prefix}__citesOfficialSource`}
                            defaultChecked={result.citesOfficialSource}
                          />
                          <Checkbox
                            label="引用第三方"
                            name={`${prefix}__citesThirdParty`}
                            defaultChecked={result.citesThirdParty}
                          />
                          <Checkbox
                            label="答案正确"
                            name={`${prefix}__answerCorrect`}
                            defaultChecked={result.answerCorrect}
                          />
                        </div>

                        <label className="mt-4 grid gap-2">
                          <span className="text-xs font-semibold text-muted">
                            引用证据或来源链接
                          </span>
                          <textarea
                            name={`${prefix}__evidence`}
                            defaultValue={result.evidence}
                            rows={3}
                            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none ring-brand/20 transition focus:border-brand focus:ring-4"
                          />
                        </label>

                        <label className="mt-3 grid gap-2">
                          <span className="text-xs font-semibold text-muted">
                            错误点说明
                          </span>
                          <textarea
                            name={`${prefix}__errorNote`}
                            defaultValue={result.errorNote}
                            rows={3}
                            className="rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none ring-brand/20 transition focus:border-brand focus:ring-4"
                          />
                        </label>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <div className="sticky bottom-0 mt-6 border-t border-line bg-panel/95 py-4 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">
                保存后会更新这份报告的真实被引率摘要。
              </p>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-[#135B73]"
              >
                保存测试结果
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}

function Checkbox({
  label,
  name,
  defaultChecked
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 rounded border-line text-brand"
      />
      <span>{label}</span>
    </label>
  );
}

function intentLabel(intent: string) {
  const labels: Record<string, string> = {
    brand_recall: "品牌召回",
    official_site: "官网引用",
    authority: "官方主体",
    pricing: "价格信息",
    docs: "文档教程",
    comparison: "产品对比",
    trust: "信任判断",
    use_case: "使用场景"
  };

  return labels[intent] ?? "综合问题";
}
