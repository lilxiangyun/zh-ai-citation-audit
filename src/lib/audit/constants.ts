import type { DimensionKey } from "./types";

export const DIMENSION_NAMES: Record<DimensionKey, string> = {
  crawlability: "可抓取性",
  quotability: "可引用性",
  authority: "官方性",
  semantic: "中文语义友好度",
  ecosystem: "生态覆盖度"
};

export const DIMENSION_DESCRIPTIONS: Record<DimensionKey, string> = {
  crawlability: "中文 AI 能否稳定访问、读取并解析官网核心页面。",
  quotability: "页面是否提供可被 AI 直接摘录、总结和引用的事实材料。",
  authority: "AI 是否容易判断该网站是品牌或产品的官方来源。",
  semantic: "中文用户的自然问法、别名和行业词是否能在页面中被召回。",
  ecosystem: "官网之外是否有中文生态节点帮助 AI 交叉验证和补充理解。"
};

export const SEVERITY_DEDUCTION = {
  high: 22,
  medium: 13,
  low: 7
} as const;
