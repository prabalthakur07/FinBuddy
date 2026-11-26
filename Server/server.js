const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseroutes");
const goalRoutes = require("./routes/goalRoutes");

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Not allowed by CORS"));
  },
}));
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/goals", goalRoutes);

app.get("/", (req, res) => {
  res.send("FinBuddy Backend Running 🚀");
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const forceLocalStore = process.env.FINBUDDY_USE_LOCAL_STORE === "true";
  if (process.env.MONGO_URI && !forceLocalStore) {
    try {
      await connectDB();
    } catch (error) {
      console.log(`MongoDB unavailable (${error.message}); using the local FinBuddy data store.`);
    }
  } else {
    console.log("Using the local FinBuddy data store.");
  }

  const server = app.listen(PORT, "127.0.0.1", () => {
    console.log("SERVER RUNNING");
    console.log("Address:", server.address());
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;