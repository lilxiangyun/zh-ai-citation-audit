# 中文 AI 引用友好度体检器

面向中国市场的 AI 引用友好度体检 MVP。用户输入官网域名、品牌名、产品名和可选生态链接后，系统抓取首页、robots.txt、sitemap.xml，并用规则引擎生成结构化报告。

## 本地运行

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

## GitHub 维护

仓库包含 GitHub Actions CI，会在 `main` push 和 pull request 时运行：

- `npm run typecheck`
- `npm run lint`
- `npm run build`

协作说明见 `CONTRIBUTING.md`，测试说明见 `docs/TESTING.md`。

下一阶段规划见 `docs/ROADMAP.md`。

## 页面

- `/`：首页与最近报告
- `/audit/new`：新建体检
- `/reports/example-report`：示例报告
- `/reports/[id]`：报告详情

## 当前规则范围

- 可抓取性：robots.txt、sitemap.xml、首页状态码、响应耗时、title、description、H1、服务端可读正文
- 可引用性：FAQ、自然问答标题、发布时间、作者/机构、价格、产品说明
- 官方性：关于我们、联系方式、ICP、隐私政策、服务条款、公司全称
- 中文语义友好度：品牌名/产品名覆盖、中文占比、别名简称、常见中文问法、行业场景词
- 生态覆盖度：公众号、知乎、B站、GitHub、开发者文档、媒体报道
