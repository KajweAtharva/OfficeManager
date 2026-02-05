const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();

/*
========================
 GET ROUTES (UI)
========================
*/

// Show register page
router.get("/register", (req, res) => {
  res.render("auth/register");
});

// Show login page
router.get("/login", (req, res) => {
  res.render("auth/login");
});

/*
========================
 POST ROUTES (LOGIC)
========================
*/

// Register user
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).send("User already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Save user in session
    req.session.user = {
      id: user._id,
      name: user.name,
      role: user.role,
    };

    res.redirect("/");
  } catch (error) {
      console.error("AUTH ERROR:", error);
      res.status(500).send(error.message);
    }
});

// Login user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).send("Invalid credentials");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).send("Invalid credentials");
    }

    // Save user in session
    req.session.user = {
      id: user._id,
      name: user.name,
      role: user.role,
    };

    res.redirect("/");
  } catch (error) {
      console.error("AUTH ERROR:", error);
      res.status(500).send(error.message);
    }

});

// Logout user
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

module.exports = router;
