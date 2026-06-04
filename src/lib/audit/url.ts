export function normalizeTargetUrl(domain: string) {
  const trimmed = domain.trim();

  if (!trimmed) {
    throw new Error("请填写官网域名。");
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  const parsed = new URL(withProtocol);
  parsed.hash = "";
  return parsed.toString();
}

export function safeUrl(input: string, base?: string) {
  try {
    return new URL(input, base);
  } catch {
    return null;
  }
}

export function sameHostname(a: string, b: string) {
  const left = safeUrl(a);
  const right = safeUrl(b);
  if (!left || !right) return false;
  return stripWww(left.hostname) === stripWww(right.hostname);
}

function stripWww(hostname: string) {
  return hostname.replace(/^www\./i, "").toLowerCase();
}
