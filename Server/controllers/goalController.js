const mongoose = require("mongoose");
const Goal = require("../models/Goal");
const localStore = require("../config/localStore");

const useDatabase = () => mongoose.connection.readyState === 1;

const getGoals = async (req, res) => {
  try {
    const goals = useDatabase()
      ? await Goal.find({ user: req.user }).sort({ createdAt: -1 })
      : localStore.findGoals(String(req.user));
    res.json({ goals });
  } catch (error) {
    console.error("Failed to fetch savings goals:", error);
    res.status(500).json({ message: "Failed to fetch savings goals" });
  }
};

const createGoal = async (req, res) => {
  try {
    const { name, targetAmount, deadline } = req.body || {};
    const target = Number(targetAmount);
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 80 ||
      !Number.isFinite(target) ||
      target <= 0
    ) {
      return res.status(400).json({
        message: "Enter a goal name (up to 80 characters) and a target amount greater than zero",
      });
    }
    if (deadline && Number.isNaN(new Date(deadline).getTime())) {
      return res.status(400).json({ message: "Enter a valid goal date" });
    }

    const goal = useDatabase()
      ? await Goal.create({
          user: req.user,
          name: name.trim(),
          targetAmount: target,
          deadline: deadline || undefined,
        })
      : localStore.createGoal({
          user: String(req.user),
          name: name.trim(),
          targetAmount: target,
          deadline: deadline || undefined,
        });
    res.status(201).json({ message: "Savings goal created", goal });
  } catch (error) {
    console.error("Failed to create savings goal:", error);
    res.status(500).json({ message: "Failed to create savings goal" });
  }
};

const addContribution = async (req, res) => {
  try {
    if (useDatabase() && !mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Savings goal not found" });
    }
    const amount = Number(req.body?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: "Contribution must be greater than zero" });
    }

    let goal;
    if (useDatabase()) {
      goal = await Goal.findOneAndUpdate(
        { _id: req.params.id, user: req.user },
        { $inc: { savedAmount: amount } },
        { new: true, runValidators: true }
      );
    } else {
      goal = localStore.addGoalContribution(
        req.params.id,
        String(req.user),
        amount
      );
    }

    if (!goal) return res.status(404).json({ message: "Savings goal not found" });
    res.json({ message: "Contribution added", goal });
  } catch (error) {
    console.error("Failed to add savings contribution:", error);
    res.status(500).json({ message: "Failed to add contribution" });
  }
};

const deleteGoal = async (req, res) => {
  try {
    if (useDatabase() && !mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Savings goal not found" });
    }
    const goal = useDatabase()
      ? await Goal.findOneAndDelete({ _id: req.params.id, user: req.user })
      : localStore.deleteGoal(req.params.id, String(req.user));
    if (!goal) return res.status(404).json({ message: "Savings goal not found" });
    res.json({ message: "Savings goal deleted" });
  } catch (error) {
    console.error("Failed to delete savings goal:", error);
    res.status(500).json({ message: "Failed to delete savings goal" });
  }
};

module.exports = { getGoals, createGoal, addContribution, deleteGoal };
