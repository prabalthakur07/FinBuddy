const mongoose = require("mongoose");
const Payee = require("../models/Payee");
const localStore = require("../config/localStore");

const useDatabase = () => mongoose.connection.readyState === 1;
// UPI handles look like name@bank: 2+ allowed characters, "@", then a provider handle.
const UPI_ID_PATTERN = /^[a-z0-9._-]{2,256}@[a-z][a-z0-9]{1,64}$/;

const getPayees = async (req, res) => {
  try {
    const payees = useDatabase()
      ? await Payee.find({ user: req.user }).sort({ name: 1 })
      : localStore.findPayees(String(req.user));
    res.json({ payees });
  } catch (error) {
    console.error("Failed to fetch payees:", error);
    res.status(500).json({ message: "Failed to fetch saved contacts" });
  }
};

const createPayee = async (req, res) => {
  try {
    const { name, upiId, category } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanUpi = typeof upiId === "string" ? upiId.trim().toLowerCase() : "";
    const cleanCategory = typeof category === "string" && category.trim()
      ? category.trim().slice(0, 40)
      : "Transfers";

    if (!cleanName || cleanName.length > 60) {
      return res.status(400).json({ message: "Enter a contact name up to 60 characters" });
    }
    if (!UPI_ID_PATTERN.test(cleanUpi)) {
      return res.status(400).json({ message: "Enter a valid UPI ID, for example name@okaxis" });
    }

    const existing = useDatabase()
      ? await Payee.findOne({ user: req.user, upiId: cleanUpi })
      : localStore.findPayeeByUpi(String(req.user), cleanUpi);
    if (existing) {
      return res.status(400).json({ message: "This UPI ID is already in your contacts" });
    }

    const record = { name: cleanName, upiId: cleanUpi, category: cleanCategory };
    const payee = useDatabase()
      ? await Payee.create({ ...record, user: req.user })
      : localStore.createPayee({ ...record, user: String(req.user) });

    res.status(201).json({ message: "Contact saved", payee });
  } catch (error) {
    console.error("Failed to save payee:", error);
    res.status(500).json({ message: "Failed to save contact" });
  }
};

const deletePayee = async (req, res) => {
  try {
    if (useDatabase() && !mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Contact not found" });
    }
    const payee = useDatabase()
      ? await Payee.findOneAndDelete({ _id: req.params.id, user: req.user })
      : localStore.deletePayee(req.params.id, String(req.user));
    if (!payee) return res.status(404).json({ message: "Contact not found" });
    res.json({ message: "Contact removed" });
  } catch (error) {
    console.error("Failed to delete payee:", error);
    res.status(500).json({ message: "Failed to remove contact" });
  }
};

module.exports = { getPayees, createPayee, deletePayee, UPI_ID_PATTERN };
