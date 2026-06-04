"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { runAudit, type AuditInput } from "@/lib/audit";
import { saveReport } from "@/lib/reports";

export async function createAuditAction(formData: FormData) {
  const input: AuditInput = {
    domain: readString(formData, "domain"),
    brandName: readString(formData, "brandName"),
    productName: readString(formData, "productName"),
    wechatName: readString(formData, "wechatName"),
    extraLinks: readString(formData, "extraLinks"),
    industry: readString(formData, "industry")
  };

  if (!input.domain || !input.brandName || !input.productName) {
    throw new Error("官网域名、品牌名和产品名为必填项。");
  }

  const id = randomUUID();
  const report = await runAudit(id, input);
  await saveReport(report);
  redirect(`/reports/${report.id}`);
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}
