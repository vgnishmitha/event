const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// MongoDB Connection
(() => {
  try {
    let mongoUri = process.env.MONGODB_URI || process.env.MONGO_URL;

    // If a separate DB name is provided, insert it into the connection string
    if (mongoUri && process.env.DB_NAME) {
      // If the uri contains '/?' (no DB specified but query params present)
      if (mongoUri.includes("/?")) {
        mongoUri = mongoUri.replace("/?", `/${process.env.DB_NAME}?`);
      } else if (mongoUri.endsWith("/")) {
        mongoUri = `${mongoUri}${process.env.DB_NAME}`;
      } else if (!mongoUri.includes(process.env.DB_NAME)) {
        mongoUri = `${mongoUri}/${process.env.DB_NAME}`;
      }
    }

    if (!mongoUri) {
      throw new Error(
        "MongoDB connection string not found in environment (MONGODB_URI or MONGO_URL)"
      );
    }

    mongoose
      .connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      })
      .then(() => {
        console.log("MongoDB connected successfully");
      })
      .catch((err) => {
        console.error("MongoDB connection error:", err);
        process.exit(1);
      });
  } catch (err) {
    console.error("MongoDB configuration error:", err.message || err);
    process.exit(1);
  }
})();

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/events", require("./routes/events"));
app.use("/api/users", require("./routes/users"));
app.use("/api/registrations", require("./routes/registrations"));
app.use("/api/admin", require("./routes/admin"));

// Health Check
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
