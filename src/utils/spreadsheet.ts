import * as XLSX from 'xlsx';
import type {
  Alternative,
  Criterion,
  CriterionType,
  DatasetState,
  McdmCalculation,
} from '../types/mcdm';

function detectCriterionType(header: string, hintRowValue?: string): CriterionType {
  const hint = (hintRowValue ?? '').toLowerCase().trim();
  if (hint === 'cost' || hint === 'min' || hint === 'biaya') return 'cost';
  if (hint === 'benefit' || hint === 'max' || hint === 'maks') return 'benefit';

  const lower = header.toLowerCase();
  if (
    lower.includes('cost') ||
    lower.includes('biaya') ||
    lower.includes('harga') ||
    lower.includes('price') ||
    lower.includes('latensi') ||
    lower.includes('latency') ||
    lower.includes('jarak') ||
    lower.includes('waktu') ||
    lower.includes('(min)')
  ) {
    return 'cost';
  }
  return 'benefit';
}

export async function parseSpreadsheetFile(file: File): Promise<DatasetState> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('File tidak memiliki sheet yang dapat dibaca.');
  }
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<(string | number | null | undefined)[]>(
    sheet,
    { header: 1, blankrows: false }
  );

  if (rows.length < 3) {
    throw new Error(
      'File harus memiliki minimal 1 baris header kriteria dan 2 baris alternatif.'
    );
  }

  const headerRow = rows[0].map((cell) => String(cell ?? '').trim());
  const critCount = headerRow.length - 1;
  if (critCount < 1) {
    throw new Error(
      'Format tidak valid: kolom pertama untuk nama alternatif dan kolom berikutnya untuk kriteria.'
    );
  }

  // Optional second row specifying Benefit/Cost types
  const secondRow = rows[1].map((cell) => String(cell ?? '').trim());
  const firstCellLower = secondRow[0]?.toLowerCase() ?? '';
  const secondRowLooksLikeTypes =
    firstCellLower === 'type' ||
    firstCellLower === 'tipe' ||
    secondRow
      .slice(1, critCount + 1)
      .every((v) => ['benefit', 'cost', 'max', 'min', 'maks'].includes(v.toLowerCase()));

  const dataStartIndex = secondRowLooksLikeTypes ? 2 : 1;
  const dataRows = rows.slice(dataStartIndex).filter((r) =>
    r.some((cell) => String(cell ?? '').trim() !== '')
  );

  if (dataRows.length < 2) {
    throw new Error('Diperlukan minimal 2 baris data alternatif.');
  }

  const criteria: Criterion[] = Array.from({ length: critCount }, (_, j) => {
    const rawHeader = headerRow[j + 1] || `C${j + 1}: Kriteria ${j + 1}`;
    const typeHint = secondRowLooksLikeTypes ? secondRow[j + 1] : undefined;
    return {
      id: `c${j + 1}_${Date.now()}`,
      name: rawHeader,
      type: detectCriterionType(rawHeader, typeHint),
    };
  });

  const alternatives: Alternative[] = dataRows.map((row, i) => {
    const rawName = String(row[0] ?? '').trim() || `A${i + 1}: Alternatif ${i + 1}`;
    const values: Record<string, string> = {};
    criteria.forEach((crit, j) => {
      const cell = row[j + 1];
      if (cell === null || cell === undefined || String(cell).trim() === '') {
        values[crit.id] = '';
      } else {
        const normalized = String(cell).replace(',', '.').trim();
        values[crit.id] = normalized;
      }
    });
    return {
      id: `a${i + 1}_${Date.now()}`,
      name: rawName,
      values,
    };
  });

  const baseName = file.name.replace(/\.(csv|xlsx|xls)$/i, '').trim();

  return {
    name: baseName || 'Dataset Impor',
    criteria,
    alternatives,
  };
}

