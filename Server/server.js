const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseroutes");
const goalRoutes = require("./routes/goalRoutes");
const payeeRoutes = require("./routes/payeeRoutes");
const securityHeaders = require("./middleware/securityHeaders");

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error(
    "JWT_SECRET is missing or too short. Copy Server/.env.example to Server/.env and set a long random JWT_SECRET."
  );
  process.exit(1);
}

const app = express();
app.disable("x-powered-by");

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
].filter(Boolean);

app.use(securityHeaders);
app.use(cors({
  origin(origin, callback) {
    // Requests with no Origin header (curl, server-to-server) are allowed;
    // browsers from other sites are refused.
    callback(null, !origin || allowedOrigins.includes(origin));
  },
}));
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/payees", payeeRoutes);

app.get("/", (req, res) => {
  res.send("FinBuddy Backend Running 🚀");
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Turn body-parser and other thrown errors into JSON instead of HTML pages.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "Request is too large" });
  }
  console.error(error);
  return res.status(500).json({ message: "Server error" });
});

const PORT = process.env.PORT || 5050;

const startServer = async () => {
  const forceLocalStore = process.env.FINBUDDY_USE_LOCAL_STORE === "true";
  const requireMongo = process.env.FINBUDDY_USE_LOCAL_STORE === "false";
  if (process.env.MONGO_URI && !forceLocalStore) {
    try {
      await connectDB();
    } catch (error) {
      if (requireMongo) {
        console.error(`MongoDB is required but unavailable: ${error.message}`);
        process.exitCode = 1;
        return;
      }
      console.log(`MongoDB unavailable (${error.message}); using the local FinBuddy data store.`);
    }
  } else if (requireMongo && !process.env.MONGO_URI) {
    console.error("MongoDB is required but MONGO_URI is missing.");
    process.exitCode = 1;
    return;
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
