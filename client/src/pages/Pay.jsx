import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { addExpense, createPayee, deletePayee, getExpenses, getPayees } from "../services/api";
import { Alert, Avatar, EmptyState, ListSkeleton, Page, PageHeader, Sheet, SuccessTick } from "../components/ui";
import TransactionRow from "../components/TransactionRow";
import UpiQr from "../components/UpiQr";
import { useToast } from "../components/Toast";
import { CATEGORIES } from "../lib/categories";
import { formatINR, todayInput } from "../lib/format";
import {
  appLaunchUrl,
  detectPlatform,
  isValidUpiId,
  isValidUtr,
  normalizeUpiId,
  sourceForApp,
  UPI_APPS,
} from "../lib/upi";

const STEPS = ["Amount", "Pay", "Record"];
const UPI_SOURCES = new Set(["upi", "google-pay", "phonepe", "paytm"]);
const emptyDetails = { amount: "", note: "", category: "Transfers", app: "google-pay" };

function Stepper({ step }) {
  return (
    <ol className="mb-6 flex items-center gap-2" aria-label="Payment steps">
      {STEPS.map((label, index) => {
        const done = index < step;
        const active = index === step;
        return (
          <li key={label} className="flex flex-1 items-center gap-2" aria-current={active ? "step" : undefined}>
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition duration-300 ${done ? "bg-brand text-on-brand" : active ? "bg-accent text-white ring-4 ring-accent/20" : "bg-surface-2 text-muted"}`}>
              {done ? "✓" : index + 1}
            </span>
            <span className={`text-sm font-semibold ${active ? "text-ink" : "text-muted"}`}>{label}</span>
            {index < STEPS.length - 1 ? <span className={`h-0.5 flex-1 rounded-full transition-colors duration-500 ${done ? "bg-brand" : "bg-line"}`} /> : null}
          </li>
        );
      })}
    </ol>
  );
}

function Pay() {
  const toast = useToast();
  const platform = useMemo(detectPlatform, []);
  const [payees, setPayees] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selected, setSelected] = useState(null);
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState(emptyDetails);
  const [record, setRecord] = useState({ utr: "", date: todayInput() });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const [contactOpen, setContactOpen] = useState(false);
  const [contact, setContact] = useState({ name: "", upiId: "", category: "Transfers" });
  const [contactError, setContactError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoadError("");
      const [payeeData, expenseData] = await Promise.all([getPayees(), getExpenses()]);
      setPayees(payeeData.payees || []);
      setHistory((expenseData.expenses || []).filter((expense) => UPI_SOURCES.has(expense.source)).slice(0, 6));
    } catch (loadErr) {
      setLoadError(loadErr.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const choosePayee = (payee) => {
    setSelected(payee);
    setStep(0);
    setDetails({ ...emptyDetails, category: payee.category || "Transfers" });
    setRecord({ utr: "", date: todayInput() });
    setError("");
  };

  const resetFlow = () => {
    setSelected(null);
    setStep(0);
    setDetails(emptyDetails);
    setRecord({ utr: "", date: todayInput() });
    setError("");
  };

  const amount = Number(details.amount);
  const app = UPI_APPS.find((item) => item.id === details.app);
  const launchUrl = app ? appLaunchUrl(app, platform) : null;

  const goToPay = (event) => {
    event.preventDefault();
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter an amount greater than ₹0.");
      return;
    }
    if (amount > 100000) {
      setError("UPI payments are usually limited to ₹1,00,000 per transaction. Enter a smaller amount.");
      return;
    }
    setError("");
    setStep(1);
  };

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(selected.upiId);
      toast("UPI ID copied");
    } catch {
      toast("Couldn't copy. Select the UPI ID and copy it manually.", "error");
    }
  };

  const saveRecord = async (event) => {
    event.preventDefault();
    const utr = record.utr.trim();
    if (utr && !isValidUtr(utr)) {
      setError("A UPI reference (UTR) is 12 digits. Leave it blank if you don't have it.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await addExpense({
        title: `Paid ${selected.name}`,
        amount,
        category: details.category,
        date: record.date,
        description: details.note.trim(),
        source: sourceForApp(details.app),
        paymentReference: utr,
      });
      setDone({ name: selected.name, amount, app: app?.name || "UPI" });
      resetFlow();
      load();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const saveContact = async (event) => {
    event.preventDefault();
    const upiId = normalizeUpiId(contact.upiId);
    if (!contact.name.trim()) {
      setContactError("Enter a name for this contact.");
      return;
    }
    if (!isValidUpiId(upiId)) {
      setContactError("That doesn't look like a UPI ID. It should look like name@okaxis or 98xxxxxx10@ybl.");
      return;
    }
    setBusy(true);
    setContactError("");
    try {
      const data = await createPayee({ ...contact, upiId });
      setPayees((current) => [...current, data.payee].sort((a, b) => a.name.localeCompare(b.name)));
      setContactOpen(false);
      setContact({ name: "", upiId: "", category: "Transfers" });
      toast(`${data.payee.name} saved to contacts`);
      choosePayee(data.payee);
    } catch (saveError) {
      setContactError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const removeContact = async (payee) => {
    if (!window.confirm(`Remove ${payee.name} from your contacts? Past payments stay in your expenses.`)) return;
    try {
      await deletePayee(payee._id);
      setPayees((current) => current.filter((item) => item._id !== payee._id));
      if (selected?._id === payee._id) resetFlow();
      toast("Contact removed");
    } catch (removeError) {
      toast(removeError.message, "error");
    }
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Pay & track"
        title="Pay a contact"
        subtitle="Pay with the UPI app you already use, then log it here in one tap. FinBuddy never asks for your UPI PIN or bank details."
      />

      {loadError ? <div className="mb-5"><Alert>{loadError}</Alert></div> : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Contacts */}
        <section className="card min-w-0 p-5 sm:p-6 animate-rise">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Your UPI contacts</h2>
            <button type="button" onClick={() => setContactOpen(true)} className="btn-accent px-4 py-2">＋ New</button>
          </div>
          {loading ? <ListSkeleton rows={3} /> : payees.length === 0 ? (
            <EmptyState icon="👥" title="Add someone you pay often" text="Your landlord, a friend, the dhobi or the local kirana — save their UPI ID once." action="Add a contact" onAction={() => setContactOpen(true)} />
          ) : (
            <ul className="stagger grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-3">
              {payees.map((payee, index) => {
                const isActive = selected?._id === payee._id;
                return (
                  <li key={payee._id} style={{ "--i": index }} className="group relative">
                    <button
                      type="button"
                      onClick={() => choosePayee(payee)}
                      aria-pressed={isActive}
                      className={`flex w-full flex-col items-center gap-2 rounded-2xl border p-3 text-center transition duration-200 ease-out hover:-translate-y-0.5 ${isActive ? "border-accent bg-accent-soft" : "border-transparent hover:bg-surface-2"}`}
                    >
                      <Avatar name={payee.name} />
                      <span className="w-full truncate text-sm font-semibold">{payee.name}</span>
                      <span className="w-full truncate text-[11px] text-muted">{payee.upiId}</span>
                    </button>
                    <button type="button" onClick={() => removeContact(payee)} aria-label={`Remove ${payee.name}`} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-surface text-xs text-muted opacity-0 shadow-sm transition hover:text-danger focus:opacity-100 group-hover:opacity-100">✕</button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Payment flow */}
        <section className="card min-w-0 p-5 sm:p-6 animate-rise" style={{ animationDelay: "80ms" }} aria-live="polite">
          {!selected ? (
            <div className="flex h-full flex-col items-center justify-center py-8 text-center">
              <div className="relative mb-5">
                <span className="absolute inset-0 rounded-full bg-accent/25 animate-ripple" />
                <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-accent text-3xl font-extrabold text-white shadow-lift">₹</span>
              </div>
              <h2 className="text-xl font-bold">Choose who to pay</h2>
              <p className="mt-2 max-w-sm text-sm text-muted">Pick a contact, enter the amount, pay in your UPI app, and FinBuddy records it as an expense automatically.</p>
            </div>
          ) : (
            <div key={selected._id} className="animate-fade">
              <div className="mb-5 flex items-center gap-3">
                <Avatar name={selected.name} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted">Paying</p>
                  <p className="truncate text-xl font-bold">{selected.name}</p>
                  <p className="truncate text-sm text-muted">{selected.upiId}</p>
                </div>
                <button type="button" onClick={resetFlow} className="btn-ghost px-3 py-2">Change</button>
              </div>

              <Stepper step={step} />

              {step === 0 ? (
                <form onSubmit={goToPay} className="animate-fade space-y-4">
                  <div>
                    <label htmlFor="pay-amount" className="field-label">Amount</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-bold text-muted">₹</span>
                      <input id="pay-amount" type="number" inputMode="decimal" min="1" step="0.01" required autoFocus value={details.amount} onChange={(event) => setDetails((current) => ({ ...current, amount: event.target.value }))} placeholder="0" className="field tnum py-5 pl-12 text-4xl font-extrabold" />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[100, 500, 1000, 2000].map((preset) => (
                        <button key={preset} type="button" onClick={() => setDetails((current) => ({ ...current, amount: String(preset) }))} className="chip">{formatINR(preset)}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="pay-note" className="field-label">Note (optional)</label>
                    <input id="pay-note" maxLength="80" value={details.note} onChange={(event) => setDetails((current) => ({ ...current, note: event.target.value }))} placeholder="e.g. November rent" className="field" />
                  </div>
                  <fieldset>
                    <legend className="field-label">Category</legend>
                    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                      {CATEGORIES.map((category) => (
                        <button key={category.value} type="button" aria-pressed={details.category === category.value} onClick={() => setDetails((current) => ({ ...current, category: category.value }))} className={`chip shrink-0 ${details.category === category.value ? "chip-active" : ""}`}>
                          <span aria-hidden="true">{category.icon}</span>{category.value}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="field-label">Pay with</legend>
                    <div className="grid grid-cols-4 gap-2">
                      {UPI_APPS.map((item) => (
                        <button key={item.id} type="button" aria-pressed={details.app === item.id} onClick={() => setDetails((current) => ({ ...current, app: item.id }))} className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-xs font-semibold transition duration-200 ${details.app === item.id ? "border-accent bg-accent-soft" : "border-line hover:bg-surface-2"}`}>
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold text-white" style={{ background: item.color }}>{item.name[0]}</span>
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <Alert>{error}</Alert>
                  <button type="submit" className="btn-accent w-full py-3.5 text-base">Continue to pay {details.amount ? formatINR(details.amount) : ""}</button>
                </form>
              ) : null}

              {step === 1 ? (
                <div className="animate-fade space-y-5">
                  <div className="rounded-3xl bg-accent-soft p-5 text-center">
                    <p className="text-sm font-medium text-muted">Send exactly</p>
                    <p className="tnum text-4xl font-extrabold text-accent">{formatINR(amount)}</p>
                    <p className="mt-1 text-sm text-muted">to <strong className="text-ink">{selected.name}</strong> using {app?.name}</p>
                  </div>

                  <div className="grid items-center gap-5 sm:grid-cols-[220px_1fr]">
                    <UpiQr upiId={selected.upiId} name={selected.name} />
                    <ol className="space-y-3 text-sm">
                      <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">1</span><span>{platform === "desktop" ? `Open ${app?.name} on your phone and tap Scan.` : `Open ${app?.name}, or scan this code from another phone.`}</span></li>
                      <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">2</span><span>Check the name shows <strong>{selected.name}</strong>, enter <strong className="tnum">{formatINR(amount)}</strong> and pay with your PIN.</span></li>
                      <li className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">3</span><span>Come back here and record it.</span></li>
                    </ol>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button type="button" onClick={copyUpi} className="btn-ghost flex-1">⧉ Copy UPI ID</button>
                    {launchUrl ? <a href={launchUrl} className="btn-accent flex-1">Open {app?.name} ↗</a> : null}
                  </div>

                  {amount > 2000 ? (
                    <p className="rounded-2xl border border-line bg-surface-2/60 p-3 text-xs text-muted">
                      Some apps limit QR payments to people at ₹2,000. For larger amounts, pay to the UPI ID <strong className="text-ink">{selected.upiId}</strong> from your app instead.
                    </p>
                  ) : null}

                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(0)} className="btn-ghost">← Back</button>
                    <button type="button" onClick={() => { setError(""); setStep(2); }} className="btn-primary flex-1">I’ve paid — record it</button>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <form onSubmit={saveRecord} className="animate-fade space-y-4">
                  <p className="rounded-2xl bg-surface-2/70 p-4 text-sm">
                    Recording <strong className="tnum">{formatINR(amount)}</strong> to <strong>{selected.name}</strong> under <strong>{details.category}</strong>.
                  </p>
                  <div>
                    <label htmlFor="pay-utr" className="field-label">UPI reference / UTR (optional, from your app’s receipt)</label>
                    <input id="pay-utr" inputMode="numeric" maxLength="12" value={record.utr} onChange={(event) => setRecord((current) => ({ ...current, utr: event.target.value.replace(/\D/g, "") }))} placeholder="12-digit number" className="field tnum tracking-widest" />
                    <p className="mt-1.5 text-xs text-muted">This is what you report. FinBuddy can’t see your bank, so it can’t confirm the payment. Adding the UTR prevents duplicates when you import your statement later.</p>
                  </div>
                  <div>
                    <label htmlFor="pay-date" className="field-label">Paid on</label>
                    <input id="pay-date" type="date" max={todayInput()} required value={record.date} onChange={(event) => setRecord((current) => ({ ...current, date: event.target.value }))} className="field" />
                  </div>
                  <Alert>{error}</Alert>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(1)} className="btn-ghost">← Back</button>
                    <button type="submit" disabled={busy} className="btn-primary flex-1 py-3.5">{busy ? "Saving…" : "Save payment"}</button>
                  </div>
                </form>
              ) : null}
            </div>
          )}
        </section>
      </div>

      <section className="card mt-5 p-5 sm:p-6 animate-rise" style={{ animationDelay: "140ms" }}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Recent UPI payments</h2>
          <Link to="/payments" className="text-sm font-semibold text-brand hover:underline">Import statement</Link>
        </div>
        {loading ? <ListSkeleton rows={3} /> : history.length === 0 ? (
          <p className="rounded-2xl bg-surface-2/50 p-5 text-center text-sm text-muted">Payments you record here or import from Google Pay, PhonePe or Paytm will appear here.</p>
        ) : (
          <div className="stagger">{history.map((expense, index) => <TransactionRow key={expense._id} expense={expense} index={index} />)}</div>
        )}
      </section>

      <Sheet open={contactOpen} onClose={() => { setContactOpen(false); setContactError(""); }} title="New UPI contact">
        <form onSubmit={saveContact} className="space-y-4">
          <div>
            <label htmlFor="contact-name" className="field-label">Name</label>
            <input id="contact-name" required maxLength="60" autoFocus value={contact.name} onChange={(event) => setContact((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Ramesh (landlord)" className="field" />
          </div>
          <div>
            <label htmlFor="contact-upi" className="field-label">UPI ID</label>
            <input id="contact-upi" required autoCapitalize="none" autoCorrect="off" spellCheck="false" value={contact.upiId} onChange={(event) => setContact((current) => ({ ...current, upiId: event.target.value }))} placeholder="name@okaxis" className="field" />
            <p className="mt-1.5 text-xs text-muted">Ask them for it, or copy it from their UPI app profile. Double-check it; payments to a wrong ID can’t be reversed.</p>
          </div>
          <fieldset>
            <legend className="field-label">Usual category</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button key={category.value} type="button" aria-pressed={contact.category === category.value} onClick={() => setContact((current) => ({ ...current, category: category.value }))} className={`chip ${contact.category === category.value ? "chip-active" : ""}`}>
                  <span aria-hidden="true">{category.icon}</span>{category.value}
                </button>
              ))}
            </div>
          </fieldset>
          <Alert>{contactError}</Alert>
          <button type="submit" disabled={busy} className="btn-accent w-full py-3.5 text-base">{busy ? "Saving…" : "Save contact"}</button>
        </form>
      </Sheet>

      <Sheet open={Boolean(done)} onClose={() => setDone(null)} title="Payment recorded">
        {done ? (
          <div className="py-4 text-center">
            <SuccessTick />
            <p className="tnum mt-6 text-4xl font-extrabold animate-rise" style={{ animationDelay: "300ms" }}>{formatINR(done.amount)}</p>
            <p className="mt-1 text-muted animate-rise" style={{ animationDelay: "380ms" }}>paid to <strong className="text-ink">{done.name}</strong> via {done.app}</p>
            <div className="mt-7 flex gap-2 animate-rise" style={{ animationDelay: "460ms" }}>
              <Link to="/expense" className="btn-ghost flex-1">View expenses</Link>
              <button type="button" onClick={() => setDone(null)} className="btn-primary flex-1">Done</button>
            </div>
          </div>
        ) : null}
      </Sheet>
    </Page>
  );
}

export default Pay;
