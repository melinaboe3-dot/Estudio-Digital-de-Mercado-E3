export interface ScoreDetail {
  score: number;
  reason: string;
  subCriteria: {
    name: string;
    score: number;
    observation: string;
  }[];
}

export interface CompetitorData {
  name: string;
  url: string;
  isClient: boolean; // True if this is the client's business
  totalScore: number;
  ads: {
    google: boolean;
    meta: boolean;
  };
  website: ScoreDetail;
  gmb: ScoreDetail;
  social: ScoreDetail;
}

export interface MarketDemand {
  clientServices: string[];
  competitorTrends: string[];
  marketGap: string;
  demandLevel: 'Alta' | 'Media' | 'Baja';
  demandInsight: string;
}

export interface AnalysisResult {
  competitors: CompetitorData[];
  summary: {
    strongestCompetitors: string;
    strengthsWeaknesses: string;
    opportunities: string;
  };
  topKeywords: string[];
  valueProps: {
    gmb: string[];
    website: string[];
    social: string[];
  };
  marketDemand: MarketDemand;
}

export interface ServiceStructure {
  primary: string[];
  secondary: string[];
  tertiary: string[];
}

export interface AnalysisFormData {
  businessName: string;
  websiteUrl: string;
  scope: 'local' | 'nacional' | 'internacional';
  keywords: string[];
  services: ServiceStructure; // Structured services instead of single string
  knownCompetitors: string[];
  logo?: string | null; // Base64 string for the logo
  brandColors?: string[]; // Array of hex strings (up to 3)
}