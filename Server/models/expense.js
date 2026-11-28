const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },

    description: {
      type: String,
      trim: true,
    },
    source: {
      type: String,
      enum: ["manual", "google-pay", "phonepe", "paytm", "bank", "upi", "other"],
      default: "manual",
    },
    paymentReference: {
      type: String,
      trim: true,
    },
    importKey: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index(
  { user: 1, importKey: 1 },
  {
    unique: true,
    partialFilterExpression: { importKey: { $type: "string" } },
  }
);

module.exports = mongoose.model("Expense", expenseSchema);