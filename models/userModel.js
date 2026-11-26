const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../users.json");

function getUsers() {
  try {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function saveUsers(users) {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2), "utf8");
}

module.exports = {
  findByEmail: (email) => getUsers().find((u) => u.email === email),

  findById: (id) => getUsers().find((u) => u.id === id),

  create: (name, email, passwordHash) => {
    const users = getUsers();
    const user = {
      id: Date.now().toString(),
      name,
      email,
      password_hash: passwordHash
    };
    users.push(user);
    saveUsers(users);
    return user.id;
  },

  deleteById: (id) => {
    const users = getUsers();
    const filtered = users.filter((u) => u.id !== id);
    saveUsers(filtered);
    return filtered.length !== users.length;
  }
};
