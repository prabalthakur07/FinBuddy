const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      message: "Your session has expired. Please log in again.",
    });
  }

  const userId = decoded?.userId;
  // A token issued by the local JSON store is not a MongoDB id; once MongoDB
  // is connected it can't match any records, so ask the user to log in again
  // instead of crashing the query with a CastError.
  if (
    typeof userId !== "string" ||
    (mongoose.connection.readyState === 1 && !mongoose.isValidObjectId(userId))
  ) {
    return res.status(401).json({
      message: "Your session has expired. Please log in again.",
    });
  }

  req.user = userId;
  return next();
};

module.exports = authMiddleware;
