export type LangAgg = {
  language: string;
  count: number;
  avgAccuracy: number;
  avgFluency: number;
  avgCultural: number;
  avgOverall: number;
};

export type TaskAgg = {
  taskType: string;
  count: number;
  avgAccuracy: number;
  avgFluency: number;
  avgCultural: number;
  avgOverall: number;
};

export type Highlights = {
  bestLanguage: LangAgg | null;
  worstLanguage: LangAgg | null;
  bestTask: TaskAgg | null;
  worstTask: TaskAgg | null;
};

export type AnalyticsResponse = {
  total: number;
  byLanguage: LangAgg[];
  byTask: TaskAgg[];
  highlights: Highlights;
};
