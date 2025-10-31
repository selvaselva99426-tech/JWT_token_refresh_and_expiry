const router = require("express").Router();
const jwt = require("jsonwebtoken");

// Public Login route (no middleware)
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  // Dummy credentials for testing — change to DB lookup in real project
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }
  if (email !== "test@test.com" || password !== "123456") {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const user = { email };

  const accessToken = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign(user, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });

  // In production you should store the refresh token server-side (DB) and set httpOnly cookie
  res.json({
    message: "Login successful",
    accessToken,
    refreshToken
  });
});

// Refresh endpoint: accepts refresh token and returns a new access token
router.post("/refresh", (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ message: "Refresh token required" });

  jwt.verify(token, process.env.JWT_REFRESH_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid or expired refresh token" });

    const newAccessToken = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "15m" });
    res.json({ accessToken: newAccessToken });
  });
});

module.exports = router;
