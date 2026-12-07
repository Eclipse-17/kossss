export type CriterionType = 'benefit' | 'cost';

export type PageId =
  | 'dashboard'
  | 'input'
  | 'entropy'
  | 'topsis'
  | 'results'
  | 'guide';

export interface Criterion {
  id: string;
  name: string;
  type: CriterionType;
}

export interface Alternative {
  id: string;
  name: string;
  values: Record<string, string>;
}

export interface DatasetState {
  name: string;
  criteria: Criterion[];
  alternatives: Alternative[];
}

export interface EntropyResult {
  m: number;
  n: number;
  k: number;
  rawMatrix: number[][];
  colSums: number[];
  proportions: number[][];
  pLnP: number[][];
  entropy: number[];
  dispersion: number[];
  weights: number[];
  weightSum: number;
  dominantCriterionIndex: number;
  isUniformFallback: boolean;
}

export interface RankedAlternative {
  index: number;
  id: string;
  name: string;
  dPositive: number;
  dNegative: number;
  preference: number;
  rank: number;
}

export interface TopsisResult {
  euclideanNorms: number[];
  normalizedMatrix: number[][];
  weightedMatrix: number[][];
  idealPositive: number[];
  idealNegative: number[];
  distancesPositive: number[];
  distancesNegative: number[];
  preferences: number[];
  rankings: RankedAlternative[];
}

export interface McdmCalculation {
  isValid: boolean;
  invalidCells: Set<string>;
  validationMessage: string | null;
  entropy: EntropyResult | null;
  topsis: TopsisResult | null;
}
