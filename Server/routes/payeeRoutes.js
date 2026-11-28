const express = require("express");
const authMiddleware = require("../middleware/authmiddleware");
const { getPayees, createPayee, deletePayee } = require("../controllers/payeeController");

const router = express.Router();

router.use(authMiddleware);
router.get("/", getPayees);
router.post("/", createPayee);
router.delete("/:id", deletePayee);

module.exports = router;
