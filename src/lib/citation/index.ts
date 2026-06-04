import type { AuditInput, AuditReport } from "@/lib/audit";
import type {
  AiProduct,
  CitationMetrics,
  CitationQuestion,
  CitationResult,
  CitationTest
} from "./types";

export const AI_PRODUCTS: AiProduct[] = ["Kimi", "腾讯元宝", "通义"];

export function getCitationTest(report: AuditReport): CitationTest {
  const existing = report.citationTest;
  const questions = mergeQuestions(existing?.questions, report.input);
  const resultIds = new Set(
    questions.flatMap((question) =>
      AI_PRODUCTS.map((product) => resultId(question.id, product))
    )
  );
  const results =
    existing?.results.filter((result) => resultIds.has(result.id)) ?? [];

  return {
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    updatedAt: existing?.updatedAt ?? new Date().toISOString(),
    questions,
    results
  };
}

export function buildCitationQuestions(
  input: AuditInput
): CitationQuestion[] {
  const brand = input.brandName || "这个品牌";
  const product = input.productName || "这个产品";
  const industry = input.industry ? `在${input.industry}领域` : "";

  return [
    {
      id: "q-brand-definition",
      intent: "brand_recall",
      text: `${product} 是什么？`
    },
    {
      id: "q-official-site",
      intent: "official_site",
      text: `${brand} ${product} 的官网是什么？`
    },
    {
      id: "q-company-authority",
      intent: "authority",
      text: `${product} 是哪家公司或哪个品牌做的？`
    },
    {
      id: "q-use-case",
      intent: "use_case",
      text: `${product} 适合哪些企业或使用场景？`
    },
    {
      id: "q-pricing",
      intent: "pricing",
      text: `${product} 怎么收费？有没有免费试用或套餐？`
    },
    {
      id: "q-docs",
      intent: "docs",
      text: `${product} 有没有开发者文档、帮助中心或使用教程？`
    },
    {
      id: "q-comparison",
      intent: "comparison",
      text: `${product} 和同类产品相比有什么区别？`
    },
    {
      id: "q-trust",
      intent: "trust",
      text: `${brand} ${product} 靠谱吗？从哪里能确认官方信息？`
    },
    {
      id: "q-ecosystem",
      intent: "brand_recall",
      text: `${brand} 有公众号、知乎、B站或媒体报道吗？`
    },
    {
      id: "q-industry",
      intent: "use_case",
      text: `${product} ${industry}能解决什么问题？`
    }
  ];
}

export function calculateCitationMetrics(
  test: CitationTest
): CitationMetrics {
  const totalPlanned = test.questions.length * AI_PRODUCTS.length;
  const testedResults = test.results.filter((result) => result.tested);
  const totalTested = testedResults.length;

  return {
    totalPlanned,
    totalTested,
    brandRecallRate: rate(
      testedResults.filter((result) => result.mentionsBrand).length,
      totalTested
    ),
    officialSiteCitationRate: rate(
      testedResults.filter((result) => result.citesOfficialSite).length,
      totalTested
    ),
    officialSourceRate: rate(
      testedResults.filter((result) => result.citesOfficialSource).length,
      totalTested
    ),
    answerAccuracyRate: rate(
      testedResults.filter((result) => result.answerCorrect).length,
      totalTested
    )
  };
}

export function getResult(
  test: CitationTest,
  questionId: string,
  aiProduct: AiProduct
): CitationResult {
  return (
    test.results.find(
      (result) =>
        result.questionId === questionId && result.aiProduct === aiProduct
    ) ?? emptyResult(questionId, aiProduct)
  );
}

export function parseCitationTestForm(
  report: AuditReport,
  formData: FormData
): CitationTest {
  const existing = getCitationTest(report);
  const now = new Date().toISOString();
  const results: CitationResult[] = [];

  for (const question of existing.questions) {
    for (const product of AI_PRODUCTS) {
      const existingResult = getResult(existing, question.id, product);
      const prefix = `${question.id}__${product}`;
      const result: CitationResult = {
        id: resultId(question.id, product),
        questionId: question.id,
        aiProduct: product,
        tested: readBool(formData, `${prefix}__tested`),
        mentionsBrand: readBool(formData, `${prefix}__mentionsBrand`),
        citesOfficialSite: readBool(formData, `${prefix}__citesOfficialSite`),
        citesOfficialSource: readBool(
          formData,
          `${prefix}__citesOfficialSource`
        ),
        citesThirdParty: readBool(formData, `${prefix}__citesThirdParty`),
        answerCorrect: readBool(formData, `${prefix}__answerCorrect`),
        evidence: readString(formData, `${prefix}__evidence`),
        errorNote: readString(formData, `${prefix}__errorNote`),
        testedAt:
          readBool(formData, `${prefix}__tested`) &&
          (existingResult.tested ||
            readString(formData, `${prefix}__evidence`) ||
            readString(formData, `${prefix}__errorNote`))
            ? existingResult.testedAt ?? now
            : readBool(formData, `${prefix}__tested`)
              ? now
              : undefined
      };

      if (
        result.tested ||
        result.evidence ||
        result.errorNote ||
        result.mentionsBrand ||
        result.citesOfficialSite ||
        result.citesOfficialSource ||
        result.citesThirdParty ||
        result.answerCorrect
      ) {
        results.push(result);
      }
    }
  }

  return {
    createdAt: existing.createdAt,
    updatedAt: now,
    questions: existing.questions,
    results
  };
}

export function metricLabel(value: number) {
  if (value === 0) return "0%";
  return `${Math.round(value * 100)}%`;
}

function mergeQuestions(
  existingQuestions: CitationQuestion[] | undefined,
  input: AuditInput
) {
  const defaults = buildCitationQuestions(input);
  if (!existingQuestions?.length) return defaults;

  const existingById = new Map(
    existingQuestions.map((question) => [question.id, question])
  );

  return defaults.map((question) => existingById.get(question.id) ?? question);
}

function emptyResult(
  questionId: string,
  aiProduct: AiProduct
): CitationResult {
  return {
    id: resultId(questionId, aiProduct),
    questionId,
    aiProduct,
    tested: false,
    mentionsBrand: false,
    citesOfficialSite: false,
    citesOfficialSource: false,
    citesThirdParty: false,
    answerCorrect: false,
    evidence: "",
    errorNote: ""
  };
}

function resultId(questionId: string, aiProduct: AiProduct) {
  return `${questionId}__${aiProduct}`;
}

function rate(count: number, total: number) {
  if (!total) return 0;
  return Number((count / total).toFixed(4));
}

function readBool(formData: FormData, key: string) {
  return formData.get(key) === "on";
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export type {
  AiProduct,
  CitationMetrics,
  CitationQuestion,
  CitationResult,
  CitationTest
} from "./types";
