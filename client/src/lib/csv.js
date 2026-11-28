// CSV export that is safe to open in Excel/Sheets: every field is quoted, and
// cells starting with = + - @ (or tab/CR) get a leading apostrophe so they
// are shown as text instead of being run as formulas (CSV injection).
const FORMULA_START = /^[=+\-@\t\r＝＋－＠]/;

const cell = (value) => {
  let text = value === null || value === undefined ? "" : String(value);
  if (typeof value !== "number" && FORMULA_START.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export const toCsv = (rows) => rows.map((row) => row.map(cell).join(",")).join("\r\n");

export const downloadCsv = (filename, rows) => {
  // BOM so Excel reads ₹ and Indian-language text as UTF-8.
  const blob = new Blob([`\uFEFF${toCsv(rows)}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
