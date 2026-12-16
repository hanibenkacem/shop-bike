const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// database
require("./db/db");

// middlewares

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(origin)
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());  
app.use(express.urlencoded({ extended: true }));

// routes
app.use("/api/categories", require("./routes/CategoryRoutes.route"));
app.use("/api/products", require("./routes/Products.route"));
app.use("/api/auth",require("./routes/AuthRoutes.route"))
// uploads access
app.use("/uploads", express.static("uploads"));
app.use((err, req, res, next) => {
  console.error("❌ Request error:", err);
  res.status(500).json({ message: err.message || "Upload failed" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT,"0.0.0.0", () => {
  console.log(`✅ Server running on port ${PORT}`);
});