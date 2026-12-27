const router = require("express").Router();
const { signUp, login, getMe } = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");
const rateLimit = require("express-rate-limit");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true, // only failed attempts count
  message: { message: "Too many login attempts. Try again in a few minutes." },
  standardHeaders: true,
  legacyHeaders: false,
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5, // 5 new accounts per IP per hour
  message: { message: "Too many accounts created. Try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/signup", signupLimiter, signUp);
router.post("/login", loginLimiter, login);
router.get("/me", protect, getMe);

module.exports = router;
