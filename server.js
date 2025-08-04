// Load environment variables from .env
require('dotenv').config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const winston = require("winston");
const mongoose = require("mongoose");
const db = require("./app/models");
const Role = db.role;

const app = express();

// Winston logger setup
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.simple()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "security.log" })
  ]
});

// Middleware
app.use(cors({ origin: "http://localhost:8081" }));
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log every request
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    logger.info("Successfully connected to MongoDB.");
    initial();
  })
  .catch(err => {
    logger.error("Connection error: " + err);
    process.exit();
  });

// Simple route
app.get("/", (req, res) => {
  res.json({ message: "Welcome to bezkoder application." });
});

// Routes
require("./app/routes/auth.routes")(app);
require("./app/routes/user.routes")(app);

// Set port, listen for requests
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  logger.info(`Server started on port ${PORT}`);
  console.log(`Server is running on port ${PORT}.`);
});

// Create default roles if not exist
function initial() {
  Role.estimatedDocumentCount((err, count) => {
    if (!err && count === 0) {
      new Role({ name: "user" }).save();
      new Role({ name: "moderator" }).save();
      new Role({ name: "admin" }).save();
      logger.info("Default roles added to roles collection.");
    }
  });
}
