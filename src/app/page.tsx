import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { ScoreBadge } from "@/components/ScoreBadge";
import { listReports } from "@/lib/reports";

export default async function HomePage() {
  const reports = await listReports();
  const recentReports = reports.slice(0, 3);

  return (
    <main className="min-h-screen bg-white">
      <AppHeader />
      <section className="border-b border-line bg-panel">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:py-16">
          <div>
            <p className="text-sm font-semibold text-brand">
              面向 Kimi、腾讯元宝、通义的中文 AI 引用体检
            </p>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold leading-tight tracking-normal text-ink sm:text-5xl">
              帮你判断官网是否容易被中文 AI 找到和引用
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
              输入官网域名、品牌名和产品名，系统会抓取首页、robots.txt、sitemap.xml，
              输出可抓取性、可引用性、官方性、中文语义友好度和生态覆盖度报告。
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/audit/new"
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-[#135B73]"
              >
                新建体检
              </Link>
              <Link
                href="/reports/example-report"
                className="inline-flex min-h-11 items-center justify-center rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink hover:bg-[#F0F4F8]"
              >
                查看示例报告
              </Link>
            </div>
          </div>
          <div className="rounded-md border border-line bg-white p-5 shadow-soft">
            <p className="text-sm font-semibold text-ink">MVP 检查范围</p>
            <div className="mt-4 grid gap-3 text-sm text-muted">
              {[
                "首页 HTML、title、description、H1、正文可读性",
                "robots.txt 与 sitemap.xml 可访问性",
                "FAQ、问答结构、更新时间、作者/机构信号",
                "关于我们、联系方式、ICP、隐私政策、服务条款",
                "公众号、知乎、B站、GitHub、文档等生态链接"
              ].map((item) => (
                <div key={item} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 rounded-full bg-action" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink">最近报告</h2>
            <p className="mt-1 text-sm text-muted">
              本地 JSON 存储，适合 MVP 演示和规则迭代。
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {recentReports.map((report) => (
            <Link
              href={`/reports/${report.id}`}
              key={report.id}
              className="rounded-md border border-line bg-white p-5 transition hover:border-brand hover:shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {report.input.brandName}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {report.input.productName}
                  </p>
                </div>
                <ScoreBadge score={report.overallScore} />
              </div>
              <p className="mt-4 line-clamp-2 text-sm leading-6 text-muted">
                {report.topActions[0]?.title ?? "暂无高优先级问题"}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
