export function toCsv(rows, headers) {
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [headers.map((header) => escape(header.label)).join(","), ...rows.map((row) => headers.map((header) => escape(row[header.key])).join(","))].join("\n");
}

export function downloadCsv(filename, rows, headers) {
  const blob = new Blob(["\uFEFF", toCsv(rows, headers)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}