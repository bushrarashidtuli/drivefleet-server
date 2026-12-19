
const adminAuth = require("../config/firebaseAdmin");
const jwt = require("jsonwebtoken");

const createSession = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Firebase ID token is required.",
      });
    }

    const decodedToken = await adminAuth.verifyIdToken(idToken);

    const token = jwt.sign(
      {
        uid: decodedToken.uid,
        email: decodedToken.email || "",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("drivefleet_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Session created successfully.",
      user: {
        uid: decodedToken.uid,
        email: decodedToken.email || "",
      },
    });
  } catch (error) {
    console.error("Session creation failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid Firebase authentication token.",
    });
  }
};

const logout = (req, res) => {
  res.clearCookie("drivefleet_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "none",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

module.exports = {
  createSession,
  logout,
};
