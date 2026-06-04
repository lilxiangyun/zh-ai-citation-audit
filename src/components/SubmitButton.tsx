"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#135B73] disabled:cursor-not-allowed disabled:bg-[#88ACB8]"
    >
      {pending ? "正在生成报告..." : "开始体检"}
    </button>
  );
}
