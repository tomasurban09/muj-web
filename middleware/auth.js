function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect("/prihlaseni");
  next();
}

function guestOnly(req, res, next) {
  if (req.session.user) return res.redirect("/profil");
  next();
}

function gate(req, res, next) {
  if (req.session.user) return next();
  res.status(401).render("auth/gate", { title: "Přihlášení nutné" });
}

module.exports = { requireAuth, guestOnly, gate };
