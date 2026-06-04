import Link from "next/link";

export function AppHeader() {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-brand text-sm font-semibold text-white">
            AI
          </span>
          <span className="text-base font-semibold tracking-normal text-ink">
            中文 AI 引用友好度体检器
          </span>
        </Link>
        <nav className="flex items-center gap-2 text-sm text-muted">
          <Link
            href="/audit/new"
            className="rounded-md px-3 py-2 font-medium text-ink hover:bg-panel"
          >
            新建体检
          </Link>
          <Link
            href="/reports/example-report"
            className="hidden rounded-md px-3 py-2 font-medium text-ink hover:bg-panel sm:inline-flex"
          >
            示例报告
          </Link>
        </nav>
      </div>
    </header>
  );
}
