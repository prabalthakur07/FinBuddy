const Expense = require("../models/expense");
const mongoose = require("mongoose");
const localStore = require("../config/localStore");
const crypto = require("crypto");

const paymentSources = new Set(["google-pay", "phonepe", "paytm", "bank", "other"]);

// =========================
// ADD EXPENSE
// =========================
const addExpense = async (req, res) => {
  try {
    const { title, amount, category, date, description } = req.body || {};
    const numericAmount = Number(amount);

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        message: "Title, category, and an amount greater than zero are required",
      });
    }
    if (date && Number.isNaN(new Date(date).getTime())) {
      return res.status(400).json({ message: "Enter a valid expense date" });
    }

    const expense = mongoose.connection.readyState === 1
      ? await Expense.create({
          user: req.user,
          title,
          amount: numericAmount,
          category: category.trim(),
          date,
          description,
        })
      : localStore.createExpense({
          user: String(req.user),
          title,
          amount: numericAmount,
          category: category.trim(),
          date,
          description,
        });

    res.status(201).json({
      message: "Expense added successfully",
      expense,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const importExpenses = async (req, res) => {
  try {
    const { expenses } = req.body || {};
    if (!Array.isArray(expenses) || expenses.length === 0 || expenses.length > 500) {
      return res.status(400).json({
        message: "Choose a statement containing between 1 and 500 expense rows",
      });
    }

    const userId = String(req.user);
    const normalized = [];
    for (let index = 0; index < expenses.length; index += 1) {
      const row = expenses[index];
      const amount = Number(row?.amount);
      const date = new Date(row?.date);
      const source = paymentSources.has(row?.source) ? row.source : "other";
      if (
        typeof row?.title !== "string" ||
        !row.title.trim() ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        typeof row?.category !== "string" ||
        !row.category.trim() ||
        Number.isNaN(date.getTime())
      ) {
        return res.status(400).json({
          message: `Payment row ${index + 1} has an invalid title, amount, category, or date`,
        });
      }

      const paymentReference = typeof row.paymentReference === "string"
        ? row.paymentReference.trim()
        : "";
      const fingerprint = paymentReference
        ? [userId, source, paymentReference.toLowerCase()].join("|")
        : [
            userId,
            source,
            row.title.trim().toLowerCase(),
            amount.toFixed(2),
            date.toISOString().slice(0, 10),
            row.category.trim().toLowerCase(),
            String(row.description || "").trim().toLowerCase(),
          ].join("|");
      normalized.push({
        user: req.user,
        title: row.title.trim(),
        amount,
        category: row.category.trim(),
        date,
        description: String(row.description || "").trim(),
        source,
        paymentReference,
        importKey: crypto.createHash("sha256").update(fingerprint).digest("hex"),
      });
    }

    const keys = normalized.map((row) => row.importKey);
    if (mongoose.connection.readyState !== 1) {
      const result = localStore.importExpenses(
        normalized.map((row) => ({ ...row, user: userId }))
      );
      return res.status(201).json({
        message: "Payment records imported",
        ...result,
      });
    }

    const existing = await Expense.find({
      user: req.user,
      importKey: { $in: keys },
    }).select("importKey");
    const existingKeys = new Set(existing.map((item) => item.importKey));
    const uniqueRows = normalized.filter((row) => {
      if (existingKeys.has(row.importKey)) return false;
      existingKeys.add(row.importKey);
      return true;
    });
    const inserted = uniqueRows.length
      ? await Expense.insertMany(uniqueRows, { ordered: true })
      : [];
    res.status(201).json({
      message: "Payment records imported",
      expenses: inserted,
      importedCount: inserted.length,
      skippedCount: normalized.length - inserted.length,
    });
  } catch (error) {
    console.error("Failed to import payment records:", error);
    res.status(500).json({ message: "Failed to import payment records" });
  }
};

// =========================
// GET MY EXPENSES
// =========================
const getExpenses = async (req, res) => {
  try {
    const expenses = mongoose.connection.readyState === 1
      ? await Expense.find({ user: req.user }).sort({ date: -1 })
      : localStore.findExpenses(String(req.user));

    res.status(200).json({
      expenses,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// =========================
// GET ONE EXPENSE
// =========================
const getExpense = async (req, res) => {
  try {
    const expense = mongoose.connection.readyState === 1
      ? await Expense.findOne({ _id: req.params.id, user: req.user })
      : localStore.findExpense(req.params.id, String(req.user));

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    res.status(200).json({
      expense,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// =========================
// UPDATE EXPENSE
// =========================
const updateExpense = async (req, res) => {
  try {
    const { title, amount, category, date, description } = req.body || {};
    const numericAmount = Number(amount);
    if (
      typeof title !== "string" ||
      !title.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return res.status(400).json({
        message: "Title, category, and an amount greater than zero are required",
      });
    }
    if (date && Number.isNaN(new Date(date).getTime())) {
      return res.status(400).json({ message: "Enter a valid expense date" });
    }

    const expense = mongoose.connection.readyState === 1
      ? await Expense.findOneAndUpdate(
          { _id: req.params.id, user: req.user },
          { title: title.trim(), amount: numericAmount, category: category.trim(), date, description },
          { new: true, runValidators: true }
        )
      : localStore.updateExpense(
          req.params.id,
          String(req.user),
          { title: title.trim(), amount: numericAmount, category: category.trim(), date, description }
        );

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    res.status(200).json({
      message: "Expense updated successfully",
      expense,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// =========================
// DELETE EXPENSE
// =========================
const deleteExpense = async (req, res) => {
  try {
    const expense = mongoose.connection.readyState === 1
      ? await Expense.findOneAndDelete({ _id: req.params.id, user: req.user })
      : localStore.deleteExpense(req.params.id, String(req.user));

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  addExpense,
  importExpenses,
  getExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
};