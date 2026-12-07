import type {
  DatasetState,
  EntropyResult,
  McdmCalculation,
  RankedAlternative,
  TopsisResult,
} from '../types/mcdm';

export const DEFAULT_DATASET: DatasetState = {
  name: 'Evaluasi Infrastruktur Server Cloud',
  criteria: [
    { id: 'c1', name: 'C1: Throughput (Gbps)', type: 'benefit' },
    { id: 'c2', name: 'C2: Latensi (ms)', type: 'cost' },
    { id: 'c3', name: 'C3: Uptime (%)', type: 'benefit' },
    { id: 'c4', name: 'C4: Biaya/Bln ($)', type: 'cost' },
  ],
  alternatives: [
    {
      id: 'a1',
      name: 'A1: Node Alpha',
      values: { c1: '12.5', c2: '18', c3: '99.90', c4: '420' },
    },
    {
      id: 'a2',
      name: 'A2: Node Beta',
      values: { c1: '18.0', c2: '32', c3: '99.95', c4: '580' },
    },
    {
      id: 'a3',
      name: 'A3: Node Gamma',
      values: { c1: '16.4', c2: '12', c3: '99.99', c4: '460' },
    },
    {
      id: 'a4',
      name: 'A4: Node Delta',
      values: { c1: '10.2', c2: '25', c3: '99.50', c4: '350' },
    },
  ],
};

export function createSampleDataset(): DatasetState {
  return {
    name: DEFAULT_DATASET.name,
    criteria: DEFAULT_DATASET.criteria.map((c) => ({ ...c })),
    alternatives: DEFAULT_DATASET.alternatives.map((a) => ({
      ...a,
      values: { ...a.values },
    })),
  };
}

export function createEmptyDataset(): DatasetState {
  return {
    name: 'Dataset Baru',
    criteria: [
      { id: 'c1', name: 'C1: Kriteria 1', type: 'benefit' },
      { id: 'c2', name: 'C2: Kriteria 2', type: 'cost' },
      { id: 'c3', name: 'C3: Kriteria 3', type: 'benefit' },
    ],
    alternatives: [
      { id: 'a1', name: 'A1: Alternatif 1', values: { c1: '', c2: '', c3: '' } },
      { id: 'a2', name: 'A2: Alternatif 2', values: { c1: '', c2: '', c3: '' } },
      { id: 'a3', name: 'A3: Alternatif 3', values: { c1: '', c2: '', c3: '' } },
    ],
  };
}

export function formatNum(value: number, decimals = 4): string {
  if (!Number.isFinite(value)) return '0.0000';
  const fixed = value.toFixed(decimals);
  // Avoid displaying "-0.0000"
  return Number(fixed) === 0 ? (0).toFixed(decimals) : fixed;
}

export function shortCriterionHeader(name: string, index: number): string {
  const trimmed = name.trim();
  if (!trimmed) return `C${index + 1}`;
  return trimmed.replace(/\s*\([^)]*\)\s*$/, '').trim() || `C${index + 1}`;
}

export function extractCode(name: string, prefix: string, index: number): string {
  const match = name.trim().match(/^([A-Za-z]+\d+)\s*:/);
  return match ? match[1] : `${prefix}${index + 1}`;
}

export function stripCodePrefix(name: string): string {
  return name.trim().replace(/^[A-Za-z]+\d+\s*:\s*/, '');
}

export function toSubscript(num: number): string {
  const map: Record<string, string> = {
    '0': '₀',
    '1': '₁',
    '2': '₂',
    '3': '₃',
    '4': '₄',
    '5': '₅',
    '6': '₆',
    '7': '₇',
    '8': '₈',
    '9': '₉',
  };
  return String(num)
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
}

export function shortDatasetBadge(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'Tanpa Nama';
  if (trimmed === 'Evaluasi Infrastruktur Server Cloud') {
    return 'Evaluasi Server Cloud';
  }
  return trimmed.length > 28 ? `${trimmed.slice(0, 26).trim()}…` : trimmed;
}

