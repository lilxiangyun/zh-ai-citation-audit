import type { FetchResult } from "./types";

const DEFAULT_TIMEOUT_MS = 8000;
const MAX_RESPONSE_BYTES = 1_500_000;

export async function fetchText(
  requestedUrl: string,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<FetchResult> {
  const started = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(requestedUrl, {
      headers: {
        accept:
          "text/html,application/xhtml+xml,application/xml,text/plain;q=0.9,*/*;q=0.8",
        "user-agent":
          "Mozilla/5.0 (compatible; ZhAiCitationAudit/0.1; +https://example.local)"
      },
      redirect: "follow",
      signal: controller.signal
    });

    const contentType = response.headers.get("content-type") ?? undefined;
    const raw = await response.text();
    const text =
      raw.length > MAX_RESPONSE_BYTES ? raw.slice(0, MAX_RESPONSE_BYTES) : raw;

    return {
      requestedUrl,
      finalUrl: response.url,
      status: response.status,
      ok: response.ok,
      durationMs: Date.now() - started,
      contentType,
      sizeBytes: text.length,
      text
    };
  } catch (error) {
    const message =
      error instanceof Error && error.name === "AbortError"
        ? `请求超过 ${timeoutMs / 1000} 秒。`
        : error instanceof Error
          ? error.message
          : "未知抓取错误。";

    return {
      requestedUrl,
      ok: false,
      durationMs: Date.now() - started,
      error: message
    };
  } finally {
    clearTimeout(timeout);
  }
}
