// Parses payment-app / bank CSV statements into expense rows in the browser.
import { CATEGORIES } from "./categories";

const normalizeHeader = (value) => value
  .replace(/^\uFEFF/, "")
  .trim()
  .toLowerCase()
  .replace(/[\s_\-().]+/g, "");

export const parseCsv = (text) => {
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

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };

const ymd = (year, month, day) => {
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "";
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

const monthFromName = (name) => {
  const key = String(name || "").toLowerCase();
  return MONTHS[key.slice(0, 4)] ?? MONTHS[key.slice(0, 3)] ?? null;
};

const fullYear = (value) => {
  const year = Number(value);
  return value.length === 2 ? 2000 + year : year;
};

// Accepts 05/11/2026, 5-11-26, 2026-11-05, 05 Nov 2026, Nov 5, 2026, with optional time.
// Built from calendar parts so the day never shifts with the time zone.
export const parsePaymentDate = (value) => {
  const text = String(value || "").trim().replace(/,/g, " ").replace(/\s+/g, " ");
  let match = text.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
  if (match) return ymd(Number(match[1]), Number(match[2]), Number(match[3]));
  match = text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})\b/);
  if (match) return ymd(fullYear(match[3]), Number(match[2]), Number(match[1])); // Indian day-first
  match = text.match(/^(\d{1,2})[ -]([a-z]{3,9})[ -](\d{2}|\d{4})\b/i);
  if (match && monthFromName(match[2])) {
    return ymd(fullYear(match[3]), monthFromName(match[2]), Number(match[1]));
  }
  match = text.match(/^([a-z]{3,9}) (\d{1,2}) (\d{4})\b/i);
  if (match && monthFromName(match[1])) {
    return ymd(Number(match[3]), monthFromName(match[1]), Number(match[2]));
  }
  return "";
};

// "Rs. 1,250.00", "₹ 1,250", "INR 1250", "(1,250.00)", "-1250", "1,250.00 Dr"
export const parseAmount = (value) => {
  const text = String(value || "").trim();
  if (!text) return null;
  const negative = /^\(.*\)$/.test(text) || /^-/.test(text) || /-$/.test(text) || /\bdr\b/i.test(text);
  const digits = text.replace(/rs\.?|inr|₹|cr|dr/gi, "").replace(/[^0-9.]/g, "");
  if (!digits || !/\d/.test(digits)) return null;
  const amount = Number(digits);
  if (!Number.isFinite(amount)) return null;
  return { amount, negative };
};

const findColumn = (headers, names) => headers.findIndex((header) => names.includes(header));

const DEBIT_WORDS = /^(dr|debit|debited|paid|sent|withdrawal|payment|out|outgoing)$/i;
const CREDIT_WORDS = /^(cr|credit|credited|received|deposit|refund|in|incoming|cashback)$/i;

const guessCategory = (title) => {
  const text = title.toLowerCase();
  const rules = [
    [/swiggy|zomato|restaurant|cafe|food|eat|dominos|pizza|chai|bakery/, "Food"],
    [/bigbasket|blinkit|zepto|dmart|grocer|kirana|instamart|jiomart|milk|vegetable/, "Groceries"],
    [/uber|ola|rapido|metro|irctc|fuel|petrol|diesel|hpcl|bpcl|iocl|fastag|parking|auto/, "Transport"],
    [/amazon|flipkart|myntra|ajio|meesho|nykaa|shop|store|mall/, "Shopping"],
    [/electric|bescom|msedcl|tneb|water|gas|broadband|airtel|jio|vi\b|vodafone|recharge|dth|bill/, "Bills"],
    [/rent|landlord|nobroker|housing/, "Rent"],
    [/pharma|apollo|hospital|clinic|medic|1mg|netmeds|doctor|lab/, "Health"],
    [/school|college|fees|course|udemy|coursera|book|tuition/, "Education"],
    [/netflix|hotstar|prime|spotify|bookmyshow|pvr|inox|movie|game/, "Entertainment"],
    [/makemytrip|goibibo|indigo|air india|vistara|hotel|oyo|travel|redbus/, "Travel"],
  ];
  const hit = rules.find(([pattern]) => pattern.test(text));
  return hit ? hit[1] : "Other";
};

const knownCategory = (value) => {
  const text = String(value || "").trim();
  if (!text) return "";
  const match = CATEGORIES.find((category) => category.value.toLowerCase() === text.toLowerCase());
  return match ? match.value : text.slice(0, 40);
};

