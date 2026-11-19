const express = require("express");
const router = express.Router();
const auth = require("../controllers/authController");
const { requireAuth, guestOnly } = require("../middleware/auth");

router.get("/registrace", guestOnly, auth.showRegister);
router.post("/registrace", guestOnly, auth.register);

router.get("/prihlaseni", guestOnly, auth.showLogin);
router.post("/prihlaseni", guestOnly, auth.login);

router.post("/odhlasit", requireAuth, auth.logout);

router.get("/profil", requireAuth, auth.showProfile);
router.post("/profil/smazat", requireAuth, auth.deleteAccount);

module.exports = router;
