import Link from "next/link";
import { AppHeader } from "@/components/AppHeader";
import { SubmitButton } from "@/components/SubmitButton";
import { createAuditAction } from "../actions";

export default function NewAuditPage() {
  return (
    <main className="min-h-screen bg-panel">
      <AppHeader />
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6">
          <Link href="/" className="text-sm font-medium text-brand">
            返回首页
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-normal text-ink sm:text-3xl">
            新建中文 AI 引用体检
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            必填项只需要官网域名、品牌名和产品名；可选生态链接会参与生态覆盖度判断。
          </p>
        </div>

        <form
          action={createAuditAction}
          className="rounded-md border border-line bg-white p-5 shadow-soft sm:p-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="官网域名"
              name="domain"
              placeholder="https://example.com"
              required
            />
            <Field
              label="品牌名"
              name="brandName"
              placeholder="例如：明源云"
              required
            />
            <Field
              label="产品名"
              name="productName"
              placeholder="例如：云采购平台"
              required
            />
            <Field label="公众号名" name="wechatName" placeholder="可选" />
            <Field
              label="行业分类"
              name="industry"
              placeholder="例如：企业服务 / AI 工具 / 跨境电商"
            />
            <label className="grid gap-2 sm:col-span-2">
              <span className="text-sm font-semibold text-ink">
                知乎 / B站 / 开发者文档 / GitHub 链接
              </span>
              <textarea
                name="extraLinks"
                rows={5}
                placeholder="每行一个链接，可选"
                className="min-h-32 rounded-md border border-line bg-white px-3 py-3 text-sm text-ink outline-none ring-brand/20 transition placeholder:text-[#98A2B3] focus:border-brand focus:ring-4"
              />
            </label>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              抓取会在服务器端执行，首版使用 fetch + HTML 解析。
            </p>
            <SubmitButton />
          </div>
        </form>
      </section>
    </main>
  );
}

function Field({
  label,
  name,
  placeholder,
  required
}: {
  label: string;
  name: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold text-ink">
        {label}
        {required ? <span className="text-bad"> *</span> : null}
      </span>
      <input
        name={name}
        placeholder={placeholder}
        required={required}
        className="min-h-11 rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none ring-brand/20 transition placeholder:text-[#98A2B3] focus:border-brand focus:ring-4"
      />
    </label>
  );
}
