const {
  Signup,
  Login,
  Logout,
  Me,
} = require("../Controllers/AuthController");
const { userVerification, authenticate } = require("../Middlewares/AuthMiddleware");
const { authLimiter } = require("../Middlewares/rateLimiters");
const router = require("express").Router();

router.post("/signup", authLimiter, Signup);
router.post("/login", authLimiter, Login);
router.post("/logout", Logout);
router.get("/me", authenticate, Me);
router.post("/verify", userVerification);

module.exports = router;
