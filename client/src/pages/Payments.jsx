import { useState } from "react";
import { importPaymentExpenses } from "../services/api";

const providers = [
  { value: "google-pay", name: "Google Pay", href: "https://pay.google.com/intl/en_in/about/" },
  { value: "phonepe", name: "PhonePe", href: "https://www.phonepe.com/" },
  { value: "paytm", name: "Paytm", href: "https://paytm.com/" },
  { value: "bank", name: "Bank statement", href: null },
  { value: "other", name: "Other", href: null },
];

const normalizeHeader = (value) => value
  .replace(/^\uFEFF/, "")
  .trim()
  .toLowerCase()
  .replace(/[\s_-]+/g, "");

const parseCsv = (text) => {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"' && quoted && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += character;
    }
  }

  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
};

const parsePaymentDate = (value) => {
  const text = value.trim();
  const indianDate = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (indianDate) {
    const [, dayText, monthText, yearText] = indianDate;
    const day = Number(dayText);
    const month = Number(monthText);
    const year = Number(yearText);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCDate() !== day || date.getUTCMonth() !== month - 1) return "";
    return `${yearText}-${monthText.padStart(2, "0")}-${dayText.padStart(2, "0")}`;
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const findColumn = (headers, names) =>
  headers.findIndex((header) => names.includes(header));

const parseStatement = (text, source) => {
  const [headerRow, ...dataRows] = parseCsv(text);
  if (!headerRow || dataRows.length === 0) {
    throw new Error("The selected CSV has no transaction rows.");
  }

  const headers = headerRow.map(normalizeHeader);
  const dateIndex = findColumn(headers, ["date", "transactiondate", "txndate", "valuedate"]);
  const debitIndex = findColumn(headers, [
    "debit", "debitamount", "debitinr", "withdrawal", "withdrawals",
    "withdrawalamount", "outflow", "paid", "paidamount",
  ]);
  const amountIndex = debitIndex >= 0
    ? debitIndex
    : findColumn(headers, ["amount", "amountinr", "amountrs", "transactionamount", "total"]);
  const titleIndex = findColumn(headers, ["description", "transactiondescription", "merchant", "details", "narration", "payee", "name", "remarks"]);
  const categoryIndex = findColumn(headers, ["category", "transactioncategory"]);
  const referenceIndex = findColumn(headers, ["transactionid", "txnid", "reference", "referenceno", "utr", "upirefno", "rrn"]);

  if (dateIndex < 0 || amountIndex < 0) {
    throw new Error("CSV needs a date column and an amount/debit column. Supported headers include Date, Amount, Debit, Description, Category, and UTR.");
  }

  const expenses = [];
  let skippedRows = 0;
  for (const cells of dataRows) {
    const rawAmount = (cells[amountIndex] || "").replace(/[₹,\s]/g, "");
    if (!rawAmount || (debitIndex >= 0 && Number(rawAmount) === 0)) {
      skippedRows += 1;
      continue;
    }
    const amount = Math.abs(Number(rawAmount));
    const date = parsePaymentDate(cells[dateIndex] || "");
    const title = titleIndex >= 0 ? (cells[titleIndex] || "").trim() : "";
    if (!Number.isFinite(amount) || amount <= 0 || !date || !title) {
      skippedRows += 1;
      continue;
    }

    expenses.push({
      title: title.slice(0, 120),
      amount,
      category: (categoryIndex >= 0 ? cells[categoryIndex] : "")?.trim() || "Other",
      date,
      description: "",
      paymentReference: referenceIndex >= 0 ? (cells[referenceIndex] || "").trim().slice(0, 100) : "",
      source,
    });
  }

  if (expenses.length === 0) {
    throw new Error("No usable expense rows found. Check the date, amount/debit, and description values.");
  }
  if (expenses.length > 500) {
    throw new Error("Import up to 500 expense rows at a time.");
  }
  return { expenses, skippedRows };
};

function Payments() {
  const [provider, setProvider] = useState("google-pay");
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState([]);
  const [skippedRows, setSkippedRows] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    setRows([]);
    setMessage("");
    setError("");
    setFileName("");
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Choose a CSV statement file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose a CSV statement smaller than 5 MB.");
      return;
    }

    try {
      const parsed = parseStatement(await file.text(), provider);
      setRows(parsed.expenses);
      setSkippedRows(parsed.skippedRows);
      setFileName(file.name);
    } catch (parseError) {
      setError(parseError.message);
    }
  };

  const handleImport = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const result = await importPaymentExpenses(rows);
      setMessage(`${result.importedCount} expense records imported${result.skippedCount ? `; ${result.skippedCount} duplicates skipped` : ""}.`);
      setRows([]);
      setFileName("");
    } catch (importError) {
      setError(importError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-9">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-green-400">One clear money picture</p>
          <h1 className="text-4xl font-bold">Payment records</h1>
          <p className="mt-2 max-w-2xl text-gray-400">Import a CSV statement from your payment app or bank and turn outgoing transactions into searchable expense records.</p>
        </div>

        <section className="mb-8 rounded-3xl border border-gray-800 bg-gray-900 p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">Import a transaction statement</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-gray-400">
              FinBuddy never asks for your payment-app password, UPI PIN, or bank credentials. Download/export a CSV from your provider yourself, then upload it here. The file is parsed in your browser; outgoing rows are saved only to your FinBuddy account.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-[220px_minmax(0,1fr)]">
            <div>
              <label htmlFor="payment-provider" className="mb-2 block text-sm text-gray-300">Statement provider</label>
              <select id="payment-provider" value={provider} onChange={(event) => { setProvider(event.target.value); setRows([]); setFileName(""); setError(""); }} className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none transition focus:border-green-400">
                {providers.map((item) => <option key={item.value} value={item.value}>{item.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="payment-csv" className="mb-2 block text-sm text-gray-300">CSV transaction file</label>
              <input id="payment-csv" type="file" accept=".csv,text/csv" onChange={handleFile} className="block w-full cursor-pointer rounded-xl border border-gray-700 bg-gray-800 text-sm text-gray-300 file:mr-4 file:border-0 file:bg-green-400 file:px-4 file:py-3 file:font-semibold file:text-gray-950 hover:file:bg-green-300" />
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-gray-500">
            Expected headers include Date, Amount or Debit, and Description or Merchant. Optional headers: Category and UTR/Reference. Amount values are treated as expenses; review the preview before importing.
          </p>

          {error ? <p role="alert" className="mt-5 rounded-xl border border-red-900 bg-red-950/30 p-3 text-sm text-red-300">{error}</p> : null}
          {message ? <p role="status" className="mt-5 rounded-xl border border-green-900 bg-green-950/30 p-3 text-sm text-green-300">{message}</p> : null}

          {rows.length > 0 ? (
            <div className="mt-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{fileName}: {rows.length} expense rows ready</h3>
                  {skippedRows > 0 ? <p className="mt-1 text-xs text-gray-500">{skippedRows} blank or invalid rows were skipped.</p> : null}
                </div>
                <button type="button" onClick={handleImport} disabled={loading} className="rounded-xl bg-green-400 px-5 py-3 font-semibold text-gray-950 transition hover:bg-green-300 disabled:opacity-50">{loading ? "Importing…" : `Import ${rows.length} expenses`}</button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-gray-800">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-gray-800/80 text-gray-300"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Description</th><th className="px-4 py-3">Category</th><th className="px-4 py-3 text-right">Amount</th></tr></thead>
                  <tbody className="divide-y divide-gray-800">
                    {rows.slice(0, 8).map((row, index) => (
                      <tr key={`${row.date}-${row.title}-${index}`}><td className="px-4 py-3 text-gray-400">{new Date(`${row.date}T00:00:00`).toLocaleDateString("en-IN")}</td><td className="px-4 py-3">{row.title}</td><td className="px-4 py-3 text-gray-400">{row.category}</td><td className="px-4 py-3 text-right text-green-300">₹{row.amount.toLocaleString("en-IN")}</td></tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > 8 ? <p className="border-t border-gray-800 px-4 py-3 text-xs text-gray-500">Showing 8 of {rows.length} rows. All valid rows will be imported.</p> : null}
              </div>
            </div>
          ) : null}
        </section>

        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-semibold">Open your payment provider</h2>
            <p className="mt-1 text-sm text-gray-400">Use each provider’s official site/app to review activity and download statements where available.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {providers.filter((item) => item.href).map((item) => (
              <a key={item.value} href={item.href} target="_blank" rel="noopener noreferrer" className="motion-card rounded-2xl border border-gray-800 bg-gray-900 p-5">
                <p className="text-lg font-semibold text-green-300">{item.name}</p>
                <p className="mt-2 text-sm text-gray-400">Open the official provider site ↗</p>
              </a>
            ))}
            <a href="https://www.indiapost.gov.in/" target="_blank" rel="noopener noreferrer" className="motion-card rounded-2xl border border-gray-800 bg-gray-900 p-5">
              <p className="text-lg font-semibold text-green-300">India Post</p>
              <p className="mt-2 text-sm text-gray-400">Explore postal savings services ↗</p>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Payments;
