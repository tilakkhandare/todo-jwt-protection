const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();

// Demo login. Replace with database lookup and hashed-password comparison in a real app.
router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  const expectedEmail = process.env.DEMO_EMAIL || "student@example.com";
  const expectedPassword = process.env.DEMO_PASSWORD || "password123";

  if (email !== expectedEmail || password !== expectedPassword) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }

  const token = jwt.sign(
    { userId: "demo-user-1", email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1h" }
  );

  res.json({ message: "Login successful", token });
});

module.exports = router;
