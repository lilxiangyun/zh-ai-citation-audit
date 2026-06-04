"use server";

import { redirect } from "next/navigation";
import { parseCitationTestForm } from "@/lib/citation";
import { updateReport } from "@/lib/reports";

export async function saveCitationTestAction(formData: FormData) {
  const reportId = readString(formData, "reportId");

  if (!reportId) {
    throw new Error("缺少报告 ID。");
  }

  const updated = await updateReport(reportId, (report) => ({
    ...report,
    citationTest: parseCitationTestForm(report, formData)
  }));

  if (!updated) {
    throw new Error("报告不存在，无法保存真实被引率测试。");
  }

  redirect(`/reports/${reportId}/citation-test?saved=1`);
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}
