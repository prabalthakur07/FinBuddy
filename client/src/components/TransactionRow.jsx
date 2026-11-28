import { SOURCE_LABELS } from "../lib/categories";
import { formatINR } from "../lib/format";
import { CategoryIcon } from "./ui";

const SOURCE_BADGE = {
  upi: "bg-accent-soft text-accent",
  "google-pay": "bg-accent-soft text-accent",
  phonepe: "bg-accent-soft text-accent",
  paytm: "bg-accent-soft text-accent",
  bank: "bg-surface-2 text-muted",
  other: "bg-surface-2 text-muted",
};

// One line in an activity list: icon · title/category · amount.
function TransactionRow({ expense, onClick, index = 0 }) {
  const source = expense.source && expense.source !== "manual" ? expense.source : null;
  const content = (
    <>
      <CategoryIcon category={expense.category} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{expense.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          <span>{expense.category}</span>
          {source ? (
            <span className={`rounded-full px-2 py-0.5 font-semibold ${SOURCE_BADGE[source] || SOURCE_BADGE.other}`}>
              {SOURCE_LABELS[source] || "Imported"}
            </span>
          ) : null}
          {expense.description ? <span className="truncate">· {expense.description}</span> : null}
        </p>
      </div>
      <p className="tnum shrink-0 font-bold">−{formatINR(expense.amount)}</p>
    </>
  );

  const className = "flex w-full items-center gap-3 rounded-2xl px-2 py-3 text-left transition duration-200 hover:bg-surface-2";
  return onClick ? (
    <button type="button" onClick={() => onClick(expense)} className={className} style={{ "--i": index }}>
      {content}
    </button>
  ) : (
    <div className={className} style={{ "--i": index }}>{content}</div>
  );
}

export default TransactionRow;