export function calculateEntropyTopsis(dataset: DatasetState): McdmCalculation {
  const m = dataset.alternatives.length;
  const n = dataset.criteria.length;
  const invalidCells = new Set<string>();

  if (m < 2 || n < 1) {
    return {
      isValid: false,
      invalidCells,
      validationMessage:
        'Diperlukan minimal 2 alternatif dan 1 kriteria untuk menjalankan perhitungan Entropy-TOPSIS.',
      entropy: null,
      topsis: null,
    };
  }

  const rawMatrix: number[][] = [];
  for (let i = 0; i < m; i++) {
    const alt = dataset.alternatives[i];
    const row: number[] = [];
    for (let j = 0; j < n; j++) {
      const crit = dataset.criteria[j];
      const rawStr = (alt.values[crit.id] ?? '').trim();
      const val = rawStr === '' ? NaN : Number(rawStr);
      if (!Number.isFinite(val) || val <= 0) {
        invalidCells.add(`${alt.id}:${crit.id}`);
        row.push(NaN);
      } else {
        row.push(val);
      }
    }
    rawMatrix.push(row);
  }

  if (invalidCells.size > 0) {
    return {
      isValid: false,
      invalidCells,
      validationMessage:
        'Semua nilai matriks harus berupa angka positif (> 0) agar logaritma Entropy terdefinisi.',
      entropy: null,
      topsis: null,
    };
  }

  // --- ENTROPY PHASE ---
  const k = 1 / Math.log(m);
  const colSums: number[] = new Array(n).fill(0);
  for (let j = 0; j < n; j++) {
    let sum = 0;
    for (let i = 0; i < m; i++) {
      sum += rawMatrix[i][j];
    }
    colSums[j] = sum;
  }

  const proportions: number[][] = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => rawMatrix[i][j] / colSums[j])
  );

  const pLnP: number[][] = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const p = proportions[i][j];
      return p > 0 ? p * Math.log(p) : 0;
    })
  );

  const entropy: number[] = new Array(n).fill(0);
  const dispersion: number[] = new Array(n).fill(0);
  let dispersionSum = 0;

  for (let j = 0; j < n; j++) {
    let sumPLnP = 0;
    for (let i = 0; i < m; i++) {
      sumPLnP += pLnP[i][j];
    }
    const ej = Math.min(1, Math.max(0, -k * sumPLnP));
    const dj = Math.max(0, 1 - ej);
    entropy[j] = ej;
    dispersion[j] = dj;
    dispersionSum += dj;
  }

  const isUniformFallback = dispersionSum <= 1e-12;
  const weights: number[] = isUniformFallback
    ? new Array(n).fill(1 / n)
    : dispersion.map((dj) => dj / dispersionSum);

  const weightSum = weights.reduce((acc, w) => acc + w, 0);

  let dominantCriterionIndex = 0;
  for (let j = 1; j < n; j++) {
    if (weights[j] > weights[dominantCriterionIndex]) {
      dominantCriterionIndex = j;
    }
  }

  const entropyResult: EntropyResult = {
    m,
    n,
    k,
    rawMatrix,
    colSums,
    proportions,
    pLnP,
    entropy,
    dispersion,
    weights,
    weightSum,
    dominantCriterionIndex,
    isUniformFallback,
  };

  // --- TOPSIS PHASE ---
  const euclideanNorms: number[] = new Array(n).fill(0);
  for (let j = 0; j < n; j++) {
    let sqSum = 0;
    for (let i = 0; i < m; i++) {
      sqSum += rawMatrix[i][j] * rawMatrix[i][j];
    }
    euclideanNorms[j] = Math.sqrt(sqSum);
  }

  const normalizedMatrix: number[][] = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      euclideanNorms[j] > 0 ? rawMatrix[i][j] / euclideanNorms[j] : 0
    )
  );

  const weightedMatrix: number[][] = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => normalizedMatrix[i][j] * weights[j])
  );

  const idealPositive: number[] = new Array(n).fill(0);
  const idealNegative: number[] = new Array(n).fill(0);

  for (let j = 0; j < n; j++) {
    let colMax = -Infinity;
    let colMin = Infinity;
    for (let i = 0; i < m; i++) {
      const y = weightedMatrix[i][j];
      if (y > colMax) colMax = y;
      if (y < colMin) colMin = y;
    }
    if (dataset.criteria[j].type === 'benefit') {
      idealPositive[j] = colMax;
      idealNegative[j] = colMin;
    } else {
      idealPositive[j] = colMin;
      idealNegative[j] = colMax;
    }
  }

  const distancesPositive: number[] = new Array(m).fill(0);
  const distancesNegative: number[] = new Array(m).fill(0);
  const preferences: number[] = new Array(m).fill(0);

  for (let i = 0; i < m; i++) {
    let sumPos = 0;
    let sumNeg = 0;
    for (let j = 0; j < n; j++) {
      const diffPos = weightedMatrix[i][j] - idealPositive[j];
      const diffNeg = weightedMatrix[i][j] - idealNegative[j];
      sumPos += diffPos * diffPos;
      sumNeg += diffNeg * diffNeg;
    }
    const dPos = Math.sqrt(sumPos);
    const dNeg = Math.sqrt(sumNeg);
    distancesPositive[i] = dPos;
    distancesNegative[i] = dNeg;
    const denom = dPos + dNeg;
    preferences[i] = denom > 1e-12 ? dNeg / denom : 0.5;
  }

  const unsorted: RankedAlternative[] = dataset.alternatives.map((alt, i) => ({
    index: i,
    id: alt.id,
    name: alt.name,
    dPositive: distancesPositive[i],
    dNegative: distancesNegative[i],
    preference: preferences[i],
    rank: 1,
  }));

  const rankings = [...unsorted]
    .sort((a, b) => b.preference - a.preference || a.index - b.index)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const topsisResult: TopsisResult = {
    euclideanNorms,
    normalizedMatrix,
    weightedMatrix,
    idealPositive,
    idealNegative,
    distancesPositive,
    distancesNegative,
    preferences,
    rankings,
  };

  return {
    isValid: true,
    invalidCells,
    validationMessage: null,
    entropy: entropyResult,
    topsis: topsisResult,
  };
}
