const express = require("express");

const {
  addExpense,
  importExpenses,
  getExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
} = require("../controllers/expensecontroller");

const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();

// Add expense
router.post("/", authMiddleware, addExpense);

// Import payment statement expenses
router.post("/import", authMiddleware, importExpenses);

// Get all my expenses
router.get("/", authMiddleware, getExpenses);

// Get one expense
router.get("/:id", authMiddleware, getExpense);

// Update expense
router.put("/:id", authMiddleware, updateExpense);

// Delete expense
router.delete("/:id", authMiddleware, deleteExpense);

module.exports = router;