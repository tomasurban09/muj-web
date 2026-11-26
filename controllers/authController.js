const bcrypt = require("bcryptjs");
const User = require("../models/userModel");
const Product = require("../models/productModel");

exports.showRegister = (req, res) => {
  res.render("auth/register", { title: "Registrace", error: null, form: {} });
};

exports.register = async (req, res) => {
  const { name, email, password, password2 } = req.body;
  const form = { name, email };
  const fail = (error) =>
    res.status(400).render("auth/register", { title: "Registrace", error, form });

  if (!name || !email || !password) return fail("Vyplň všechna pole.");
  if (password.length < 8) return fail("Heslo musí mít alespoň 8 znaků.");
  if (password !== password2) return fail("Hesla se neshodují.");

  try {
    const normalized = email.trim().toLowerCase();
    if (await User.findByEmail(normalized)) return fail("Tento e-mail je už zaregistrovaný.");

    const hash = await bcrypt.hash(password, 10);
    const id = await User.create(name.trim(), normalized, hash);

    req.session.user = { id, name: name.trim() };
    res.redirect("/profil");
  } catch (err) {
    console.error(err);
    fail("Něco se pokazilo, zkus to znovu.");
  }
};

exports.showLogin = (req, res) => {
  res.render("auth/login", { title: "Přihlášení", error: null });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const fail = () =>
    res.status(401).render("auth/login", { title: "Přihlášení", error: "Špatný e-mail nebo heslo." });

  try {
    const user = await User.findByEmail((email || "").trim().toLowerCase());
    if (!user || !(await bcrypt.compare(password || "", user.password_hash))) return fail();

    req.session.regenerate((err) => {
      if (err) return fail();
      req.session.user = { id: user.id, name: user.name };
      res.redirect("/profil");
    });
  } catch (err) {
    console.error(err);
    fail();
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
};

exports.showProfile = async (req, res) => {
  const user = await User.findById(req.session.user.id);
  if (!user) return exports.logout(req, res);
  res.render("auth/profile", { title: "Profil", profile: user, error: null });
};

exports.deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.session.user.id);
    const ok = user && (await bcrypt.compare(req.body.password || "", user.password_hash));
    if (!ok) {
      return res.status(401).render("auth/profile", {
        title: "Profil",
        profile: user,
        error: "Špatné heslo, účet nebyl smazán.",
      });
    }
    Product.deleteByUserId(user.id);
    await User.deleteById(user.id);
    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.redirect("/");
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Chyba serveru.");
  }
};

