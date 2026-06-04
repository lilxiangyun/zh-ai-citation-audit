import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-panel">
      <AppHeader />
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-md border border-line bg-white p-8 shadow-soft">
          <h1 className="text-2xl font-semibold text-ink">报告不存在</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            本地没有找到这份报告，可能是文件被删除或报告 ID 不正确。
          </p>
          <Link
            href="/audit/new"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-[#135B73]"
          >
            新建体检
          </Link>
        </div>
      </section>
    </main>
  );
}
