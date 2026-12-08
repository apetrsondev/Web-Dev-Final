const User = require("../models/userModel");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Start a fresh session (new session id prevents session fixation) and reply
function startSession(req, res, user, status = 200) {
  req.session.regenerate((err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Server error" });
    }
    req.session.user = { id: user.id, email: user.email };
    req.session.save((saveErr) => {
      if (saveErr) {
        console.error(saveErr);
        return res.status(500).json({ error: "Server error" });
      }
      res.status(status).json({ user: req.session.user });
    });
  });
}

exports.register = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ error: "Enter a valid email address" });
    }
    if (await User.findByEmail(email)) {
      return res.status(409).json({ error: "That email is already registered" });
    }
    const user = await User.create(email, password);
    startSession(req, res, user, 201);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findByEmail(email);
    console.log(password + "JEHE");
    console.log(user.password + "EHHEH");
    
    if (!(password.trim() === user.password.trim())) {
      return res.status(401).json({ error: "Email or password is incorrect" });
    }
    startSession(req, res, user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Server error" });
    }
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out" });
  });
};


exports.me = (req, res) => {
  res.json({ user: req.session.user || null });
};
