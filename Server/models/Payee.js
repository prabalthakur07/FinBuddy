const mongoose = require("mongoose");

// A saved UPI contact the user pays often (friend, landlord, shop).
const payeeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    upiId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
    },
    category: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "Transfers",
    },
  },
  { timestamps: true }
);

payeeSchema.index({ user: 1, upiId: 1 }, { unique: true });

module.exports = mongoose.model("Payee", payeeSchema);
