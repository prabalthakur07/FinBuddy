import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { importPaymentExpenses } from "../services/api";
import { Alert, CategoryIcon, Page, PageHeader, SuccessTick } from "../components/ui";
import { useToast } from "../components/Toast";
import { formatDate, formatINR } from "../lib/format";
import { parseCsv, parseStatement, SAMPLE_CSV } from "../lib/statement";
import { downloadCsv } from "../lib/csv";

const PROVIDERS = [
  { value: "google-pay", name: "Google Pay", color: "#1a73e8", hint: "Google Pay app → Profile → Settings → Statements / Download transactions." },
  { value: "phonepe", name: "PhonePe", color: "#5f259f", hint: "PhonePe app → History → Download statement, then export or convert it to CSV." },
  { value: "paytm", name: "Paytm", color: "#00baf2", hint: "Paytm app → Balance & History → Download statement (choose CSV/Excel)." },
  { value: "bank", name: "Bank", color: "#047857", hint: "Net banking → Account statement → Download as CSV or Excel, saved as CSV." },
  { value: "other", name: "Other", color: "#64748b", hint: "Any CSV with Date, Amount/Debit and Description columns." },
];

function Payments() {
  const toast = useToast();
  const inputRef = useRef(null);
  const [provider, setProvider] = useState("google-pay");
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({ skippedRows: 0, creditRows: 0 });
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const resetFile = () => {
    setRows([]);
    setFileName("");
    setResult(null);
    // Clear the input so choosing the same file again still triggers a change.
    if (inputRef.current) inputRef.current.value = "";
  };

  const readFile = async (file) => {
    resetFile();
    setError("");
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) {
      setError("Choose a CSV file. If your app gives Excel or PDF, open it and save/export as CSV first.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose a CSV smaller than 5 MB, for example one month at a time.");
      return;
    }
    try {
      const parsed = parseStatement(await file.text(), provider);
      setRows(parsed.expenses);
      setSummary({ skippedRows: parsed.skippedRows, creditRows: parsed.creditRows });
      setFileName(file.name);
    } catch (parseError) {
      setError(parseError.message);
    }
  };

  const handleImport = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await importPaymentExpenses(rows);
      setResult(response);
      setRows([]);
      setFileName("");
      if (inputRef.current) inputRef.current.value = "";
      toast(`${response.importedCount} expenses imported`);
    } catch (importError) {
      setError(importError.message);
    } finally {
      setLoading(false);
    }
  };

  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const active = PROVIDERS.find((item) => item.value === provider);

  return (
    <Page>
      <PageHeader
        eyebrow="Bring your history in"
        title="Import a statement"
        subtitle="Upload a CSV from your UPI app or bank. Outgoing payments become expenses; money received is left out."
        actions={<Link to="/pay" className="btn-accent">₹ Pay a contact</Link>}
      />

      <section className="card p-5 sm:p-7 animate-rise">
        <h2 className="field-label">1. Where is the statement from?</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {PROVIDERS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={provider === item.value}
              onClick={() => { setProvider(item.value); resetFile(); setError(""); }}
              className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-sm font-semibold transition duration-200 ease-out hover:-translate-y-0.5 ${provider === item.value ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2"}`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl text-base font-extrabold text-white" style={{ background: item.color }}>{item.name[0]}</span>
              {item.name}
            </button>
          ))}
        </div>
        <p key={provider} className="mt-3 animate-fade rounded-2xl bg-surface-2/60 px-4 py-3 text-sm text-muted">💡 {active?.hint}</p>

        <h2 className="field-label mt-6">2. Add the CSV file</h2>
        <label
          htmlFor="payment-csv"
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => { event.preventDefault(); setDragging(false); readFile(event.dataTransfer.files?.[0]); }}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition duration-200 ${dragging ? "scale-[1.01] border-brand bg-brand-soft" : "border-line hover:border-brand/60 hover:bg-surface-2/50"}`}
        >
          <span className={`text-4xl transition-transform duration-300 ${dragging ? "-translate-y-1 scale-110" : ""}`} aria-hidden="true">📄</span>
          <span className="font-semibold">{fileName || "Drop your CSV here or tap to choose"}</span>
          <span className="text-xs text-muted">Read in your browser. Only the expense rows you confirm are saved.</span>
          <input ref={inputRef} id="payment-csv" type="file" accept=".csv,text/csv" onChange={(event) => readFile(event.target.files?.[0])} className="sr-only" />
        </label>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>Needs Date + Amount/Debit + Description columns. Optional: Category, Type (Dr/Cr), UTR.</span>
          <button type="button" onClick={() => downloadCsv("finbuddy-sample-statement.csv", parseCsv(SAMPLE_CSV))} className="font-semibold text-brand hover:underline">Download a sample CSV</button>
        </div>

        <div className="mt-5"><Alert>{error}</Alert></div>

        {rows.length > 0 ? (
          <div className="mt-6 animate-rise">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">3. Check and import</h3>
                <p className="text-sm text-muted">
                  {rows.length} expenses · <span className="tnum">{formatINR(total)}</span>
                  {summary.creditRows ? ` · ${summary.creditRows} incoming left out` : ""}
                  {summary.skippedRows ? ` · ${summary.skippedRows} blank/failed rows skipped` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={resetFile} className="btn-ghost">Cancel</button>
                <button type="button" onClick={handleImport} disabled={loading} className="btn-primary">{loading ? "Importing…" : `Import ${rows.length} expenses`}</button>
              </div>
            </div>
            <ul className="stagger divide-y divide-line overflow-hidden rounded-2xl border border-line">
              {rows.slice(0, 8).map((row, index) => (
                <li key={`${row.date}-${row.title}-${index}`} style={{ "--i": index }} className="flex items-center gap-3 px-3 py-3">
                  <CategoryIcon category={row.category} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{row.title}</p>
                    <p className="text-xs text-muted">{formatDate(row.date)} · {row.category}{row.paymentReference ? ` · UTR ${row.paymentReference}` : ""}</p>
                  </div>
                  <span className="tnum text-sm font-bold">−{formatINR(row.amount)}</span>
                </li>
              ))}
            </ul>
            {rows.length > 8 ? <p className="mt-2 text-xs text-muted">Showing 8 of {rows.length}. All of them will be imported; duplicates already in FinBuddy are skipped.</p> : null}
          </div>
        ) : null}

        {result ? (
          <div className="mt-6 rounded-3xl bg-brand-soft/60 p-6 text-center">
            <SuccessTick />
            <p className="mt-5 text-xl font-bold">{result.importedCount} expenses imported</p>
            {result.skippedCount ? <p className="text-sm text-muted">{result.skippedCount === 1 ? "1 was already in FinBuddy, so it was skipped." : `${result.skippedCount} were already in FinBuddy, so they were skipped.`}</p> : null}
            <div className="mt-5 flex justify-center gap-2">
              <Link to="/expense" className="btn-primary">View expenses</Link>
              <button type="button" onClick={() => setResult(null)} className="btn-ghost">Import another</button>
            </div>
          </div>
        ) : null}
      </section>

      <p className="mt-5 rounded-2xl border border-line bg-surface p-4 text-xs leading-relaxed text-muted animate-rise" style={{ animationDelay: "100ms" }}>
        🔒 FinBuddy never asks for your UPI PIN, app password or bank login, and doesn’t connect to your accounts. You download the statement yourself; the file is read on your device and only the rows you import are stored in your FinBuddy account.
      </p>
    </Page>
  );
}

export default Payments;
