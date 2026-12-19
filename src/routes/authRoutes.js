const express = require("express");

const {
  createSession,
  logout,
} = require("../controllers/authController");

const router = express.Router();

router.post("/session", createSession);
router.post("/logout", logout);

module.exports = router;