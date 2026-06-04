import { promises as fs } from "node:fs";
import path from "node:path";
import type { AuditReport } from "@/lib/audit";

const REPORT_DIR = path.join(process.cwd(), "data", "reports");

export async function saveReport(report: AuditReport) {
  await fs.mkdir(REPORT_DIR, { recursive: true });
  const filePath = getReportPath(report.id);
  await fs.writeFile(filePath, JSON.stringify(report, null, 2), "utf8");
  return report;
}

export async function updateReport(
  id: string,
  updater: (report: AuditReport) => AuditReport
) {
  const report = await getReport(id);
  if (!report) return null;

  const updated = updater(report);
  await saveReport(updated);
  return updated;
}

export async function getReport(id: string) {
  const safeId = sanitizeId(id);
  const filePath = getReportPath(safeId);

  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as AuditReport;
  } catch {
    return null;
  }
}

export async function listReports() {
  await fs.mkdir(REPORT_DIR, { recursive: true });
  const files = await fs.readdir(REPORT_DIR);
  const reports = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map((file) => getReport(file.replace(/\.json$/, "")))
  );

  return reports
    .filter(Boolean)
    .sort(
      (a, b) =>
        new Date(b!.createdAt).getTime() - new Date(a!.createdAt).getTime()
    ) as AuditReport[];
}

function getReportPath(id: string) {
  return path.join(REPORT_DIR, `${sanitizeId(id)}.json`);
}

function sanitizeId(id: string) {
  return id.replace(/[^a-zA-Z0-9_-]/g, "");
}
