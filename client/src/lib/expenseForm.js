import { todayInput, toInputDate } from "./format";

export const emptyExpense = () => ({ title: "", amount: "", category: "", date: todayInput(), description: "" });

export const expenseToForm = (expense) => ({
  title: expense.title || "",
  amount: String(expense.amount ?? ""),
  category: expense.category || "",
  date: expense.date ? toInputDate(expense.date) : todayInput(),
  description: expense.description || "",
});
