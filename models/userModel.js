const db = require("../config/database");

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

const get = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)))
  );

const run = (sql, params = []) =>
  new Promise((resolve, reject) =>
    db.run(sql, params, function (err) {
      err ? reject(err) : resolve(this);
    })
  );

module.exports = {
  findByEmail: (email) => get("SELECT * FROM users WHERE email = ?", [email]),
  findById: (id) => get("SELECT * FROM users WHERE id = ?", [id]),
  create: async (name, email, passwordHash) => {
    const result = await run(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, passwordHash]
    );
    return result.lastID;
  },
  deleteById: (id) => run("DELETE FROM users WHERE id = ?", [id]),
};
