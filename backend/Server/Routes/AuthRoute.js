const {
  Signup,
  Login,
  Logout,
  Me,
} = require("../Controllers/AuthController");
const { userVerification, authenticate } = require("../Middlewares/AuthMiddleware");
const router = require("express").Router();

router.post("/signup", Signup);
router.post("/login", Login);
router.post("/logout", Logout);
router.get("/me", authenticate, Me);
router.post("/verify", userVerification);

module.exports = router;