export const parseStatement = (text, source) => {
  const [headerRow, ...dataRows] = parseCsv(text);
  if (!headerRow || dataRows.length === 0) {
    throw new Error("The selected CSV has no transaction rows.");
  }

  const headers = headerRow.map(normalizeHeader);
  const dateIndex = findColumn(headers, ["date", "transactiondate", "txndate", "valuedate", "dateandtime", "datetime", "postingdate", "trandate"]);
  const debitIndex = findColumn(headers, [
    "debit", "debitamount", "debitinr", "withdrawal", "withdrawals", "withdrawalamt",
    "withdrawalamount", "outflow", "paid", "paidamount", "dr", "debitrs",
  ]);
  const creditIndex = findColumn(headers, ["credit", "creditamount", "creditinr", "deposit", "deposits", "depositamt", "depositamount", "inflow", "cr", "creditrs"]);
  const amountIndex = debitIndex >= 0
    ? debitIndex
    : findColumn(headers, ["amount", "amountinr", "amountrs", "transactionamount", "total", "txnamount"]);
  const typeIndex = findColumn(headers, ["type", "transactiontype", "txntype", "drcr", "crdr", "debitcredit", "status", "direction"]);
  const titleIndex = findColumn(headers, ["description", "transactiondescription", "merchant", "details", "transactiondetails", "narration", "payee", "paidto", "name", "remarks", "particulars"]);
  const categoryIndex = findColumn(headers, ["category", "transactioncategory"]);
  const referenceIndex = findColumn(headers, ["transactionid", "txnid", "reference", "referenceno", "refno", "utr", "utrno", "upirefno", "upireference", "rrn", "chequerefno"]);

  if (dateIndex < 0 || amountIndex < 0) {
    throw new Error("This CSV needs a date column and an amount or debit column. Supported headers include Date, Amount, Debit, Withdrawal, Description, Narration, Category and UTR.");
  }

  // With a single signed Amount column and no Dr/Cr column, debits are the negative values.
  const signedAmounts = debitIndex < 0 && typeIndex < 0 &&
    dataRows.some((cells) => parseAmount(cells[amountIndex])?.negative) &&
    dataRows.some((cells) => {
      const parsed = parseAmount(cells[amountIndex]);
      return parsed && !parsed.negative && parsed.amount > 0;
    });

  const expenses = [];
  let skippedRows = 0;
  let creditRows = 0;
  for (const cells of dataRows) {
    const parsed = parseAmount(cells[amountIndex]);
    const type = typeIndex >= 0 ? String(cells[typeIndex] || "").trim() : "";
    const creditValue = creditIndex >= 0 ? parseAmount(cells[creditIndex]) : null;

    const isCredit =
      (type && CREDIT_WORDS.test(type)) ||
      (debitIndex >= 0 && (!parsed || parsed.amount === 0) && creditValue?.amount > 0) ||
      (signedAmounts && parsed && !parsed.negative);
    if (isCredit) {
      creditRows += 1;
      continue;
    }
    if (type && !DEBIT_WORDS.test(type) && /fail|pending|declin|revers/i.test(type)) {
      skippedRows += 1;
      continue;
    }

    const date = parsePaymentDate(cells[dateIndex]);
    const title = titleIndex >= 0 ? (cells[titleIndex] || "").replace(/\s+/g, " ").trim() : "";
    if (!parsed || parsed.amount <= 0 || !date || !title) {
      skippedRows += 1;
      continue;
    }

    expenses.push({
      title: title.slice(0, 120),
      amount: Math.round(parsed.amount * 100) / 100,
      category: knownCategory(categoryIndex >= 0 ? cells[categoryIndex] : "") || guessCategory(title),
      date,
      description: "",
      paymentReference: referenceIndex >= 0 ? (cells[referenceIndex] || "").trim().slice(0, 100) : "",
      source,
    });
  }

  if (expenses.length === 0) {
    throw new Error(
      creditRows
        ? "This file only has incoming (credit) transactions, so there is nothing to add as an expense."
        : "No usable expense rows found. Check the date, amount/debit and description values."
    );
  }
  if (expenses.length > 500) {
    throw new Error("Import up to 500 expense rows at a time. Split the statement by month and try again.");
  }
  return { expenses, skippedRows, creditRows };
};

export const SAMPLE_CSV = [
  "Date,Description,Debit,Credit,Category,UTR",
  "05/11/2026,Swiggy order,349.00,,Food,431298765012",
  "06/11/2026,Salary credit,,45000.00,,",
  "07/11/2026,Airtel recharge,299.00,,Bills,431298765013",
  "08/11/2026,Ramesh rent,12000.00,,Rent,431298765014",
].join("\r\n");