export function exportResultsToExcel(
  dataset: DatasetState,
  calc: McdmCalculation
): void {
  if (!calc.isValid || !calc.entropy || !calc.topsis) {
    return;
  }

  const wb = XLSX.utils.book_new();
  const { entropy, topsis } = calc;

  // Sheet 1: Ranking Akhir
  const rankingData = [
    ['Peringkat', 'Alternatif', 'Jarak Positif (D+)', 'Jarak Negatif (D-)', 'Nilai Preferensi (Vi)'],
    ...topsis.rankings.map((r) => [
      r.rank,
      r.name,
      Number(r.dPositive.toFixed(6)),
      Number(r.dNegative.toFixed(6)),
      Number(r.preference.toFixed(6)),
    ]),
  ];
  const wsRanking = XLSX.utils.aoa_to_sheet(rankingData);
  XLSX.utils.book_append_sheet(wb, wsRanking, 'Peringkat Akhir');

  // Sheet 2: Input Matriks (Xij)
  const inputData = [
    ['Alternatif / Kriteria', ...dataset.criteria.map((c) => c.name)],
    ['Tipe', ...dataset.criteria.map((c) => (c.type === 'benefit' ? 'Benefit' : 'Cost'))],
    ...dataset.alternatives.map((alt, i) => [
      alt.name,
      ...dataset.criteria.map((_, j) => entropy.rawMatrix[i][j]),
    ]),
  ];
  const wsInput = XLSX.utils.aoa_to_sheet(inputData);
  XLSX.utils.book_append_sheet(wb, wsInput, 'Matriks Awal');

  // Sheet 3: Entropy (Ej, Dj, Wj)
  const entropySummary = [
    ['Parameter', ...dataset.criteria.map((c) => c.name)],
    ['Entropy (Ej)', ...entropy.entropy.map((v) => Number(v.toFixed(6)))],
    ['Dispersi (Dj = 1 - Ej)', ...entropy.dispersion.map((v) => Number(v.toFixed(6)))],
    ['Bobot Akhir (Wj)', ...entropy.weights.map((v) => Number(v.toFixed(6)))],
    [],
    ['Matriks Proporsi (Pij)', ...dataset.criteria.map((c) => c.name)],
    ...dataset.alternatives.map((alt, i) => [
      alt.name,
      ...entropy.proportions[i].map((v) => Number(v.toFixed(6))),
    ]),
    [],
    ['Matriks Logaritma (Pij * ln Pij)', ...dataset.criteria.map((c) => c.name)],
    ...dataset.alternatives.map((alt, i) => [
      alt.name,
      ...entropy.pLnP[i].map((v) => Number(v.toFixed(6))),
    ]),
  ];
  const wsEntropy = XLSX.utils.aoa_to_sheet(entropySummary);
  XLSX.utils.book_append_sheet(wb, wsEntropy, 'Entropy');

  // Sheet 4: TOPSIS (Rij, Yij, A+, A-)
  const topsisData = [
    ['Solusi Ideal', ...dataset.criteria.map((c) => c.name)],
    ['Ideal Positif (A+)', ...topsis.idealPositive.map((v) => Number(v.toFixed(6)))],
    ['Ideal Negatif (A-)', ...topsis.idealNegative.map((v) => Number(v.toFixed(6)))],
    [],
    ['Normalisasi Vektor (Rij)', ...dataset.criteria.map((c) => c.name)],
    ...dataset.alternatives.map((alt, i) => [
      alt.name,
      ...topsis.normalizedMatrix[i].map((v) => Number(v.toFixed(6))),
    ]),
    [],
    ['Matriks Terbobot (Yij)', ...dataset.criteria.map((c) => c.name)],
    ...dataset.alternatives.map((alt, i) => [
      alt.name,
      ...topsis.weightedMatrix[i].map((v) => Number(v.toFixed(6))),
    ]),
  ];
  const wsTopsis = XLSX.utils.aoa_to_sheet(topsisData);
  XLSX.utils.book_append_sheet(wb, wsTopsis, 'TOPSIS');

  const safeFileName = (dataset.name || 'entropy-topsis')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_|_$/g, '');

  XLSX.writeFile(wb, `${safeFileName}_entropy_topsis.xlsx`);
}
