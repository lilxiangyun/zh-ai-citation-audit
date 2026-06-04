export type AiProduct = "Kimi" | "腾讯元宝" | "通义";

export type CitationIntent =
  | "brand_recall"
  | "official_site"
  | "authority"
  | "pricing"
  | "docs"
  | "comparison"
  | "trust"
  | "use_case";

export type CitationQuestion = {
  id: string;
  intent: CitationIntent;
  text: string;
};

export type CitationResult = {
  id: string;
  questionId: string;
  aiProduct: AiProduct;
  tested: boolean;
  mentionsBrand: boolean;
  citesOfficialSite: boolean;
  citesOfficialSource: boolean;
  citesThirdParty: boolean;
  answerCorrect: boolean;
  evidence: string;
  errorNote: string;
  testedAt?: string;
};

export type CitationTest = {
  createdAt: string;
  updatedAt: string;
  questions: CitationQuestion[];
  results: CitationResult[];
};

export type CitationMetrics = {
  totalPlanned: number;
  totalTested: number;
  brandRecallRate: number;
  officialSiteCitationRate: number;
  officialSourceRate: number;
  answerAccuracyRate: number;
};
