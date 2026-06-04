# 贡献指南

这个项目先按轻量 GitHub Flow 维护。

## 分支

- `main` 保持可构建。
- 功能和修复使用短分支名，例如 `feature/report-export`、`fix/sitemap-score`。
- Codex 自动分支默认使用 `codex/` 前缀。

## 提交前检查

```bash
npm run typecheck
npm run lint
npm run build
```

涉及评分规则时，还需要手动跑至少 3 类样本：

- 内容很少的站点
- 中文内容完整的官网
- 前端渲染较重的站点

## Pull Request

PR 需要说明：

- 改了什么
- 为什么改
- 如何验证
- 对评分规则或报告文案有什么影响

## 规则变更原则

- 规则建议要具体，避免泛泛而谈。
- 每条问题都要保留“为什么重要”和“怎么改”。
- 新增规则前先确认它能稳定从 HTML 或输入字段中识别。
