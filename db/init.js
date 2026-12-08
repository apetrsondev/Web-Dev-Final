const fs = require("fs");
const path = require("path");
const pool = require("./index");

async function initDb() {
  const sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(sql);
  console.log("Database schema ready");
}

module.exports = { initDb };

if (require.main === module) {
  initDb()
    .then(() => pool.end())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
