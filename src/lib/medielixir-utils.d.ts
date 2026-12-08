export interface CsvHeader<T extends string = string> {
  key: T;
  label: string;
}

export function toCsv<T extends string>(
  rows: ReadonlyArray<Record<T, string | number | boolean | null | undefined>>,
  headers: ReadonlyArray<CsvHeader<T>>,
): string;

export function downloadCsv<T extends string>(
  filename: string,
  rows: ReadonlyArray<Record<T, string | number | boolean | null | undefined>>,
  headers: ReadonlyArray<CsvHeader<T>>,
): void;
