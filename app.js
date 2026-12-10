require("dotenv").config();
const path = require("path");
const express = require("express");
const session = require("express-session");
const PgStore = require("connect-pg-simple")(session);
const pool = require("./db");
const { initDb } = require("./db/init");

if (!process.env.SESSION_SECRET) {
  console.error("Missing SESSION_SECRET in environment");
  process.exit(1);
}

const app = express();
const isProd = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);
app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: false,
      sameSite: "lax",
      secure: isProd,
      maxAge: 1000 * 60 * 60 * 6, // 6 hours
    },
  })
);

app.use("/auth", require("./routes/auth"));
app.use("/api", require("./routes/movies"));

// unknown api routes say 404
app.use(["/api", "/auth"], (req, res) => {
  res.status(404).json({ error: "404 Route not found" });
});

const clientDist = path.join(__dirname, "client", "dist");
app.use(express.static(clientDist));
app.use((req, res, next) => {
  if (req.method !== "GET") return next();
  res.sendFile(path.join(clientDist, "index.html"), (err) => {
    if (err) next();
  });
});



app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  console.error(err);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 3000;
initDb()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((err) => {
    
    console.error("Database setup failed:", err.message);
    process.exit(1);
  });
