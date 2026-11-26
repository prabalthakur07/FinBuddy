const express = require("express");
const authMiddleware = require("../middleware/authmiddleware");
const {
  getGoals,
  createGoal,
  addContribution,
  deleteGoal,
} = require("../controllers/goalController");

const router = express.Router();

router.use(authMiddleware);
router.get("/", getGoals);
router.post("/", createGoal);
router.post("/:id/contributions", addContribution);
router.delete("/:id", deleteGoal);

module.exports = router;
